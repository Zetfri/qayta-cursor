import React from 'react';
import { Link } from "react-router-dom";
import { createPageUrl } from "../../utils/index";
import { Button } from "../../components/ui/button";
import { Store, TrendingUp, Users, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

export default function SellerCTA() {
  return (
    <section className="py-24 bg-gradient-to-br from-[#f8f6f3] to-white">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center gap-2 bg-[#4A7C59]/10 text-[#4A7C59] px-4 py-2 rounded-full text-sm font-medium mb-6">
              <Store className="w-4 h-4" />
              For Businesses
            </div>
            
            <h2 className="text-3xl md:text-5xl font-bold text-gray-900 mb-6 leading-tight">
              Turn surplus into
              <span className="text-[#4A7C59]"> revenue</span>
            </h2>
            
            <p className="text-xl text-gray-600 mb-8 leading-relaxed">
              Whether you're a restaurant, grocery store, bakery, or brand - 
              our platform helps you sell excess inventory, reduce waste, 
              and connect with eco-conscious customers.
            </p>
            
            <div className="space-y-4 mb-10">
              {[
                { icon: TrendingUp, text: "Recover costs on products that would otherwise go to waste" },
                { icon: Users, text: "Reach thousands of value-conscious customers" },
                { icon: Store, text: "Easy listing management and order tracking" }
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-[#4A7C59]/10 rounded-xl flex items-center justify-center flex-shrink-0">
                    <item.icon className="w-5 h-5 text-[#4A7C59]" />
                  </div>
                  <span className="text-gray-700">{item.text}</span>
                </div>
              ))}
            </div>
            
            <Link to={createPageUrl("BecomeASeller")}>
              <Button size="lg" className="bg-[#4A7C59] hover:bg-[#3d6b4a] text-white px-8 py-6 text-lg rounded-full">
                Start Selling Today
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="relative"
          >
            <img
              src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=600&h=500&fit=crop"
              alt="Business owner"
              className="rounded-3xl shadow-2xl"
            />
            
            {/* Floating stats card */}
            <div className="absolute -bottom-6 -left-6 bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Avg. Recovery</p>
                  <p className="text-2xl font-bold text-gray-900">85%</p>
                </div>
              </div>
              <p className="text-sm text-gray-500">Of potential loss recovered</p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}