import React, { useState } from 'react';
import { base44 } from '../api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils/index";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../components/ui/dialog";
import { 
  ArrowLeft, 
  MapPin, 
  Clock, 
  Store, 
  Percent,
  Package,
  Truck,
  ShoppingBag,
  Minus,
  Plus,
  Check,
  Calendar,
  AlertCircle,
  Zap,
  Leaf
} from "lucide-react";
import { format, differenceInDays } from "date-fns";
import { Skeleton } from "../components/ui/skeleton";
import { motion } from "framer-motion";

const discountReasonLabels = {
  expiring_soon: "Expiring Soon",
  damaged_packaging: "Packaging Imperfect",
  overstock: "Overstock",
  outdated_collection: "Last Season",
  seasonal: "Seasonal",
  other: "Special Deal"
};

export default function ProductDetails() {
  const urlParams = new URLSearchParams(window.location.search);
  const productId = urlParams.get('id');
  const queryClient = useQueryClient();
  
  const [quantity, setQuantity] = useState(1);
  const [showOrderDialog, setShowOrderDialog] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [orderForm, setOrderForm] = useState({
    buyer_name: '',
    fulfillment_type: 'pickup',
    pickup_date: '',
    notes: ''
  });

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', productId],
    queryFn: async () => {
      const products = await base44.entities.Product.filter({ id: productId });
      return products[0];
    },
    enabled: !!productId
  });

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me()
  });

  const createOrderMutation = useMutation({
    mutationFn: async (orderData) => {
      // Create order
      await base44.entities.Order.create(orderData);
      
      // Update product quantity
      const newQuantity = product.quantity_available - quantity;
      await base44.entities.Product.update(product.id, {
        quantity_available: newQuantity,
        status: newQuantity <= 0 ? 'sold_out' : 'active'
      });
      
      // Award Eco Coins and update environmental stats
      if (user) {
        const currentEcoCoins = user.eco_coins || 0;
        const currentWaste = user.total_waste_prevented_kg || 0;
        const currentCO2 = user.total_co2_saved_kg || 0;
        const currentOrders = user.total_orders || 0;
        const currentCategories = user.favorite_categories || [];
        
        // Add category to favorites if not already there
        const updatedCategories = currentCategories.includes(product.category) 
          ? currentCategories 
          : [...currentCategories, product.category];
        
        await base44.auth.updateMe({
          eco_coins: currentEcoCoins + ecoCoinsToEarn,
          total_waste_prevented_kg: currentWaste + wastePreventedKg,
          total_co2_saved_kg: currentCO2 + co2SavedKg,
          total_orders: currentOrders + 1,
          favorite_categories: updatedCategories
        });
        
        queryClient.invalidateQueries(['currentUser']);
      }
    },
    onSuccess: () => {
      setOrderSuccess(true);
      queryClient.invalidateQueries(['product', productId]);
    }
  });

  const handleOrder = () => {
    const orderData = {
      product_id: product.id,
      product_title: product.title,
      product_image: product.image_url,
      seller_id: product.seller_id,
      seller_name: product.seller_name,
      buyer_email: user?.email,
      buyer_name: orderForm.buyer_name || user?.full_name,
      quantity: quantity,
      unit_price: product.discounted_price,
      total_price: product.discounted_price * quantity,
      status: 'pending',
      fulfillment_type: orderForm.fulfillment_type,
      pickup_date: orderForm.pickup_date,
      notes: orderForm.notes
    };
    
    createOrderMutation.mutate(orderData);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#f8f6f3] py-8">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12">
            <Skeleton className="aspect-square rounded-3xl" />
            <div className="space-y-6">
              <Skeleton className="h-8 w-32" />
              <Skeleton className="h-12 w-3/4" />
              <Skeleton className="h-6 w-1/2" />
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-[#f8f6f3] flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Product not found</h2>
          <Link to={createPageUrl("Browse")}>
            <Button>Browse Products</Button>
          </Link>
        </div>
      </div>
    );
  }

  const discount = Math.round(((product.original_price - product.discounted_price) / product.original_price) * 100);
  const savings = (product.original_price - product.discounted_price) * quantity;
  const daysUntilExpiry = product.expiration_date 
    ? differenceInDays(new Date(product.expiration_date), new Date())
    : null;

  // Calculate Eco Coins for this purchase
  const calculateEcoCoins = (product, quantity) => {
    let coins = 0;
    
    // Base coins by category
    const categoryCoins = {
      food: 15,
      beverages: 10,
      bakery: 12,
      dairy: 12,
      meat: 20,
      produce: 18,
      pantry: 8,
      cosmetics: 5,
      clothing: 10,
      electronics: 15,
      home: 8,
      other: 5
    };
    
    coins = (categoryCoins[product.category] || 5) * quantity;
    
    // Bonus for expiring soon
    if (product.discount_reason === 'expiring_soon' && daysUntilExpiry <= 3) {
      coins += 10 * quantity;
    }
    
    // Bonus for high discount
    if (discount >= 60) {
      coins += 5 * quantity;
    }
    
    return coins;
  };

  const ecoCoinsToEarn = calculateEcoCoins(product, quantity);
  
  // Environmental impact estimates
  const wastePreventedKg = quantity * 0.5; // avg 0.5kg per product
  const co2SavedKg = quantity * 0.3; // avg 0.3kg CO2 per product

  return (
    <div className="min-h-screen bg-[#f8f6f3]">
      <div className="container mx-auto px-4 py-8">
        {/* Back button */}
        <Link to={createPageUrl("Browse")} className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-8 transition-colors">
          <ArrowLeft className="w-5 h-5" />
          Back to Browse
        </Link>
        
        <div className="grid lg:grid-cols-2 gap-12">
          {/* Image */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="relative"
          >
            <div className="aspect-square rounded-3xl overflow-hidden bg-white border border-gray-100">
              {product.image_url ? (
                <img
                  src={product.image_url}
                  alt={product.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
                  <Store className="w-24 h-24 text-gray-300" />
                </div>
              )}
            </div>
            
            {/* Discount badge */}
            <div className="absolute top-6 left-6">
              <div className="bg-[#4A7C59] text-white px-5 py-2.5 rounded-full text-lg font-bold shadow-lg flex items-center gap-2">
                <Percent className="w-5 h-5" />
                {discount}% OFF
              </div>
            </div>
            
            {/* Expiry warning */}
            {daysUntilExpiry !== null && daysUntilExpiry <= 3 && daysUntilExpiry >= 0 && (
              <div className="absolute top-6 right-6">
                <div className="bg-red-500 text-white px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  {daysUntilExpiry === 0 ? "Expires Today!" : `${daysUntilExpiry} days left`}
                </div>
              </div>
            )}
          </motion.div>
          
          {/* Details */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 font-medium">
              {discountReasonLabels[product.discount_reason]}
            </Badge>
            
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
              {product.title}
            </h1>
            
            <Link 
              to={createPageUrl(`SellerProfile?id=${product.seller_id}`)}
              className="inline-flex items-center gap-2 text-gray-600 hover:text-[#4A7C59] transition-colors"
            >
              <Store className="w-5 h-5" />
              <span className="font-medium">{product.seller_name}</span>
            </Link>
            
            {product.description && (
              <p className="text-gray-600 text-lg leading-relaxed">
                {product.description}
              </p>
            )}
            
            {/* Price */}
            <div className="bg-white rounded-2xl p-6 border border-gray-100">
              <div className="flex items-baseline gap-4 mb-4">
                <span className="text-4xl font-bold text-[#4A7C59]">
                  ${product.discounted_price?.toFixed(2)}
                </span>
                <span className="text-2xl text-gray-400 line-through">
                  ${product.original_price?.toFixed(2)}
                </span>
              </div>
              
              <div className="flex items-center gap-2 text-[#4A7C59] bg-[#4A7C59]/10 px-4 py-2 rounded-full inline-flex">
                <Check className="w-5 h-5" />
                <span className="font-medium">You save ${savings.toFixed(2)}</span>
              </div>
            </div>
            
            {/* Info cards */}
            <div className="grid grid-cols-2 gap-4">
              {product.location && (
                <div className="bg-white rounded-xl p-4 border border-gray-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <MapPin className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Location</p>
                      <p className="font-medium text-gray-900">{product.location}</p>
                    </div>
                  </div>
                </div>
              )}
              
              {product.expiration_date && (
                <div className="bg-white rounded-xl p-4 border border-gray-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                      <Calendar className="w-5 h-5 text-amber-600" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Best By</p>
                      <p className="font-medium text-gray-900">
                        {format(new Date(product.expiration_date), "MMM d, yyyy")}
                      </p>
                    </div>
                  </div>
                </div>
              )}
              
              <div className="bg-white rounded-xl p-4 border border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                    <Package className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Available</p>
                    <p className="font-medium text-gray-900">{product.quantity_available} units</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-xl p-4 border border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    {product.pickup_available ? (
                      <ShoppingBag className="w-5 h-5 text-green-600" />
                    ) : (
                      <Truck className="w-5 h-5 text-green-600" />
                    )}
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Fulfillment</p>
                    <p className="font-medium text-gray-900">
                      {product.pickup_available && "Pickup"}
                      {product.pickup_available && product.delivery_available && " / "}
                      {product.delivery_available && "Delivery"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Eco Coins Preview */}
            <div className="bg-gradient-to-br from-amber-50 to-yellow-50 rounded-2xl p-6 border-2 border-amber-200/50">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-yellow-500 rounded-xl flex items-center justify-center">
                  <Zap className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Earn {ecoCoinsToEarn} Eco Coins!</p>
                  <p className="text-sm text-gray-600">By rescuing this product</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-4 border-t border-amber-200">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Leaf className="w-4 h-4 text-green-600" />
                  <span>{wastePreventedKg.toFixed(1)}kg waste saved</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Leaf className="w-4 h-4 text-blue-600" />
                  <span>{co2SavedKg.toFixed(1)}kg CO₂ saved</span>
                </div>
              </div>
            </div>

            {/* Quantity & Order */}
            {product.status === 'active' && product.quantity_available > 0 ? (
              <div className="bg-white rounded-2xl p-6 border border-gray-100 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-gray-700">Quantity</span>
                  <div className="flex items-center gap-3">
                    <Button
                      variant="outline"
                      size="icon"
                      className="rounded-full"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      disabled={quantity <= 1}
                    >
                      <Minus className="w-4 h-4" />
                    </Button>
                    <span className="w-12 text-center text-xl font-semibold">{quantity}</span>
                    <Button
                      variant="outline"
                      size="icon"
                      className="rounded-full"
                      onClick={() => setQuantity(Math.min(product.quantity_available, quantity + 1))}
                      disabled={quantity >= product.quantity_available}
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                
                <div className="flex items-center justify-between pt-4 border-t">
                  <span className="text-gray-600">Total</span>
                  <span className="text-2xl font-bold text-gray-900">
                    ${(product.discounted_price * quantity).toFixed(2)}
                  </span>
                </div>
                
                <Button
                  size="lg"
                  className="w-full bg-[#4A7C59] hover:bg-[#3d6b4a] text-white rounded-full py-6 text-lg"
                  onClick={() => setShowOrderDialog(true)}
                >
                  <ShoppingBag className="w-5 h-5 mr-2" />
                  Reserve Now
                </Button>
              </div>
            ) : (
              <div className="bg-gray-100 rounded-2xl p-6 text-center">
                <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600 font-medium">This product is no longer available</p>
              </div>
            )}
          </motion.div>
        </div>
      </div>
      
      {/* Order Dialog */}
      <Dialog open={showOrderDialog} onOpenChange={setShowOrderDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {orderSuccess ? "Order Confirmed!" : "Complete Your Order"}
            </DialogTitle>
          </DialogHeader>
          
          {orderSuccess ? (
            <div className="text-center py-6">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check className="w-10 h-10 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Thank you!</h3>
              <p className="text-gray-600 mb-4">
                Your order has been placed successfully. The seller will confirm shortly.
              </p>
              
              {/* Eco Coins Earned */}
              <div className="bg-gradient-to-br from-amber-50 to-yellow-50 rounded-xl p-4 mb-6 border border-amber-200">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Zap className="w-6 h-6 text-amber-500" />
                  <span className="text-2xl font-bold text-gray-900">+{ecoCoinsToEarn} Eco Coins!</span>
                </div>
                <p className="text-sm text-gray-600 mb-3">You've made a sustainable choice</p>
                <div className="flex justify-center gap-4 text-xs text-gray-500">
                  <span className="flex items-center gap-1">
                    <Leaf className="w-3 h-3 text-green-600" />
                    {wastePreventedKg.toFixed(1)}kg waste
                  </span>
                  <span className="flex items-center gap-1">
                    <Leaf className="w-3 h-3 text-blue-600" />
                    {co2SavedKg.toFixed(1)}kg CO₂
                  </span>
                </div>
              </div>
              
              <div className="flex gap-3">
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => {
                    setShowOrderDialog(false);
                    setOrderSuccess(false);
                  }}
                >
                  Continue Shopping
                </Button>
                <Link to={createPageUrl("Profile")} className="flex-1">
                  <Button className="w-full bg-[#4A7C59] hover:bg-[#3d6b4a]">
                    View Profile
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Your Name</label>
                <Input
                  value={orderForm.buyer_name}
                  onChange={(e) => setOrderForm({...orderForm, buyer_name: e.target.value})}
                  placeholder={user?.full_name || "Enter your name"}
                />
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Fulfillment</label>
                <div className="flex gap-3">
                  {product.pickup_available && (
                    <Button
                      variant={orderForm.fulfillment_type === 'pickup' ? 'default' : 'outline'}
                      className={orderForm.fulfillment_type === 'pickup' ? 'bg-[#4A7C59] hover:bg-[#3d6b4a]' : ''}
                      onClick={() => setOrderForm({...orderForm, fulfillment_type: 'pickup'})}
                    >
                      <ShoppingBag className="w-4 h-4 mr-2" />
                      Pickup
                    </Button>
                  )}
                  {product.delivery_available && (
                    <Button
                      variant={orderForm.fulfillment_type === 'delivery' ? 'default' : 'outline'}
                      className={orderForm.fulfillment_type === 'delivery' ? 'bg-[#4A7C59] hover:bg-[#3d6b4a]' : ''}
                      onClick={() => setOrderForm({...orderForm, fulfillment_type: 'delivery'})}
                    >
                      <Truck className="w-4 h-4 mr-2" />
                      Delivery
                    </Button>
                  )}
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Preferred Date</label>
                <Input
                  type="date"
                  value={orderForm.pickup_date}
                  onChange={(e) => setOrderForm({...orderForm, pickup_date: e.target.value})}
                  min={format(new Date(), 'yyyy-MM-dd')}
                />
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Notes (optional)</label>
                <Textarea
                  value={orderForm.notes}
                  onChange={(e) => setOrderForm({...orderForm, notes: e.target.value})}
                  placeholder="Any special instructions..."
                  rows={3}
                />
              </div>
              
              <div className="bg-gray-50 rounded-xl p-4">
                <div className="flex justify-between mb-2">
                  <span className="text-gray-600">{product.title} x {quantity}</span>
                  <span className="font-medium">${(product.discounted_price * quantity).toFixed(2)}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-gray-200 mb-3">
                  <span className="font-semibold">Total</span>
                  <span className="font-bold text-[#4A7C59]">${(product.discounted_price * quantity).toFixed(2)}</span>
                </div>
                <div className="bg-amber-50 rounded-lg p-3 border border-amber-200">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">You'll earn</span>
                    <div className="flex items-center gap-1 text-amber-600 font-semibold">
                      <Zap className="w-4 h-4" />
                      <span>{ecoCoinsToEarn} Eco Coins</span>
                    </div>
                  </div>
                </div>
              </div>
              
              <Button
                size="lg"
                className="w-full bg-[#4A7C59] hover:bg-[#3d6b4a]"
                onClick={handleOrder}
                disabled={createOrderMutation.isPending}
              >
                {createOrderMutation.isPending ? "Processing..." : "Confirm Order"}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}