import { AdminLayout } from '@/components/admin/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Package, ShoppingCart, DollarSign, AlertTriangle } from 'lucide-react';
import { useAllProductos } from '@/hooks/useProductos';
import { usePedidos } from '@/hooks/usePedidos';
import { Skeleton } from '@/components/ui/skeleton';

const AdminDashboard = () => {
  const { data: productos, isLoading: productosLoading } = useAllProductos();
  const { data: pedidos, isLoading: pedidosLoading } = usePedidos();

  const isLoading = productosLoading || pedidosLoading;

  const stats = {
    totalProductos: productos?.length || 0,
    productosActivos: productos?.filter((p) => p.activo).length || 0,
    productosBajoStock: productos?.filter((p) => (p.stock || 0) <= 5 && p.activo).length || 0,
    totalPedidos: pedidos?.length || 0,
    pedidosPendientes: pedidos?.filter((p) => p.estado === 'pendiente').length || 0,
    ventasHoy: pedidos?.filter((p) => {
      const today = new Date().toDateString();
      return new Date(p.created_at).toDateString() === today;
    }).reduce((acc, p) => acc + p.total, 0) || 0,
    ventasMes: pedidos?.filter((p) => {
      const now = new Date();
      const pedidoDate = new Date(p.created_at);
      return pedidoDate.getMonth() === now.getMonth() && pedidoDate.getFullYear() === now.getFullYear();
    }).reduce((acc, p) => acc + p.total, 0) || 0,
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-PE', {
      style: 'currency',
      currency: 'PEN',
    }).format(price);
  };

  if (isLoading) {
    return (
      <AdminLayout>
        <h1 className="text-3xl font-bold mb-8">Dashboard</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-lg" />
          ))}
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <h1 className="text-3xl font-bold mb-8">Dashboard</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Ventas del Mes
            </CardTitle>
            <DollarSign className="h-5 w-5 text-green-500" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{formatPrice(stats.ventasMes)}</p>
            <p className="text-xs text-muted-foreground">
              {formatPrice(stats.ventasHoy)} hoy
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pedidos Pendientes
            </CardTitle>
            <ShoppingCart className="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{stats.pedidosPendientes}</p>
            <p className="text-xs text-muted-foreground">
              {stats.totalPedidos} total
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Productos Activos
            </CardTitle>
            <Package className="h-5 w-5 text-blue-500" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{stats.productosActivos}</p>
            <p className="text-xs text-muted-foreground">
              {stats.totalProductos} total
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Bajo Stock
            </CardTitle>
            <AlertTriangle className="h-5 w-5 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{stats.productosBajoStock}</p>
            <p className="text-xs text-muted-foreground">
              productos con ≤5 unidades
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Orders */}
      <Card>
        <CardHeader>
          <CardTitle>Pedidos Recientes</CardTitle>
        </CardHeader>
        <CardContent>
          {pedidos && pedidos.length > 0 ? (
            <div className="space-y-4">
              {pedidos.slice(0, 5).map((pedido) => (
                <div
                  key={pedido.id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div>
                    <p className="font-medium">{pedido.cliente_nombre}</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(pedido.created_at).toLocaleDateString('es-PE')}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-primary">
                      {formatPrice(pedido.total)}
                    </p>
                    <p className="text-xs text-muted-foreground capitalize">
                      {pedido.estado}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-center py-4">
              No hay pedidos aún
            </p>
          )}
        </CardContent>
      </Card>
    </AdminLayout>
  );
};

export default AdminDashboard;
