import { Link } from 'react-router-dom';
import { ShoppingCart, MessageCircle } from 'lucide-react';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useCartStore } from '@/stores/useCartStore';
import { useConfiguracion } from '@/hooks/useConfiguracion';
import { toast } from 'sonner';
import type { Producto } from '@/hooks/useProductos';

interface ProductCardProps {
  producto: Producto;
}

export const ProductCard = ({ producto }: ProductCardProps) => {
  const { addItem } = useCartStore();
  const { data: config } = useConfiguracion();
  const whatsappNumber = config?.whatsapp_numero?.replace(/\D/g, '') || '51913033869';

  const handleAddToCart = () => {
    if (producto.stock && producto.stock > 0) {
      addItem({
        id: producto.id,
        nombre: producto.nombre,
        precio: producto.precio,
        imagen_url: producto.imagen_url,
        stock: producto.stock,
      });
      toast.success('Producto añadido al carrito');
    } else {
      toast.error('Producto sin stock');
    }
  };

  const handleWhatsApp = () => {
    const message = `Hola, me interesa el producto: ${producto.nombre} - S/ ${producto.precio.toFixed(2)}`;
    const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-PE', {
      style: 'currency',
      currency: 'PEN',
    }).format(price);
  };

  return (
    <Card className="group overflow-hidden transition-all duration-300 hover:shadow-lg">
      <Link to={`/producto/${producto.id}`}>
        <div className="relative aspect-square overflow-hidden bg-muted">
          {producto.imagen_url ? (
            <img
              src={producto.imagen_url}
              alt={producto.nombre}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground">
              Sin imagen
            </div>
          )}
          {producto.destacado && (
            <Badge className="absolute top-2 left-2 bg-accent text-accent-foreground">
              Destacado
            </Badge>
          )}
          {producto.stock !== null && producto.stock <= 0 && (
            <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
              <Badge variant="destructive">Agotado</Badge>
            </div>
          )}
        </div>
      </Link>

      <CardContent className="p-4">
        <Link to={`/producto/${producto.id}`}>
          <h3 className="font-semibold text-foreground line-clamp-2 hover:text-primary transition-colors">
            {producto.nombre}
          </h3>
        </Link>
        {producto.categorias && (
          <p className="text-xs text-muted-foreground mt-1">
            {producto.categorias.nombre}
          </p>
        )}
        <p className="text-lg font-bold text-primary mt-2">
          {formatPrice(producto.precio)}
        </p>
        {producto.stock !== null && producto.stock > 0 && producto.stock <= 5 && (
          <p className="text-xs text-destructive mt-1">
            ¡Solo quedan {producto.stock}!
          </p>
        )}
      </CardContent>

      <CardFooter className="p-4 pt-0 gap-2">
        <Button
          onClick={handleWhatsApp}
          variant="outline"
          className="flex-1"
          size="sm"
        >
          <MessageCircle className="h-4 w-4 mr-1" />
          WhatsApp
        </Button>
        <Button
          onClick={handleAddToCart}
          className="flex-1"
          size="sm"
          disabled={!producto.stock || producto.stock <= 0}
        >
          <ShoppingCart className="h-4 w-4 mr-1" />
          Comprar
        </Button>
      </CardFooter>
    </Card>
  );
};
