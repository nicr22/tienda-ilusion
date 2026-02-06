import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { useCategorias } from '@/hooks/useCategorias';
import { Skeleton } from '@/components/ui/skeleton';

export const CategoriesSection = () => {
  const { data: categorias, isLoading } = useCategorias();

  if (isLoading) {
    return (
      <section className="py-12 bg-secondary/30">
        <div className="container">
          <h2 className="text-2xl md:text-3xl font-display font-bold text-center mb-8">
            Categorías
          </h2>
          <div className="flex gap-4 overflow-x-auto pb-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-32 flex-shrink-0 rounded-full" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (!categorias || categorias.length === 0) {
    return null;
  }

  return (
    <section className="py-12 bg-secondary/30">
      <div className="container">
        <h2 className="text-2xl md:text-3xl font-display font-bold text-center mb-8">
          Explora por Categorías
        </h2>
        <div className="flex flex-wrap justify-center gap-3">
          {categorias.map((categoria) => (
            <Link
              key={categoria.id}
              to={`/catalogo?categoria=${categoria.id}`}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-background border border-border text-foreground hover:border-primary hover:text-primary transition-colors"
            >
              {categoria.nombre}
              <ChevronRight className="h-4 w-4" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};
