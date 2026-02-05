import React, { useState } from 'react';
import { base44 } from '../../src/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "../utils/index";
import { Button } from "../components/ui/button";
import { Badge } from "..//components/ui/badge";
import { Card, CardContent } from "../components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import {
  Package,
  ShoppingBag,
  DollarSign,

  Plus,
  Store,
  Clock,
  CheckCircle,
  XCircle,
  Eye,
  Edit,
  Trash2,
  Loader2
} from "lucide-react";
import { format } from "date-fns";
import { Skeleton } from "../components/ui/skeleton";
import { motion } from "framer-motion";

const orderStatusConfig = {
  pending: { label: "Pending", color: "bg-yellow-100 text-yellow-700", icon: Clock },
  confirmed: { label: "Confirmed", color: "bg-blue-100 text-blue-700", icon: CheckCircle },
  ready: { label: "Ready", color: "bg-purple-100 text-purple-700", icon: Package },
  completed: { label: "Completed", color: "bg-green-100 text-green-700", icon: CheckCircle },
  cancelled: { label: "Cancelled", color: "bg-red-100 text-red-700", icon: XCircle }
};

export default function SellerDashboard() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("products");

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me()
  });

  const { data: seller, isLoading: sellerLoading } = useQuery({
    queryKey: ['mySeller', user?.email],
    queryFn: async () => {
      const sellers = await base44.entities.Seller.filter({ user_email: user?.email });
      return sellers[0];
    },
    enabled: !!user?.email
  });

  const { data: products = [], isLoading: productsLoading } = useQuery({
    queryKey: ['myProducts', seller?.id],
    queryFn: () => base44.entities.Product.filter({ seller_id: seller?.id }, '-created_date'),
    enabled: !!seller?.id
  });

  const { data: orders = [], isLoading: ordersLoading } = useQuery({
    queryKey: ['sellerOrders', seller?.id],
    queryFn: () => base44.entities.Order.filter({ seller_id: seller?.id }, '-created_date'),
    enabled: !!seller?.id
  });

  const updateOrderMutation = useMutation({
    mutationFn: ({ orderId, status }) => base44.entities.Order.update(orderId, { status }),
    onSuccess: () => queryClient.invalidateQueries(['sellerOrders'])
  });

  const deleteProductMutation = useMutation({
    mutationFn: (productId) => base44.entities.Product.delete(productId),
    onSuccess: () => queryClient.invalidateQueries(['myProducts'])
  });

  if (sellerLoading) {
    return (
      <div className="min-h-screen bg-[#f8f6f3] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#4A7C59]" />
      </div>
    );
  }

  if (!seller) {
    return (
      <div className="min-h-screen bg-[#f8f6f3] flex items-center justify-center">
        <Card className="max-w-md w-full mx-4">
          <CardContent className="pt-6 text-center">
            <Store className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Become a Seller</h2>
            <p className="text-gray-600 mb-6">Create your seller account to start listing products.</p>
            <Button
              className="bg-[#4A7C59] hover:bg-[#3d6b4a]"
              onClick={() => navigate(createPageUrl("BecomeASeller"))}
            >
              Get Started
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const totalRevenue = orders
    .filter(o => o.status === 'completed')
    .reduce((sum, o) => sum + (o.total_price || 0), 0);

  const pendingOrders = orders.filter(o => o.status === 'pending').length;
  const activeProducts = products.filter(p => p.status === 'active').length;

  return (
    <div className="min-h-screen bg-[#f8f6f3]">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{seller.business_name}</h1>
            <p className="text-gray-600">Seller Dashboard</p>
          </div>
          <Link to={createPageUrl("AddProduct")}>
            <Button className="bg-[#4A7C59] hover:bg-[#3d6b4a]">
              <Plus className="w-5 h-5 mr-2" />
              Add Product
            </Button>
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Active Products", value: activeProducts, icon: Package, color: "text-blue-600 bg-blue-100" },
            { label: "Pending Orders", value: pendingOrders, icon: Clock, color: "text-amber-600 bg-amber-100" },
            { label: "Total Orders", value: orders.length, icon: ShoppingBag, color: "text-purple-600 bg-purple-100" },
            { label: "Revenue", value: `$${totalRevenue.toFixed(2)}`, icon: DollarSign, color: "text-green-600 bg-green-100" }
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.color}`}>
                      <stat.icon className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">{stat.label}</p>
                      <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="bg-white border mb-6">
            <TabsTrigger value="products">Products</TabsTrigger>
            <TabsTrigger value="orders">Orders</TabsTrigger>
          </TabsList>

          <TabsContent value="products">
            {productsLoading ? (
              <div className="grid gap-4">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-24 rounded-xl" />
                ))}
              </div>
            ) : products.length === 0 ? (
              <Card className="text-center py-12">
                <CardContent>
                  <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">No products yet</h3>
                  <p className="text-gray-500 mb-6">Start by adding your first product</p>
                  <Link to={createPageUrl("AddProduct")}>
                    <Button className="bg-[#4A7C59] hover:bg-[#3d6b4a]">
                      <Plus className="w-4 h-4 mr-2" />
                      Add Product
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {products.map((product) => (
                  <Card key={product.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                          {product.image_url ? (
                            <img src={product.image_url} alt={product.title} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Package className="w-6 h-6 text-gray-300" />
                            </div>
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-gray-900 truncate">{product.title}</h3>
                            <Badge variant="outline" className={
                              product.status === 'active' ? 'bg-green-50 text-green-700 border-green-200' :
                                product.status === 'sold_out' ? 'bg-red-50 text-red-700 border-red-200' :
                                  'bg-gray-50 text-gray-700 border-gray-200'
                            }>
                              {product.status}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-gray-500">
                            <span>${product.discounted_price} (was ${product.original_price})</span>
                            <span>Stock: {product.quantity_available}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <Link to={createPageUrl(`ProductDetails?id=${product.id}`)}>
                            <Button variant="ghost" size="icon">
                              <Eye className="w-4 h-4" />
                            </Button>
                          </Link>
                          <Link to={createPageUrl(`AddProduct?edit=${product.id}`)}>
                            <Button variant="ghost" size="icon">
                              <Edit className="w-4 h-4" />
                            </Button>
                          </Link>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => deleteProductMutation.mutate(product.id)}
                            disabled={deleteProductMutation.isPending}
                          >
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="orders">
            {ordersLoading ? (
              <div className="grid gap-4">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-24 rounded-xl" />
                ))}
              </div>
            ) : orders.length === 0 ? (
              <Card className="text-center py-12">
                <CardContent>
                  <ShoppingBag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">No orders yet</h3>
                  <p className="text-gray-500">Orders will appear here when customers make purchases</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => {
                  const status = orderStatusConfig[order.status];
                  const StatusIcon = status.icon;

                  return (
                    <Card key={order.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex flex-col md:flex-row md:items-center gap-4">
                          <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                            {order.product_image ? (
                              <img src={order.product_image} alt={order.product_title} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <Package className="w-6 h-6 text-gray-300" />
                              </div>
                            )}
                          </div>

                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-gray-900">{order.product_title}</h3>
                            <p className="text-sm text-gray-500">
                              {order.buyer_name || order.buyer_email} • Qty: {order.quantity}
                            </p>
                            <p className="text-sm text-gray-500">
                              {format(new Date(order.created_date), "MMM d, yyyy 'at' h:mm a")}
                            </p>
                          </div>

                          <div className="flex items-center gap-4">
                            <span className="text-xl font-bold text-[#4A7C59]">
                              ${order.total_price?.toFixed(2)}
                            </span>

                            <Select
                              value={order.status}
                              onValueChange={(value) => updateOrderMutation.mutate({ orderId: order.id, status: value })}
                            >
                              <SelectTrigger className={`w-36 ${status.color} border-0`}>
                                <StatusIcon className="w-4 h-4 mr-2" />
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="pending">Pending</SelectItem>
                                <SelectItem value="confirmed">Confirmed</SelectItem>
                                <SelectItem value="ready">Ready</SelectItem>
                                <SelectItem value="completed">Completed</SelectItem>
                                <SelectItem value="cancelled">Cancelled</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        {order.notes && (
                          <div className="mt-3 pt-3 border-t">
                            <p className="text-sm text-gray-500">
                              <strong>Notes:</strong> {order.notes}
                            </p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}