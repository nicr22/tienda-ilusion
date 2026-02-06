import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ProductGrid } from '@/components/productos/ProductGrid';
import { useProductos } from '@/hooks/useProductos';

export const FeaturedProducts = () => {
  const { data: productos, isLoading } = useProductos({ destacados: true });

  return (
    <section className="py-12 md:py-16">
      <div className="container">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl md:text-3xl font-display font-bold">
            Productos Destacados
          </h2>
          <Link to="/catalogo?destacados=true">
            <Button variant="ghost" className="gap-2">
              Ver todos
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        <ProductGrid 
          productos={productos?.slice(0, 8) || []} 
          isLoading={isLoading} 
        />
      </div>
    </section>
  );
};
