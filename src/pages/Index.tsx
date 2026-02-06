import { MainLayout } from '@/components/layout/MainLayout';
import { HeroBanner } from '@/components/home/HeroBanner';
import { CategoriesSection } from '@/components/home/CategoriesSection';
import { FeaturedProducts } from '@/components/home/FeaturedProducts';

const Index = () => {
  return (
    <MainLayout>
      <HeroBanner />
      <CategoriesSection />
      <FeaturedProducts />
    </MainLayout>
  );
};

export default Index;
