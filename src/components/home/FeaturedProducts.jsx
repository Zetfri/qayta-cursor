import React from 'react';
import { Link } from "react-router-dom";
import { createPageUrl } from "../../utils/index";
import { Button } from "../../components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";
import ProductCard from "../../components/products/ProductCard";
import { Skeleton } from "../../components/ui/skeleton";

export default function FeaturedProducts({ products, isLoading }) {
  return (
    <section className="py-20 bg-gradient-to-b from-white to-[#f8f6f3]">
      <div className="container mx-auto px-4">
        <div className="flex items-end justify-between mb-12">
          <div>
            <div className="flex items-center gap-2 text-[#4A7C59] mb-3">
              <Sparkles className="w-5 h-5" />
              <span className="text-sm font-medium uppercase tracking-wide">Best Deals</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
              Today's Top Picks
            </h2>
          </div>
          
          <Link to={createPageUrl("Browse")}>
            <Button variant="ghost" className="text-[#4A7C59] hover:text-[#3d6b4a] hover:bg-[#4A7C59]/10">
              View All
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
        
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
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
        ) : products.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-gray-200">
            <p className="text-gray-500">No products available yet. Check back soon!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.slice(0, 8).map((product, index) => (
              <ProductCard key={product.id} product={product} index={index} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}