import { Link } from 'react-router-dom';
import { ArrowRight, Gift } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useConfiguracion } from '@/hooks/useConfiguracion';

export const HeroBanner = () => {
  const { data: config } = useConfiguracion();

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-rose-light via-secondary to-background py-16 md:py-24">
      {/* Decorative elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-10 -right-10 h-40 w-40 rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute top-1/2 -left-10 h-32 w-32 rounded-full bg-accent/20 blur-3xl" />
      </div>

      <div className="container relative">
        <div className="max-w-2xl mx-auto text-center md:mx-0 md:text-left">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
            <Gift className="h-4 w-4" />
            Regalos Especiales
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold text-foreground mb-6">
            Haz cada momento{' '}
            <span className="text-primary">inolvidable</span>
          </h1>

          <p className="text-lg text-muted-foreground mb-8 max-w-lg">
            Encuentra el regalo perfecto para aniversarios, cumpleaños y ocasiones especiales. 
            Regalos únicos que crean recuerdos eternos.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
            <Link to="/catalogo">
              <Button size="lg" className="gap-2">
                Ver Catálogo
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/catalogo?destacados=true">
              <Button size="lg" variant="outline">
                Productos Destacados
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Banner Image */}
      {config?.banner_url && (
        <div className="absolute top-0 right-0 hidden lg:block w-1/2 h-full">
          <img
            src={config.banner_url}
            alt="Banner"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background to-transparent" />
        </div>
      )}
    </section>
  );
};
