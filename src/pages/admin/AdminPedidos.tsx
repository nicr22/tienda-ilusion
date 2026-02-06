import { useState } from 'react';
import { MessageCircle, Clock, Package, Truck, CheckCircle, XCircle, Plus, Trash2 } from 'lucide-react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { usePedidos, useUpdatePedidoEstado, useCreatePedido, EstadoPedido, MetodoPago, ProductoPedido } from '@/hooks/usePedidos';
import { useConfiguracion } from '@/hooks/useConfiguracion';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';

const estadoConfig: Record<EstadoPedido, { label: string; color: string; icon: React.ElementType }> = {
  pendiente: { label: 'Pendiente', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
  procesando: { label: 'Procesando', color: 'bg-blue-100 text-blue-800', icon: Package },
  enviado: { label: 'Enviado', color: 'bg-purple-100 text-purple-800', icon: Truck },
  entregado: { label: 'Entregado', color: 'bg-green-100 text-green-800', icon: CheckCircle },
  cancelado: { label: 'Cancelado', color: 'bg-red-100 text-red-800', icon: XCircle },
};

const estadoOptions: EstadoPedido[] = ['pendiente', 'procesando', 'enviado', 'entregado', 'cancelado'];
const metodoPagoOptions: MetodoPago[] = ['yape', 'plin', 'transferencia', 'efectivo', 'mercadopago'];

const AdminPedidos = () => {
  const { data: pedidos, isLoading } = usePedidos();
  const updateEstado = useUpdatePedidoEstado();
  const createPedido = useCreatePedido();
  const { data: config } = useConfiguracion();
  const whatsappNumber = config?.whatsapp_numero?.replace(/\D/g, '') || '51913033869';

  const [showManualDialog, setShowManualDialog] = useState(false);
  const [manualForm, setManualForm] = useState({
    cliente_nombre: '',
    email: '',
    telefono: '',
    direccion: '',
    ciudad: '',
    notas: '',
    metodo_pago: 'efectivo' as MetodoPago,
  });
  const [manualItems, setManualItems] = useState<ProductoPedido[]>([
    { id: crypto.randomUUID(), nombre: '', precio: 0, cantidad: 1 },
  ]);

  const resetManualForm = () => {
    setManualForm({
      cliente_nombre: '',
      email: '',
      telefono: '',
      direccion: '',
      ciudad: '',
      notas: '',
      metodo_pago: 'efectivo',
    });
    setManualItems([{ id: crypto.randomUUID(), nombre: '', precio: 0, cantidad: 1 }]);
  };

  const addManualItem = () => {
    setManualItems([...manualItems, { id: crypto.randomUUID(), nombre: '', precio: 0, cantidad: 1 }]);
  };

  const removeManualItem = (index: number) => {
    if (manualItems.length > 1) {
      setManualItems(manualItems.filter((_, i) => i !== index));
    }
  };

  const updateManualItem = (index: number, field: string, value: string | number) => {
    const updated = [...manualItems];
    (updated[index] as any)[field] = value;
    setManualItems(updated);
  };

  const manualTotal = manualItems.reduce((sum, item) => sum + item.precio * item.cantidad, 0);

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!manualForm.cliente_nombre || !manualForm.telefono) {
      toast.error('Nombre y teléfono son obligatorios');
      return;
    }

    const validItems = manualItems.filter((item) => item.nombre && item.precio > 0);
    if (validItems.length === 0) {
      toast.error('Agrega al menos un producto');
      return;
    }

    try {
      await createPedido.mutateAsync({
        cliente_nombre: manualForm.cliente_nombre,
        email: manualForm.email || undefined,
        telefono: manualForm.telefono,
        direccion: manualForm.direccion || 'Pedido manual',
        ciudad: manualForm.ciudad || '-',
        notas: manualForm.notas || 'Pedido registrado manualmente',
        metodo_pago: manualForm.metodo_pago,
        total: manualTotal,
        productos: validItems,
        user_id: null,
      });
      toast.success('Pedido manual creado');
      setShowManualDialog(false);
      resetManualForm();
    } catch (error) {
      toast.error('Error al crear el pedido');
    }
  };

  const handleEstadoChange = async (pedidoId: string, estado: EstadoPedido) => {
    try {
      await updateEstado.mutateAsync({ id: pedidoId, estado });
      toast.success('Estado actualizado');
    } catch (error) {
      toast.error('Error al actualizar el estado');
    }
  };

  const handleWhatsApp = (pedido: any) => {
    const message = `Hola ${pedido.cliente_nombre}, te contactamos por tu pedido #${pedido.id.slice(0, 8).toUpperCase()}`;
    window.open(`https://wa.me/${pedido.telefono.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`, '_blank');
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-PE', {
      style: 'currency',
      currency: 'PEN',
    }).format(price);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('es-PE', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (isLoading) {
    return (
      <AdminLayout>
        <Skeleton className="h-10 w-48 mb-8" />
        <Skeleton className="h-96 w-full rounded-lg" />
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Pedidos</h1>
        <Dialog open={showManualDialog} onOpenChange={(open) => {
          setShowManualDialog(open);
          if (!open) resetManualForm();
        }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Pedido Manual
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Registrar Pedido Manual</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleManualSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Nombre del cliente *</Label>
                  <Input
                    value={manualForm.cliente_nombre}
                    onChange={(e) => setManualForm({ ...manualForm, cliente_nombre: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label>Teléfono *</Label>
                  <Input
                    value={manualForm.telefono}
                    onChange={(e) => setManualForm({ ...manualForm, telefono: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label>Email</Label>
                  <Input
                    type="email"
                    value={manualForm.email}
                    onChange={(e) => setManualForm({ ...manualForm, email: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Ciudad</Label>
                  <Input
                    value={manualForm.ciudad}
                    onChange={(e) => setManualForm({ ...manualForm, ciudad: e.target.value })}
                  />
                </div>
                <div className="col-span-2">
                  <Label>Dirección</Label>
                  <Input
                    value={manualForm.direccion}
                    onChange={(e) => setManualForm({ ...manualForm, direccion: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Método de pago</Label>
                  <Select
                    value={manualForm.metodo_pago}
                    onValueChange={(v) => setManualForm({ ...manualForm, metodo_pago: v as MetodoPago })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {metodoPagoOptions.map((m) => (
                        <SelectItem key={m} value={m} className="capitalize">{m}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Notas</Label>
                  <Input
                    value={manualForm.notas}
                    onChange={(e) => setManualForm({ ...manualForm, notas: e.target.value })}
                    placeholder="Opcional"
                  />
                </div>
              </div>

              {/* Products */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Productos</Label>
                  <Button type="button" variant="outline" size="sm" onClick={addManualItem}>
                    <Plus className="h-3 w-3 mr-1" />
                    Agregar
                  </Button>
                </div>
                <div className="space-y-2">
                  {manualItems.map((item, index) => (
                    <div key={index} className="flex gap-2 items-end">
                      <div className="flex-1">
                        {index === 0 && <Label className="text-xs">Producto</Label>}
                        <Input
                          placeholder="Nombre del producto"
                          value={item.nombre}
                          onChange={(e) => updateManualItem(index, 'nombre', e.target.value)}
                        />
                      </div>
                      <div className="w-24">
                        {index === 0 && <Label className="text-xs">Precio</Label>}
                        <Input
                          type="number"
                          step="0.01"
                          min="0"
                          placeholder="0.00"
                          value={item.precio || ''}
                          onChange={(e) => updateManualItem(index, 'precio', parseFloat(e.target.value) || 0)}
                        />
                      </div>
                      <div className="w-16">
                        {index === 0 && <Label className="text-xs">Cant.</Label>}
                        <Input
                          type="number"
                          min="1"
                          value={item.cantidad}
                          onChange={(e) => updateManualItem(index, 'cantidad', parseInt(e.target.value) || 1)}
                        />
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="flex-shrink-0"
                        onClick={() => removeManualItem(index)}
                        disabled={manualItems.length <= 1}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  ))}
                </div>
                <div className="text-right mt-3 font-semibold text-lg">
                  Total: {formatPrice(manualTotal)}
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setShowManualDialog(false)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={createPedido.isPending}>
                  Crear Pedido
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Pedido</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Método</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Fecha</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pedidos?.map((pedido) => {
                const estado = estadoConfig[pedido.estado];

                return (
                  <TableRow key={pedido.id}>
                    <TableCell>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="link" className="p-0 h-auto font-mono text-sm">
                            #{pedido.id.slice(0, 8).toUpperCase()}
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-lg">
                          <DialogHeader>
                            <DialogTitle>Detalle del Pedido</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div>
                              <h4 className="font-semibold mb-2">Cliente</h4>
                              <p>{pedido.cliente_nombre}</p>
                              {pedido.email && (
                                <p className="text-sm text-muted-foreground">{pedido.email}</p>
                              )}
                              <p className="text-sm text-muted-foreground">{pedido.telefono}</p>
                              <p className="text-sm text-muted-foreground">
                                {pedido.direccion}, {pedido.ciudad}
                              </p>
                              {pedido.notas && (
                                <p className="text-sm mt-2 p-2 bg-muted rounded">
                                  <strong>Notas:</strong> {pedido.notas}
                                </p>
                              )}
                            </div>
                            <div>
                              <h4 className="font-semibold mb-2">Productos</h4>
                              <div className="space-y-2">
                                {pedido.productos.map((item, idx) => (
                                  <div key={idx} className="flex justify-between text-sm">
                                    <span>
                                      {item.nombre} x{item.cantidad}
                                    </span>
                                    <span>{formatPrice(item.precio * item.cantidad)}</span>
                                  </div>
                                ))}
                              </div>
                              <div className="border-t mt-2 pt-2 flex justify-between font-semibold">
                                <span>Total</span>
                                <span>{formatPrice(pedido.total)}</span>
                              </div>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{pedido.cliente_nombre}</p>
                        <p className="text-sm text-muted-foreground">{pedido.telefono}</p>
                      </div>
                    </TableCell>
                    <TableCell className="font-semibold">
                      {formatPrice(pedido.total)}
                    </TableCell>
                    <TableCell className="capitalize">
                      {pedido.metodo_pago}
                    </TableCell>
                    <TableCell>
                      <Select
                        value={pedido.estado}
                        onValueChange={(value) => handleEstadoChange(pedido.id, value as EstadoPedido)}
                      >
                        <SelectTrigger className="w-[140px]">
                          <Badge className={estado.color}>
                            {estado.label}
                          </Badge>
                        </SelectTrigger>
                        <SelectContent>
                          {estadoOptions.map((opt) => (
                            <SelectItem key={opt} value={opt}>
                              {estadoConfig[opt].label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDate(pedido.created_at)}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleWhatsApp(pedido)}
                        title="Contactar por WhatsApp"
                      >
                        <MessageCircle className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
              {(!pedidos || pedidos.length === 0) && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    No hay pedidos aún
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </AdminLayout>
  );
};

export default AdminPedidos;
