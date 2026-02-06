import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useConfiguracion } from '@/hooks/useConfiguracion';

export const Footer = () => {
  const { data: config, isLoading: configLoading } = useConfiguracion();

  return (
    <footer className="border-t bg-secondary/30">
      <div className="container py-8 md:py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* About */}
          <div>
            <h3 className="font-display text-lg font-bold text-foreground mb-4">
              {configLoading ? '\u00A0' : (config?.nombre_tienda || 'Mi Tienda')}
            </h3>
            <p className="text-sm text-muted-foreground">
              Los mejores regalos para tus momentos especiales. Aniversarios, cumpleaños y más.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-foreground mb-4">Enlaces Rápidos</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/" className="text-sm text-muted-foreground hover:text-foreground">
                  Inicio
                </Link>
              </li>
              <li>
                <Link to="/catalogo" className="text-sm text-muted-foreground hover:text-foreground">
                  Catálogo
                </Link>
              </li>
              <li>
                <Link to="/auth" className="text-sm text-muted-foreground hover:text-foreground">
                  Mi Cuenta
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold text-foreground mb-4">Contacto</h4>
            <p className="text-sm text-muted-foreground">
              WhatsApp: {config?.whatsapp_numero || '+51 913 033 869'}
            </p>
          </div>
        </div>

        <div className="border-t mt-8 pt-8 text-center">
          <p className="text-sm text-muted-foreground flex items-center justify-center gap-1">
            Hecho con <Heart className="h-4 w-4 text-primary fill-primary" /> en Perú
          </p>
        </div>
      </div>
    </footer>
  );
};
