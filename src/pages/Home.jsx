import { base44 } from '../api/base44Client';
import { useQuery } from '@tanstack/react-query';
import HeroSection from '../components/home/HeroSection';
import CategorySection from '../components/home/CategorySection';
import FeaturedProducts from '../components/home/FeaturedProducts';
import HowItWorks from '../components/home/HowItWorks';
import ImpactSection from '../components/home/ImpactSection';
import SellerCTA from '../components/home/SellerCTA';

export default function Home() {
  const { data: products = [], isLoading } = useQuery({
    queryKey: ['featured-products'],
    queryFn: () => base44.entities.Product.filter({ status: 'active' }, '-created_date', 8)
  });

  return (
    <div className="min-h-screen">
      <HeroSection />
      <CategorySection />
      <FeaturedProducts products={products} isLoading={isLoading} />
      <HowItWorks />
      <ImpactSection />
      <SellerCTA />
    </div>
  );
}