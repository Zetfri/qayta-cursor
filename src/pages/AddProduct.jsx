
import React, { useState, useEffect } from 'react';
import { base44 } from '../api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "../utils/index";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { Label } from "../components/ui/label";
import { Switch } from "../components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { 
  ArrowLeft,
  Upload,
  Package,
  DollarSign,
  Calendar,
  Loader2,
  Check
} from "lucide-react";
import { motion } from "framer-motion";

const categories = [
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
  { id: "expiring_soon", label: "Expiring Soon" },
  { id: "damaged_packaging", label: "Imperfect Packaging" },
  { id: "overstock", label: "Overstock" },
  { id: "outdated_collection", label: "Last Season / Outdated Collection" },
  { id: "seasonal", label: "End of Season" },
  { id: "other", label: "Other" }
];

export default function AddProduct() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const urlParams = new URLSearchParams(window.location.search);
  const editId = urlParams.get('edit');
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    original_price: '',
    discounted_price: '',
    discount_reason: '',
    expiration_date: '',
    quantity_available: '',
    location: '',
    pickup_available: true,
    delivery_available: false
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [success, setSuccess] = useState(false);

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me()
  });

  const { data: seller } = useQuery({
    queryKey: ['mySeller', user?.email],
    queryFn: async () => {
      const sellers = await base44.entities.Seller.filter({ user_email: user?.email });
      return sellers[0];
    },
    enabled: !!user?.email
  });

  const { data: editProduct } = useQuery({
    queryKey: ['editProduct', editId],
    queryFn: async () => {
      const products = await base44.entities.Product.filter({ id: editId });
      return products[0];
    },
    enabled: !!editId
  });

  useEffect(() => {
    if (editProduct) {
      setFormData({
        title: editProduct.title || '',
        description: editProduct.description || '',
        category: editProduct.category || '',
        original_price: editProduct.original_price?.toString() || '',
        discounted_price: editProduct.discounted_price?.toString() || '',
        discount_reason: editProduct.discount_reason || '',
        expiration_date: editProduct.expiration_date || '',
        quantity_available: editProduct.quantity_available?.toString() || '',
        location: editProduct.location || '',
        pickup_available: editProduct.pickup_available ?? true,
        delivery_available: editProduct.delivery_available ?? false
      });
      if (editProduct.image_url) {
        setImagePreview(editProduct.image_url);
      }
    }
  }, [editProduct]);

  const createProductMutation = useMutation({
    mutationFn: async (data) => {
      let image_url = editProduct?.image_url || null;
      
      if (imageFile) {
        const { file_url } = await base44.integrations.Core.UploadFile({ file: imageFile });
        image_url = file_url;
      }
      
      const productData = {
        ...data,
        original_price: parseFloat(data.original_price),
        discounted_price: parseFloat(data.discounted_price),
        quantity_available: parseInt(data.quantity_available),
        image_url,
        seller_id: seller?.id,
        seller_name: seller?.business_name,
        status: 'active'
      };
      
      if (editId) {
        return base44.entities.Product.update(editId, productData);
      }
      return base44.entities.Product.create(productData);
    },
    onSuccess: () => {
      setSuccess(true);
      queryClient.invalidateQueries(['myProducts']);
      setTimeout(() => {
        navigate(createPageUrl("SellerDashboard"));
      }, 1500);
    }
  });

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    createProductMutation.mutate(formData);
  };

  const discount = formData.original_price && formData.discounted_price
    ? Math.round(((parseFloat(formData.original_price) - parseFloat(formData.discounted_price)) / parseFloat(formData.original_price)) * 100)
    : 0;

  if (!seller) {
    return (
      <div className="min-h-screen bg-[#f8f6f3] flex items-center justify-center">
        <Card className="max-w-md w-full mx-4">
          <CardContent className="pt-6 text-center">
            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Create a Seller Account First</h2>
            <p className="text-gray-600 mb-6">You need to register as a seller before adding products.</p>
            <Button 
              className="bg-[#4A7C59] hover:bg-[#3d6b4a]"
              onClick={() => navigate(createPageUrl("BecomeASeller"))}
            >
              Become a Seller
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8f6f3]">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <button
            onClick={() => navigate(createPageUrl("SellerDashboard"))}
            className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-8 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Dashboard
          </button>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="shadow-xl">
              <CardHeader>
                <CardTitle className="text-2xl">
                  {editId ? "Edit Product" : "Add New Product"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {success ? (
                  <div className="text-center py-12">
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Check className="w-10 h-10 text-green-600" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                      Product {editId ? "Updated" : "Added"} Successfully!
                    </h3>
                    <p className="text-gray-600">Redirecting to dashboard...</p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Image Upload */}
                    <div>
                      <Label>Product Image</Label>
                      <div 
                        className="mt-2 border-2 border-dashed border-gray-300 rounded-2xl p-8 text-center cursor-pointer hover:border-[#4A7C59] transition-colors"
                        onClick={() => document.getElementById('product-image').click()}
                      >
                        {imagePreview ? (
                          <div className="relative">
                            <img 
                              src={imagePreview} 
                              alt="Preview" 
                              className="max-h-64 mx-auto rounded-xl object-cover"
                            />
                            <p className="text-sm text-gray-500 mt-2">Click to change image</p>
                          </div>
                        ) : (
                          <>
                            <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                            <p className="text-gray-600">Click to upload product image</p>
                            <p className="text-sm text-gray-400">PNG, JPG up to 10MB</p>
                          </>
                        )}
                      </div>
                      <input
                        id="product-image"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleImageChange}
                      />
                    </div>
                    
                    {/* Basic Info */}
                    <div>
                      <Label htmlFor="title">Product Title *</Label>
                      <Input
                        id="title"
                        value={formData.title}
                        onChange={(e) => setFormData({...formData, title: e.target.value})}
                        placeholder="e.g., Organic Whole Wheat Bread"
                        required
                        className="mt-1"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        id="description"
                        value={formData.description}
                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                        placeholder="Describe your product..."
                        rows={3}
                        className="mt-1"
                      />
                    </div>
                    
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="category">Category *</Label>
                        <Select 
                          value={formData.category} 
                          onValueChange={(value) => setFormData({...formData, category: value})}
                        >
                          <SelectTrigger className="mt-1">
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                          <SelectContent>
                            {categories.map(cat => (
                              <SelectItem key={cat.id} value={cat.id}>{cat.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div>
                        <Label htmlFor="discount_reason">Discount Reason *</Label>
                        <Select 
                          value={formData.discount_reason} 
                          onValueChange={(value) => setFormData({...formData, discount_reason: value})}
                        >
                          <SelectTrigger className="mt-1">
                            <SelectValue placeholder="Why is it discounted?" />
                          </SelectTrigger>
                          <SelectContent>
                            {discountReasons.map(reason => (
                              <SelectItem key={reason.id} value={reason.id}>{reason.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    
                    {/* Pricing */}
                    <div className="bg-gray-50 rounded-xl p-6">
                      <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <DollarSign className="w-5 h-5" />
                        Pricing
                      </h3>
                      <div className="grid md:grid-cols-3 gap-4">
                        <div>
                          <Label htmlFor="original_price">Original Price *</Label>
                          <div className="relative mt-1">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                            <Input
                              id="original_price"
                              type="number"
                              step="0.01"
                              min="0"
                              value={formData.original_price}
                              onChange={(e) => setFormData({...formData, original_price: e.target.value})}
                              placeholder="0.00"
                              required
                              className="pl-7"
                            />
                          </div>
                        </div>
                        
                        <div>
                          <Label htmlFor="discounted_price">Discounted Price *</Label>
                          <div className="relative mt-1">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                            <Input
                              id="discounted_price"
                              type="number"
                              step="0.01"
                              min="0"
                              value={formData.discounted_price}
                              onChange={(e) => setFormData({...formData, discounted_price: e.target.value})}
                              placeholder="0.00"
                              required
                              className="pl-7"
                            />
                          </div>
                        </div>
                        
                        <div className="flex items-end">
                          {discount > 0 && (
                            <div className="bg-[#4A7C59] text-white px-4 py-2 rounded-lg font-semibold">
                              {discount}% OFF
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    {/* Inventory & Dates */}
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="quantity_available">Quantity Available *</Label>
                        <div className="relative mt-1">
                          <Package className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                          <Input
                            id="quantity_available"
                            type="number"
                            min="1"
                            value={formData.quantity_available}
                            onChange={(e) => setFormData({...formData, quantity_available: e.target.value})}
                            placeholder="Number of units"
                            required
                            className="pl-10"
                          />
                        </div>
                      </div>
                      
                      <div>
                        <Label htmlFor="expiration_date">Expiration / Best By Date</Label>
                        <div className="relative mt-1">
                          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                          <Input
                            id="expiration_date"
                            type="date"
                            value={formData.expiration_date}
                            onChange={(e) => setFormData({...formData, expiration_date: e.target.value})}
                            className="pl-10"
                          />
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      <Label htmlFor="location">Pickup/Delivery Location</Label>
                      <Input
                        id="location"
                        value={formData.location}
                        onChange={(e) => setFormData({...formData, location: e.target.value})}
                        placeholder="e.g., 123 Main St, Downtown"
                        className="mt-1"
                      />
                    </div>
                    
                    {/* Fulfillment Options */}
                    <div className="bg-gray-50 rounded-xl p-6">
                      <h3 className="font-semibold text-gray-900 mb-4">Fulfillment Options</h3>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <Label>Pickup Available</Label>
                            <p className="text-sm text-gray-500">Customers can pick up at your location</p>
                          </div>
                          <Switch
                            checked={formData.pickup_available}
                            onCheckedChange={(checked) => setFormData({...formData, pickup_available: checked})}
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <div>
                            <Label>Delivery Available</Label>
                            <p className="text-sm text-gray-500">You can deliver to customers</p>
                          </div>
                          <Switch
                            checked={formData.delivery_available}
                            onCheckedChange={(checked) => setFormData({...formData, delivery_available: checked})}
                          />
                        </div>
                      </div>
                    </div>
                    
                    <Button
                      type="submit"
                      size="lg"
                      className="w-full bg-[#4A7C59] hover:bg-[#3d6b4a] py-6 text-lg"
                      disabled={createProductMutation.isPending || !formData.title || !formData.category || !formData.discount_reason || !formData.original_price || !formData.discounted_price || !formData.quantity_available}
                    >
                      {createProductMutation.isPending ? (
                        <>
                          <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                          {editId ? "Updating..." : "Adding..."}
                        </>
                      ) : (
                        <>
                          {editId ? "Update Product" : "Add Product"}
                        </>
                      )}
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}