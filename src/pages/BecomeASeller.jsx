import React, { useState } from 'react';
import { base44 } from '../api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "../utils/index";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { Label } from "../components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { 
  Store, 
  Building2, 
  MapPin, 
  Phone, 
  Mail,
  CheckCircle,
  ArrowRight,
  Upload,
  Loader2
} from "lucide-react";
import { motion } from "framer-motion";

const businessTypes = [
  { id: "restaurant", label: "Restaurant" },
  { id: "grocery_store", label: "Grocery Store" },
  { id: "bakery", label: "Bakery" },
  { id: "supermarket", label: "Supermarket" },
  { id: "brand", label: "Brand / Manufacturer" },
  { id: "individual", label: "Individual Seller" },
  { id: "cafe", label: "Café / Coffee Shop" },
  { id: "farm", label: "Farm / Producer" },
  { id: "other", label: "Other" }
];

export default function BecomeASeller() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  
  const [formData, setFormData] = useState({
    business_name: '',
    business_type: '',
    description: '',
    address: '',
    city: '',
    phone: '',
    email: ''
  });
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me()
  });

  const { data: existingSeller } = useQuery({
    queryKey: ['mySeller', user?.email],
    queryFn: async () => {
      const sellers = await base44.entities.Seller.filter({ user_email: user?.email });
      return sellers[0];
    },
    enabled: !!user?.email
  });

  const createSellerMutation = useMutation({
    mutationFn: async (data) => {
      let logo_url = null;
      
      if (logoFile) {
        const { file_url } = await base44.integrations.Core.UploadFile({ file: logoFile });
        logo_url = file_url;
      }
      
      return base44.entities.Seller.create({
        ...data,
        logo_url,
        user_email: user?.email,
        rating: 5.0,
        total_sales: 0,
        verified: false
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['mySeller']);
      navigate(createPageUrl("SellerDashboard"));
    }
  });

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setLogoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setLogoPreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    createSellerMutation.mutate(formData);
  };

  // If already a seller, redirect to dashboard
  if (existingSeller) {
    return (
      <div className="min-h-screen bg-[#f8f6f3] flex items-center justify-center">
        <Card className="max-w-md w-full mx-4">
          <CardContent className="pt-6 text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">You're already a seller!</h2>
            <p className="text-gray-600 mb-6">
              Go to your dashboard to manage products and orders.
            </p>
            <Button 
              className="bg-[#4A7C59] hover:bg-[#3d6b4a]"
              onClick={() => navigate(createPageUrl("SellerDashboard"))}
            >
              Go to Dashboard
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8f6f3]">
      {/* Hero */}
      <div className="bg-gradient-to-br from-[#4A7C59] to-[#3d6b4a] text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Store className="w-16 h-16 mx-auto mb-6 opacity-90" />
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Start Selling Today
            </h1>
            <p className="text-xl text-white/80 max-w-2xl mx-auto">
              Join thousands of businesses reducing waste and reaching new customers. 
              It's free to get started.
            </p>
          </motion.div>
        </div>
      </div>
      
      {/* Form */}
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto">
          <Card className="shadow-xl">
            <CardHeader>
              <CardTitle className="text-2xl">Business Information</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Logo Upload */}
                <div className="text-center">
                  <div 
                    className="w-32 h-32 rounded-2xl bg-gray-100 mx-auto mb-4 flex items-center justify-center overflow-hidden border-2 border-dashed border-gray-300 cursor-pointer hover:border-[#4A7C59] transition-colors"
                    onClick={() => document.getElementById('logo-upload').click()}
                  >
                    {logoPreview ? (
                      <img src={logoPreview} alt="Logo preview" className="w-full h-full object-cover" />
                    ) : (
                      <Upload className="w-8 h-8 text-gray-400" />
                    )}
                  </div>
                  <input
                    id="logo-upload"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleLogoChange}
                  />
                  <p className="text-sm text-gray-500">Upload your logo</p>
                </div>
                
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <Label htmlFor="business_name">Business Name *</Label>
                    <Input
                      id="business_name"
                      value={formData.business_name}
                      onChange={(e) => setFormData({...formData, business_name: e.target.value})}
                      placeholder="Your business name"
                      required
                      className="mt-1"
                    />
                  </div>
                  
                  <div className="md:col-span-2">
                    <Label htmlFor="business_type">Business Type *</Label>
                    <Select 
                      value={formData.business_type} 
                      onValueChange={(value) => setFormData({...formData, business_type: value})}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Select your business type" />
                      </SelectTrigger>
                      <SelectContent>
                        {businessTypes.map(type => (
                          <SelectItem key={type.id} value={type.id}>{type.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="md:col-span-2">
                    <Label htmlFor="description">About Your Business</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData({...formData, description: e.target.value})}
                      placeholder="Tell customers about your business..."
                      rows={4}
                      className="mt-1"
                    />
                  </div>
                  
                  <div className="md:col-span-2">
                    <Label htmlFor="address">Address</Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <Input
                        id="address"
                        value={formData.address}
                        onChange={(e) => setFormData({...formData, address: e.target.value})}
                        placeholder="Street address"
                        className="pl-10 mt-1"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="city">City *</Label>
                    <div className="relative">
                      <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <Input
                        id="city"
                        value={formData.city}
                        onChange={(e) => setFormData({...formData, city: e.target.value})}
                        placeholder="City"
                        required
                        className="pl-10 mt-1"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="phone">Phone</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <Input
                        id="phone"
                        value={formData.phone}
                        onChange={(e) => setFormData({...formData, phone: e.target.value})}
                        placeholder="Phone number"
                        className="pl-10 mt-1"
                      />
                    </div>
                  </div>
                  
                  <div className="md:col-span-2">
                    <Label htmlFor="email">Contact Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        placeholder="contact@business.com"
                        className="pl-10 mt-1"
                      />
                    </div>
                  </div>
                </div>
                
                <Button
                  type="submit"
                  size="lg"
                  className="w-full bg-[#4A7C59] hover:bg-[#3d6b4a] py-6 text-lg"
                  disabled={createSellerMutation.isPending || !formData.business_name || !formData.business_type || !formData.city}
                >
                  {createSellerMutation.isPending ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      Create Seller Account
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}