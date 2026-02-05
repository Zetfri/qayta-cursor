import React, { useState, useMemo } from 'react';
import { base44 } from '../api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Slider } from "../components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "../components/ui/sheet";
import { Search, SlidersHorizontal, X, Leaf } from "lucide-react";
import ProductCard from '../components/products/ProductCard';
import { Skeleton } from "../components/ui/skeleton";

const categories = [
  { id: "all", label: "All Categories" },
  { id: "food", label: "Prepared Food" },
  { id: "beverages", label: "Beverages" },
  { id: "bakery", label: "Bakery" },
  { id: "dairy", label: "Dairy" },
  { id: "meat", label: "Meat & Fish" },
  { id: "produce", label: "Fresh Produce" },
  { id: "pantry", label: "Pantry" },
  { id: "cosmetics", label: "Cosmetics" },
  { id: "clothing", label: "Clothing" },
  { id: "electronics", label: "Electronics" },
  { id: "home", label: "Home & Garden" },
  { id: "other", label: "Other" }
];

const discountReasons = [
  { id: "all", label: "All Reasons" },
  { id: "expiring_soon", label: "Expiring Soon" },
  { id: "damaged_packaging", label: "Imperfect Packaging" },
  { id: "overstock", label: "Overstock" },
  { id: "outdated_collection", label: "Last Season" },
  { id: "seasonal", label: "Seasonal" }
];

export default function Browse() {
  const urlParams = new URLSearchParams(window.location.search);
  const initialCategory = urlParams.get('category') || 'all';
  
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(initialCategory);
  const [discountReason, setDiscountReason] = useState('all');
  const [priceRange, setPriceRange] = useState([0, 200]);
  const [sortBy, setSortBy] = useState('newest');

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['products'],
    queryFn: () => base44.entities.Product.filter({ status: 'active' }, '-created_date', 100)
  });

  const filteredProducts = useMemo(() => {
    let result = [...products];
    
    // Search filter
    if (search) {
      const searchLower = search.toLowerCase();
      result = result.filter(p => 
        p.title?.toLowerCase().includes(searchLower) ||
        p.seller_name?.toLowerCase().includes(searchLower) ||
        p.description?.toLowerCase().includes(searchLower)
      );
    }
    
    // Category filter
    if (category !== 'all') {
      result = result.filter(p => p.category === category);
    }
    
    // Discount reason filter
    if (discountReason !== 'all') {
      result = result.filter(p => p.discount_reason === discountReason);
    }
    
    // Price filter
    result = result.filter(p => 
      p.discounted_price >= priceRange[0] && 
      p.discounted_price <= priceRange[1]
    );
    
    // Sorting
    switch (sortBy) {
      case 'price_low':
        result.sort((a, b) => a.discounted_price - b.discounted_price);
        break;
      case 'price_high':
        result.sort((a, b) => b.discounted_price - a.discounted_price);
        break;
      case 'discount':
        result.sort((a, b) => {
          const discountA = (a.original_price - a.discounted_price) / a.original_price;
          const discountB = (b.original_price - b.discounted_price) / b.original_price;
          return discountB - discountA;
        });
        break;
      case 'expiring':
        result.sort((a, b) => {
          if (!a.expiration_date) return 1;
          if (!b.expiration_date) return -1;
          return new Date(a.expiration_date) - new Date(b.expiration_date);
        });
        break;
      default:
        // newest - already sorted by created_date from query
        break;
    }
    
    return result;
  }, [products, search, category, discountReason, priceRange, sortBy]);

  const activeFiltersCount = [
    category !== 'all',
    discountReason !== 'all',
    priceRange[0] > 0 || priceRange[1] < 200
  ].filter(Boolean).length;

  const clearFilters = () => {
    setCategory('all');
    setDiscountReason('all');
    setPriceRange([0, 200]);
    setSearch('');
  };

  const FilterContent = () => (
    <div className="space-y-6">
      <div>
        <label className="text-sm font-medium text-gray-700 mb-2 block">Category</label>
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {categories.map(cat => (
              <SelectItem key={cat.id} value={cat.id}>{cat.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      
      <div>
        <label className="text-sm font-medium text-gray-700 mb-2 block">Discount Reason</label>
        <Select value={discountReason} onValueChange={setDiscountReason}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {discountReasons.map(reason => (
              <SelectItem key={reason.id} value={reason.id}>{reason.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      
      <div>
        <label className="text-sm font-medium text-gray-700 mb-4 block">
          Price Range: ${priceRange[0]} - ${priceRange[1]}
        </label>
        <Slider
          value={priceRange}
          onValueChange={setPriceRange}
          min={0}
          max={200}
          step={5}
          className="mt-2"
        />
      </div>
      
      {activeFiltersCount > 0 && (
        <Button 
          variant="outline" 
          onClick={clearFilters}
          className="w-full"
        >
          <X className="w-4 h-4 mr-2" />
          Clear All Filters
        </Button>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f8f6f3]">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                placeholder="Search products, stores..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-12 h-12 rounded-full border-gray-200 focus:border-[#4A7C59] focus:ring-[#4A7C59]"
              />
            </div>
            
            {/* Sort */}
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-44 h-12 rounded-full">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest First</SelectItem>
                <SelectItem value="discount">Biggest Discount</SelectItem>
                <SelectItem value="price_low">Price: Low to High</SelectItem>
                <SelectItem value="price_high">Price: High to Low</SelectItem>
                <SelectItem value="expiring">Expiring Soon</SelectItem>
              </SelectContent>
            </Select>
            
            {/* Mobile Filter Button */}
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" className="lg:hidden h-12 px-4 rounded-full relative">
                  <SlidersHorizontal className="w-5 h-5" />
                  {activeFiltersCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#4A7C59] text-white text-xs rounded-full flex items-center justify-center">
                      {activeFiltersCount}
                    </span>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent>
                <SheetHeader>
                  <SheetTitle>Filters</SheetTitle>
                </SheetHeader>
                <div className="mt-6">
                  <FilterContent />
                </div>
              </SheetContent>
            </Sheet>
          </div>
          
          {/* Active filters badges */}
          {(search || activeFiltersCount > 0) && (
            <div className="flex flex-wrap gap-2 mt-4">
              {search && (
                <Badge variant="secondary" className="bg-gray-100 hover:bg-gray-200 cursor-pointer" onClick={() => setSearch('')}>
                  Search: {search}
                  <X className="w-3 h-3 ml-1" />
                </Badge>
              )}
              {category !== 'all' && (
                <Badge variant="secondary" className="bg-gray-100 hover:bg-gray-200 cursor-pointer" onClick={() => setCategory('all')}>
                  {categories.find(c => c.id === category)?.label}
                  <X className="w-3 h-3 ml-1" />
                </Badge>
              )}
              {discountReason !== 'all' && (
                <Badge variant="secondary" className="bg-gray-100 hover:bg-gray-200 cursor-pointer" onClick={() => setDiscountReason('all')}>
                  {discountReasons.find(r => r.id === discountReason)?.label}
                  <X className="w-3 h-3 ml-1" />
                </Badge>
              )}
            </div>
          )}
        </div>
      </div>
      
      <div className="container mx-auto px-4 py-8">
        <div className="flex gap-8">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block w-64 flex-shrink-0">
            <div className="bg-white rounded-2xl p-6 sticky top-28 border border-gray-100">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-semibold text-gray-900">Filters</h3>
                {activeFiltersCount > 0 && (
                  <Badge variant="secondary" className="bg-[#4A7C59]/10 text-[#4A7C59]">
                    {activeFiltersCount} active
                  </Badge>
                )}
              </div>
              <FilterContent />
            </div>
          </aside>
          
          {/* Products Grid */}
          <main className="flex-1">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Leaf className="w-5 h-5 text-[#4A7C59]" />
                <span className="text-gray-600">
                  {isLoading ? 'Loading...' : `${filteredProducts.length} products found`}
                </span>
              </div>
            </div>
            
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-white rounded-3xl overflow-hidden border border-gray-100">
                    <Skeleton className="aspect-square" />
                    <div className="p-5 space-y-3">
                      <Skeleton className="h-6 w-24" />
                      <Skeleton className="h-5 w-full" />
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-8 w-20" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Search className="w-10 h-10 text-gray-300" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No products found</h3>
                <p className="text-gray-500 mb-4">Try adjusting your filters or search terms</p>
                <Button variant="outline" onClick={clearFilters}>Clear All Filters</Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredProducts.map((product, index) => (
                  <ProductCard key={product.id} product={product} index={index} />
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}