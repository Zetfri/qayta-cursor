import React, { useState } from 'react';
import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "../src/utils/index";
import { base44 } from '../src/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Button } from "../src/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../src/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "../src/components/ui/sheet";
import {
  Search,
  Menu,
  User,
  ShoppingBag,
  Store,
  LogOut,
  ChevronDown,
  MapPin,
  Globe
} from "lucide-react";
import { useI18n } from '../src/components/hooks/useI18n';

export default function Layout({ children, currentPageName }) {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { t, language, setLanguage, availableLanguages, availableLanguagesLong } = useI18n();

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

  const handleLogout = () => {
    base44.auth.logout();
  };

  const navLinks = [
    { label: t('browse'), page: "Browse", icon: Search },
    { label: t('map'), page: "Map", icon: MapPin },
    { label: t('how_it_works'), page: "Home", hash: "#how-it-works" }
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <style>{`
        :root {
          --qayta-primary: #C4E86B;
          --qayta-dark: #2E2E2E;
        }
      `}</style>
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-50">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16 md:h-20">
            {/* Logo */}
            <Link to={createPageUrl("Home")} className="flex items-center gap-2">
              <div className="w-10 h-10 bg-[#C4E86B] rounded-xl flex items-center justify-center">
                <span className="text-2xl font-bold text-[#2E2E2E]">Q</span>
              </div>
              <span className="text-xl font-bold text-gray-900 hidden sm:block">{t('app_name')}</span>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-8">
              {navLinks.map(link => (
                <Link
                  key={link.page}
                  to={createPageUrl(link.page) + (link.hash || '')}
                  className={`text-gray-600 hover:text-[#C4E86B] transition-colors font-medium ${currentPageName === link.page ? 'text-[#2E2E2E]' : ''
                    }`}
                >
                  {link.label}
                </Link>
              ))}

              {seller ? (
                <Link
                  to={createPageUrl("SellerDashboard")}
                  className={`text-gray-600 hover:text-[#C4E86B] transition-colors font-medium flex items-center gap-1 ${currentPageName === 'SellerDashboard' ? 'text-[#2E2E2E]' : ''
                    }`}
                >
                  <Store className="w-4 h-4" />
                  {t('seller_dashboard')}
                </Link>
              ) : (
                <Link
                  to={createPageUrl("BecomeASeller")}
                  className="text-gray-600 hover:text-[#C4E86B] transition-colors font-medium"
                >
                  {t('sell_on_qayta')}
                </Link>
              )}
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-3">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <Globe className="w-5 h-5 text-gray-600" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {availableLanguages.map((lang) => (
                    <DropdownMenuItem key={lang} onClick={() => setLanguage(lang)} disabled={language === lang}>
                      {availableLanguagesLong[lang]}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              {user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-[#C4E86B]/20 rounded-full flex items-center justify-center">
                        <User className="w-4 h-4 text-[#2E2E2E]" />
                      </div>
                      <span className="hidden sm:inline text-gray-700">{user.full_name?.split(' ')[0] || 'Account'}</span>
                      <ChevronDown className="w-4 h-4 text-gray-400" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <div className="px-3 py-2">
                      <p className="font-medium text-gray-900">{user.full_name}</p>
                      <p className="text-sm text-gray-500">{user.email}</p>
                    </div>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => navigate(createPageUrl("Profile"))}>
                      <User className="w-4 h-4 mr-2" />
                      {t('my_profile')}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate(createPageUrl("MyOrders"))}>
                      <ShoppingBag className="w-4 h-4 mr-2" />
                      {t('my_orders')}
                    </DropdownMenuItem>
                    {seller && (
                      <DropdownMenuItem onClick={() => navigate(createPageUrl("SellerDashboard"))}>
                        <Store className="w-4 h-4 mr-2" />
                        {t('seller_dashboard')}
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout} className="text-red-600">
                      <LogOut className="w-4 h-4 mr-2" />
                      {t('logout')}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Button
                  onClick={() => base44.auth.redirectToLogin()}
                  className="bg-[#C4E86B] hover:bg-lime-300 text-[#2E2E2E] rounded-full px-6"
                >
                  {t('sign_in')}
                </Button>
              )}

              {/* Mobile Menu */}
              <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="md:hidden">
                    <Menu className="w-6 h-6" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-80">
                  <nav className="flex flex-col gap-4 mt-8">
                    {navLinks.map(link => (
                      <Link
                        key={link.page}
                        to={createPageUrl(link.page)}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-100 transition-colors"
                      >
                        <link.icon className="w-5 h-5 text-gray-500" />
                        <span className="font-medium">{link.label}</span>
                      </Link>
                    ))}

                    {user && (
                      <>
                        <Link
                          to={createPageUrl("Profile")}
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-100 transition-colors"
                        >
                          <User className="w-5 h-5 text-gray-500" />
                          <span className="font-medium">{t('my_profile')}</span>
                        </Link>
                        <Link
                          to={createPageUrl("MyOrders")}
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-100 transition-colors"
                        >
                          <ShoppingBag className="w-5 h-5 text-gray-500" />
                          <span className="font-medium">{t('my_orders')}</span>
                        </Link>
                      </>
                    )}

                    {seller ? (
                      <Link
                        to={createPageUrl("SellerDashboard")}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-100 transition-colors"
                      >
                        <Store className="w-5 h-5 text-gray-500" />
                        <span className="font-medium">{t('seller_dashboard')}</span>
                      </Link>
                    ) : (
                      <Link
                        to={createPageUrl("BecomeASeller")}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-100 transition-colors"
                      >
                        <Store className="w-5 h-5 text-gray-500" />
                        <span className="font-medium">{t('become_a_seller')}</span>
                      </Link>
                    )}
                  </nav>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 mb-12">
            <div className="md:col-span-2">
              <Link to={createPageUrl("Home")} className="flex items-center gap-2 mb-4">
                <div className="w-10 h-10 bg-[#C4E86B] rounded-xl flex items-center justify-center">
                  <span className="text-2xl font-bold text-[#2E2E2E]">Q</span>
                </div>
                <span className="text-xl font-bold">{t('app_name')}</span>
              </Link>
              <p className="text-gray-400 max-w-md leading-relaxed">
                {t('footer_tagline')}
              </p>
            </div>

            <div>
              <h4 className="font-semibold mb-4">{t('shop')}</h4>
              <ul className="space-y-2">
                <li><Link to={createPageUrl("Browse")} className="text-gray-400 hover:text-white transition-colors">{t('browse_all')}</Link></li>
                <li><Link to={createPageUrl("Browse?category=food")} className="text-gray-400 hover:text-white transition-colors">{t('food')}</Link></li>
                <li><Link to={createPageUrl("Browse?category=clothing")} className="text-gray-400 hover:text-white transition-colors">{t('clothing')}</Link></li>
                <li><Link to={createPageUrl("Browse?category=electronics")} className="text-gray-400 hover:text-white transition-colors">{t('electronics')}</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">{t('sellers')}</h4>
              <ul className="space-y-2">
                <li><Link to={createPageUrl("BecomeASeller")} className="text-gray-400 hover:text-white transition-colors">{t('become_a_seller')}</Link></li>
                <li><Link to={createPageUrl("SellerDashboard")} className="text-gray-400 hover:text-white transition-colors">{t('seller_dashboard')}</Link></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-gray-500 text-sm">
              {t('footer_legal', { year: new Date().getFullYear() })}
            </p>
            <div className="flex items-center gap-4 text-sm text-gray-500">
              <span>{t('footer_motto')}</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}