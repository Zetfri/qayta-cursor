import React from 'react';
import { base44 } from '../api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils/index";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { 
  Package, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Store,
  Calendar,
  ShoppingBag,
  Truck,
  ArrowRight
} from "lucide-react";
import { format } from "date-fns";
import { Skeleton } from "../components/ui/skeleton";
import { motion } from "framer-motion";

const statusConfig = {
  pending: { label: "Pending", color: "bg-yellow-100 text-yellow-700 border-yellow-200", icon: Clock },
  confirmed: { label: "Confirmed", color: "bg-blue-100 text-blue-700 border-blue-200", icon: CheckCircle },
  ready: { label: "Ready", color: "bg-purple-100 text-purple-700 border-purple-200", icon: Package },
  completed: { label: "Completed", color: "bg-green-100 text-green-700 border-green-200", icon: CheckCircle },
  cancelled: { label: "Cancelled", color: "bg-red-100 text-red-700 border-red-200", icon: XCircle }
};

export default function MyOrders() {
  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me()
  });

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['myOrders', user?.email],
    queryFn: () => base44.entities.Order.filter({ buyer_email: user?.email }, '-created_date'),
    enabled: !!user?.email
  });

  return (
    <div className="min-h-screen bg-[#f8f6f3]">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">My Orders</h1>
          <p className="text-gray-600 mb-8">Track and manage your purchases</p>
          
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <Card key={i} className="p-6">
                  <div className="flex gap-4">
                    <Skeleton className="w-20 h-20 rounded-xl" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-6 w-3/4" />
                      <Skeleton className="h-4 w-1/2" />
                      <Skeleton className="h-4 w-1/3" />
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <ShoppingBag className="w-10 h-10 text-gray-300" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No orders yet</h3>
              <p className="text-gray-500 mb-6">Start shopping to see your orders here</p>
              <Link to={createPageUrl("Browse")}>
                <Button className="bg-[#4A7C59] hover:bg-[#3d6b4a]">
                  Browse Products
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order, index) => {
                const status = statusConfig[order.status] || statusConfig.pending;
                const StatusIcon = status.icon;
                
                return (
                  <motion.div
                    key={order.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card className="p-6 hover:shadow-lg transition-shadow">
                      <div className="flex flex-col sm:flex-row gap-4">
                        {/* Product Image */}
                        <div className="w-full sm:w-24 h-24 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                          {order.product_image ? (
                            <img
                              src={order.product_image}
                              alt={order.product_title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Package className="w-8 h-8 text-gray-300" />
                            </div>
                          )}
                        </div>
                        
                        {/* Order Details */}
                        <div className="flex-1">
                          <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                            <h3 className="font-semibold text-gray-900">{order.product_title}</h3>
                            <Badge variant="outline" className={status.color}>
                              <StatusIcon className="w-3 h-3 mr-1" />
                              {status.label}
                            </Badge>
                          </div>
                          
                          <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
                            <Store className="w-4 h-4" />
                            <span>{order.seller_name}</span>
                          </div>
                          
                          <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                            <div className="flex items-center gap-1">
                              <Package className="w-4 h-4" />
                              <span>Qty: {order.quantity}</span>
                            </div>
                            
                            {order.pickup_date && (
                              <div className="flex items-center gap-1">
                                <Calendar className="w-4 h-4" />
                                <span>{format(new Date(order.pickup_date), "MMM d, yyyy")}</span>
                              </div>
                            )}
                            
                            <div className="flex items-center gap-1">
                              {order.fulfillment_type === 'pickup' ? (
                                <ShoppingBag className="w-4 h-4" />
                              ) : (
                                <Truck className="w-4 h-4" />
                              )}
                              <span className="capitalize">{order.fulfillment_type}</span>
                            </div>
                          </div>
                          
                          {order.notes && (
                            <p className="text-sm text-gray-500 mt-2 italic">
                              "{order.notes}"
                            </p>
                          )}
                        </div>
                        
                        {/* Price */}
                        <div className="text-right">
                          <p className="text-2xl font-bold text-[#4A7C59]">
                            ${order.total_price?.toFixed(2)}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            {format(new Date(order.created_date), "MMM d, yyyy")}
                          </p>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}