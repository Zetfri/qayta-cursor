import React, { useState, useMemo } from 'react';
import { base44 } from '../api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils/index";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Card, CardContent } from "../components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { 
  MapPin, 
  Clock, 
  TrendingUp, 
  Sparkles,
  DollarSign,
  Leaf
} from "lucide-react";
import { differenceInDays } from "date-fns";
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useMap } from 'react-leaflet';

// Fix leaflet default marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Angren, Uzbekistan coordinates
const ANGREN_COORDS = [41.0167, 70.1439];

// Mock geocoding - in production, use real geocoding API
const getCoordinates = (location, city) => {
  // Default to Angren, Uzbekistan
  const base = ANGREN_COORDS;
  const offset = () => (Math.random() - 0.5) * 0.05;
  
  return [base[0] + offset(), base[1] + offset()];
};

const calculateUrgencyScore = (product) => {
  let score = 0;
  
  // Urgency from expiration
  if (product.expiration_date) {
    const daysLeft = differenceInDays(new Date(product.expiration_date), new Date());
    if (daysLeft <= 1) score += 50;
    else if (daysLeft <= 3) score += 30;
    else if (daysLeft <= 7) score += 10;
  }
  
  // Low stock urgency
  if (product.quantity_available <= 3) score += 20;
  else if (product.quantity_available <= 10) score += 10;
  
  // Discount size
  const discount = ((product.original_price - product.discounted_price) / product.original_price) * 100;
  if (discount >= 70) score += 20;
  else if (discount >= 50) score += 10;
  
  return score;
};

const calculateRecommendationScore = (product, userPreferences) => {
  let score = calculateUrgencyScore(product);
  
  // User preference match
  if (userPreferences?.includes(product.category)) {
    score += 25;
  }
  
  // Discount reason alignment
  if (product.discount_reason === 'expiring_soon') {
    score += 15; // Boost expiring items
  }
  
  return score;
};

// Component to handle map location updates
function LocationFinder({ setUserLocation }) {
  const map = useMap();
  
  React.useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setUserLocation([latitude, longitude]);
          map.flyTo([latitude, longitude], 13);
        },
        (error) => {
          console.log('Geolocation error:', error.message);
          // Keep default Angren location
        }
      );
    }
  }, [map, setUserLocation]);
  
  return null;
}

export default function Map() {
  const [sortBy, setSortBy] = useState('recommended');
  const [userLocation, setUserLocation] = useState(ANGREN_COORDS);
  
  const { data: products = [] } = useQuery({
    queryKey: ['products'],
    queryFn: () => base44.entities.Product.filter({ status: 'active' }, '-created_date', 100)
  });

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me()
  });

  const productsWithLocation = useMemo(() => {
    return products
      .filter(p => p.location)
      .map(p => ({
        ...p,
        coordinates: getCoordinates(p.location, p.location?.split(',')[1]?.trim()),
        urgencyScore: calculateUrgencyScore(p),
        recommendationScore: calculateRecommendationScore(p, user?.favorite_categories)
      }));
  }, [products, user]);

  const sortedProducts = useMemo(() => {
    const sorted = [...productsWithLocation];
    
    switch (sortBy) {
      case 'recommended':
        sorted.sort((a, b) => b.recommendationScore - a.recommendationScore);
        break;
      case 'urgent':
        sorted.sort((a, b) => b.urgencyScore - a.urgencyScore);
        break;
      case 'discount':
        sorted.sort((a, b) => {
          const discA = (a.original_price - a.discounted_price) / a.original_price;
          const discB = (b.original_price - b.discounted_price) / b.original_price;
          return discB - discA;
        });
        break;
      case 'expiring':
        sorted.sort((a, b) => {
          if (!a.expiration_date) return 1;
          if (!b.expiration_date) return -1;
          return new Date(a.expiration_date) - new Date(b.expiration_date);
        });
        break;
      default:
        break;
    }
    
    return sorted;
  }, [productsWithLocation, sortBy]);

  const topRecommendations = sortedProducts.slice(0, 3);
  const centerCoords = userLocation;

  const getMarkerColor = (urgencyScore) => {
    if (urgencyScore >= 50) return '#ef4444'; // red - very urgent
    if (urgencyScore >= 30) return '#f59e0b'; // amber - urgent
    return '#10b981'; // green - normal
  };

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 p-4 z-10">
        <div className="container mx-auto">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                <MapPin className="w-6 h-6 text-[#4A7C59]" />
                AI-Powered Map
              </h1>
              <p className="text-sm text-gray-600">Discover nearby deals ranked by urgency and impact</p>
            </div>
            
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="recommended">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4" />
                    AI Recommended
                  </div>
                </SelectItem>
                <SelectItem value="urgent">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    Most Urgent
                  </div>
                </SelectItem>
                <SelectItem value="discount">
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4" />
                    Best Discount
                  </div>
                </SelectItem>
                <SelectItem value="expiring">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4" />
                    Expiring Soon
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          {/* Top Recommendations */}
          {topRecommendations.length > 0 && (
            <div className="bg-gradient-to-r from-[#4A7C59]/10 to-amber-50 rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-5 h-5 text-[#4A7C59]" />
                <span className="font-semibold text-gray-900">Top Picks For You</span>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {topRecommendations.map((product) => (
                  <Link 
                    key={product.id}
                    to={createPageUrl(`ProductDetails?id=${product.id}`)}
                    className="bg-white rounded-xl p-3 hover:shadow-lg transition-shadow group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                        {product.image_url ? (
                          <img src={product.image_url} alt={product.title} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Leaf className="w-6 h-6 text-gray-300" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm text-gray-900 truncate group-hover:text-[#4A7C59]">
                          {product.title}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[#4A7C59] font-bold text-sm">${product.discounted_price}</span>
                          {product.urgencyScore >= 30 && (
                            <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200 text-xs">
                              <Clock className="w-3 h-3 mr-1" />
                              Urgent
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* Map */}
      <div className="flex-1 relative">
        <MapContainer 
          center={centerCoords} 
          zoom={13} 
          style={{ height: '100%', width: '100%' }}
          scrollWheelZoom={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <LocationFinder setUserLocation={setUserLocation} />
          
          {sortedProducts.map((product) => {
            const discount = Math.round(((product.original_price - product.discounted_price) / product.original_price) * 100);
            
            const customIcon = L.divIcon({
              className: 'custom-marker',
              html: `
                <div style="
                  background: ${getMarkerColor(product.urgencyScore)};
                  width: 40px;
                  height: 40px;
                  border-radius: 50% 50% 50% 0;
                  transform: rotate(-45deg);
                  border: 3px solid white;
                  box-shadow: 0 2px 8px rgba(0,0,0,0.3);
                  display: flex;
                  align-items: center;
                  justify-content: center;
                ">
                  <span style="
                    transform: rotate(45deg);
                    color: white;
                    font-weight: bold;
                    font-size: 12px;
                  ">${discount}%</span>
                </div>
              `,
              iconSize: [40, 40],
              iconAnchor: [20, 40]
            });
            
            return (
              <Marker 
                key={product.id} 
                position={product.coordinates}
                icon={customIcon}
              >
                <Popup>
                  <Link to={createPageUrl(`ProductDetails?id=${product.id}`)}>
                    <Card className="w-64 border-0 shadow-none">
                      <CardContent className="p-0">
                        {product.image_url && (
                          <img 
                            src={product.image_url} 
                            alt={product.title}
                            className="w-full h-32 object-cover rounded-t-lg"
                          />
                        )}
                        <div className="p-3">
                          <h3 className="font-semibold text-gray-900 mb-1">{product.title}</h3>
                          <p className="text-sm text-gray-600 mb-2">{product.seller_name}</p>
                          
                          <div className="flex items-baseline gap-2 mb-2">
                            <span className="text-xl font-bold text-[#4A7C59]">
                              ${product.discounted_price}
                            </span>
                            <span className="text-sm text-gray-400 line-through">
                              ${product.original_price}
                            </span>
                          </div>
                          
                          {product.urgencyScore >= 30 && (
                            <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200 mb-2">
                              <Clock className="w-3 h-3 mr-1" />
                              Urgent - Save Now!
                            </Badge>
                          )}
                          
                          <Button size="sm" className="w-full bg-[#4A7C59] hover:bg-[#3d6b4a]">
                            View Details
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
        
        {/* Legend */}
        <div className="absolute bottom-4 left-4 bg-white rounded-xl shadow-lg p-4 z-[1000]">
          <p className="font-semibold text-sm text-gray-900 mb-2">Urgency Level</p>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-red-500"></div>
              <span className="text-sm text-gray-600">Very Urgent</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-amber-500"></div>
              <span className="text-sm text-gray-600">Urgent</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-green-500"></div>
              <span className="text-sm text-gray-600">Available</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}