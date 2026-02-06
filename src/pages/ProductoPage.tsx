import { useParams, Link, useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ShoppingCart, MessageCircle, Minus, Plus } from 'lucide-react';
import { useState, useMemo } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useProducto, useProductos } from '@/hooks/useProductos';
import { useCartStore } from '@/stores/useCartStore';
import { useConfiguracion } from '@/hooks/useConfiguracion';
import { ProductGrid } from '@/components/productos/ProductGrid';
import { toast } from 'sonner';

const ProductoPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(1);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const { data: producto, isLoading } = useProducto(id || '');
  const { data: relacionados } = useProductos({ categoriaId: producto?.categoria_id || undefined });
  const { addItem } = useCartStore();
  const { data: config } = useConfiguracion();
  const whatsappNumber = config?.whatsapp_numero?.replace(/\D/g, '') || '51913033869';

  const allImages = useMemo(() => {
    if (!producto) return [];
    const imgs: string[] = [];
    if (producto.imagen_url) imgs.push(producto.imagen_url);
    if (producto.imagenes?.length) {
      producto.imagenes.forEach((img) => {
        if (img && !imgs.includes(img)) imgs.push(img);
      });
    }
    return imgs;
  }, [producto]);

  const handleAddToCart = () => {
    if (producto && producto.stock && producto.stock > 0) {
      for (let i = 0; i < quantity; i++) {
        addItem({
          id: producto.id,
          nombre: producto.nombre,
          precio: producto.precio,
          imagen_url: producto.imagen_url,
          stock: producto.stock,
        });
      }
      toast.success(`${quantity} ${quantity > 1 ? 'productos añadidos' : 'producto añadido'} al carrito`);
    } else {
      toast.error('Producto sin stock');
    }
  };

  const handleWhatsApp = () => {
    if (producto) {
      const message = `Hola, me interesa el producto: ${producto.nombre} - S/ ${producto.precio.toFixed(2)}`;
      const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
      window.open(url, '_blank');
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-PE', {
      style: 'currency',
      currency: 'PEN',
    }).format(price);
  };

  if (isLoading) {
    return (
      <MainLayout>
        <div className="container py-8">
          <div className="grid md:grid-cols-2 gap-8">
            <Skeleton className="aspect-square rounded-lg" />
            <div className="space-y-4">
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-6 w-1/4" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (!producto) {
    return (
      <MainLayout>
        <div className="container py-8 text-center">
          <h1 className="text-2xl font-bold mb-4">Producto no encontrado</h1>
          <Link to="/catalogo">
            <Button>Volver al catálogo</Button>
          </Link>
        </div>
      </MainLayout>
    );
  }

  const productosRelacionados = relacionados?.filter((p) => p.id !== producto.id).slice(0, 4) || [];

  return (
    <MainLayout>
      <div className="container py-8">
        {/* Breadcrumb */}
        <Button
          variant="ghost"
          className="mb-6"
          onClick={() => navigate(-1)}
        >
          <ChevronLeft className="h-4 w-4 mr-2" />
          Volver
        </Button>

        {/* Product Detail */}
        <div className="grid md:grid-cols-2 gap-8 mb-16">
          {/* Image Gallery */}
          <div className="space-y-3">
            {/* Main image */}
            <div className="relative aspect-square rounded-lg overflow-hidden bg-muted">
              {allImages.length > 0 ? (
                <img
                  src={allImages[selectedImageIndex] || allImages[0]}
                  alt={producto.nombre}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                  Sin imagen
                </div>
              )}
              {producto.destacado && (
                <Badge className="absolute top-4 left-4 bg-accent text-accent-foreground">
                  Destacado
                </Badge>
              )}
              {/* Navigation arrows */}
              {allImages.length > 1 && (
                <>
                  <Button
                    variant="secondary"
                    size="icon"
                    className="absolute left-2 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-white/80 hover:bg-white shadow"
                    onClick={() => setSelectedImageIndex((prev) => (prev === 0 ? allImages.length - 1 : prev - 1))}
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </Button>
                  <Button
                    variant="secondary"
                    size="icon"
                    className="absolute right-2 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-white/80 hover:bg-white shadow"
                    onClick={() => setSelectedImageIndex((prev) => (prev === allImages.length - 1 ? 0 : prev + 1))}
                  >
                    <ChevronRight className="h-5 w-5" />
                  </Button>
                  {/* Dots indicator */}
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                    {allImages.map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setSelectedImageIndex(i)}
                        className={`w-2 h-2 rounded-full transition-colors ${
                          i === selectedImageIndex ? 'bg-white' : 'bg-white/50'
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
            {/* Thumbnails */}
            {allImages.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {allImages.map((img, i) => (
                  <button
                    key={img}
                    onClick={() => setSelectedImageIndex(i)}
                    className={`flex-shrink-0 w-16 h-16 rounded-md overflow-hidden border-2 transition-colors ${
                      i === selectedImageIndex ? 'border-primary' : 'border-transparent hover:border-muted-foreground/30'
                    }`}
                  >
                    <img src={img} alt={`${producto.nombre} ${i + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex flex-col">
            <div>
              {producto.categorias && (
                <Link
                  to={`/catalogo?categoria=${producto.categorias.id}`}
                  className="text-sm text-muted-foreground hover:text-primary"
                >
                  {producto.categorias.nombre}
                </Link>
              )}
              <h1 className="text-3xl font-display font-bold mt-2 mb-4">
                {producto.nombre}
              </h1>
              <p className="text-3xl font-bold text-primary mb-4">
                {formatPrice(producto.precio)}
              </p>

              {producto.descripcion && (
                <p className="text-muted-foreground mb-6">{producto.descripcion}</p>
              )}

              {/* Stock */}
              <div className="mb-6">
                {producto.stock !== null && producto.stock > 0 ? (
                  <Badge variant="secondary" className="bg-green-100 text-green-800">
                    {producto.stock <= 5 ? `¡Solo quedan ${producto.stock}!` : 'En stock'}
                  </Badge>
                ) : (
                  <Badge variant="destructive">Agotado</Badge>
                )}
              </div>

              {/* Quantity */}
              {producto.stock && producto.stock > 0 && (
                <div className="flex items-center gap-4 mb-6">
                  <span className="text-sm font-medium">Cantidad:</span>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      disabled={quantity <= 1}
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <span className="w-12 text-center font-medium">{quantity}</span>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setQuantity(Math.min(producto.stock || 1, quantity + 1))}
                      disabled={quantity >= (producto.stock || 1)}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-4 mt-auto">
              <Button
                onClick={handleWhatsApp}
                variant="outline"
                size="lg"
                className="flex-1"
              >
                <MessageCircle className="h-5 w-5 mr-2" />
                Pedir por WhatsApp
              </Button>
              <Button
                onClick={handleAddToCart}
                size="lg"
                className="flex-1"
                disabled={!producto.stock || producto.stock <= 0}
              >
                <ShoppingCart className="h-5 w-5 mr-2" />
                Añadir al Carrito
              </Button>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {productosRelacionados.length > 0 && (
          <div>
            <h2 className="text-2xl font-display font-bold mb-6">
              Productos Relacionados
            </h2>
            <ProductGrid productos={productosRelacionados} />
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default ProductoPage;
