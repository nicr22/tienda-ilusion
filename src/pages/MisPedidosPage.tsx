import { useNavigate, Link } from 'react-router-dom';
import { Package, Clock, Truck, CheckCircle, XCircle, ChevronRight } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useMisPedidos, EstadoPedido } from '@/hooks/usePedidos';
import { useAuth } from '@/hooks/useAuth';

const estadoConfig: Record<EstadoPedido, { label: string; color: string; icon: React.ElementType }> = {
  pendiente: { label: 'Pendiente', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
  procesando: { label: 'Procesando', color: 'bg-blue-100 text-blue-800', icon: Package },
  enviado: { label: 'Enviado', color: 'bg-purple-100 text-purple-800', icon: Truck },
  entregado: { label: 'Entregado', color: 'bg-green-100 text-green-800', icon: CheckCircle },
  cancelado: { label: 'Cancelado', color: 'bg-red-100 text-red-800', icon: XCircle },
};

const MisPedidosPage = () => {
  const navigate = useNavigate();
  const { user, isLoading: authLoading } = useAuth();
  const { data: pedidos, isLoading } = useMisPedidos();

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-PE', {
      style: 'currency',
      currency: 'PEN',
    }).format(price);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('es-PE', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  if (authLoading) {
    return (
      <MainLayout>
        <div className="container py-8">
          <Skeleton className="h-10 w-48 mb-8" />
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-32 w-full rounded-lg" />
            ))}
          </div>
        </div>
      </MainLayout>
    );
  }

  if (!user) {
    navigate('/auth');
    return null;
  }

  return (
    <MainLayout>
      <div className="container py-8">
        <h1 className="text-3xl font-display font-bold mb-8">Mis Pedidos</h1>

        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-32 w-full rounded-lg" />
            ))}
          </div>
        ) : !pedidos || pedidos.length === 0 ? (
          <div className="text-center py-12">
            <Package className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">No tienes pedidos aún</h2>
            <p className="text-muted-foreground mb-6">
              ¡Explora nuestro catálogo y haz tu primer pedido!
            </p>
            <Link to="/catalogo">
              <Button>Ir al Catálogo</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {pedidos.map((pedido) => {
              const estado = estadoConfig[pedido.estado];
              const EstadoIcon = estado.icon;

              return (
                <Card key={pedido.id}>
                  <CardContent className="p-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <Badge className={estado.color}>
                            <EstadoIcon className="h-3 w-3 mr-1" />
                            {estado.label}
                          </Badge>
                          <span className="text-sm text-muted-foreground">
                            {formatDate(pedido.created_at)}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground mb-1">
                          Pedido #{pedido.id.slice(0, 8).toUpperCase()}
                        </p>
                        <p className="font-medium">
                          {pedido.productos.length} {pedido.productos.length === 1 ? 'producto' : 'productos'}
                        </p>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="text-sm text-muted-foreground">Total</p>
                          <p className="text-xl font-bold text-primary">
                            {formatPrice(pedido.total)}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Products preview */}
                    <div className="mt-4 pt-4 border-t">
                      <div className="flex gap-2 overflow-x-auto pb-2">
                        {pedido.productos.slice(0, 4).map((item, idx) => (
                          <div
                            key={idx}
                            className="w-16 h-16 rounded bg-muted flex-shrink-0 overflow-hidden"
                          >
                            {item.imagen_url ? (
                              <img
                                src={item.imagen_url}
                                alt={item.nombre}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="flex items-center justify-center h-full text-xs text-muted-foreground">
                                Sin img
                              </div>
                            )}
                          </div>
                        ))}
                        {pedido.productos.length > 4 && (
                          <div className="w-16 h-16 rounded bg-muted flex-shrink-0 flex items-center justify-center text-sm font-medium text-muted-foreground">
                            +{pedido.productos.length - 4}
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default MisPedidosPage;
