import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, CreditCard, Wallet, Building2, Banknote, MessageCircle, Mail } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { useCartStore } from '@/stores/useCartStore';
import { useAuth } from '@/hooks/useAuth';
import { useCreatePedido, MetodoPago } from '@/hooks/usePedidos';
import { useConfiguracion } from '@/hooks/useConfiguracion';
import { toast } from 'sonner';

const checkoutSchema = z.object({
  cliente_nombre: z.string().min(2, 'Nombre requerido'),
  email: z.string().email('Email inválido'),
  telefono: z.string().min(9, 'Teléfono inválido'),
  direccion: z.string().min(5, 'Dirección requerida'),
  ciudad: z.string().min(2, 'Ciudad requerida'),
  notas: z.string().optional(),
  metodo_pago: z.enum(['mercadopago', 'yape', 'plin', 'transferencia', 'efectivo']),
});

type CheckoutValues = z.infer<typeof checkoutSchema>;

const allPaymentMethods = [
  { value: 'yape', label: 'Yape', icon: Wallet, description: 'Pago con Yape' },
  { value: 'plin', label: 'Plin', icon: Wallet, description: 'Pago con Plin' },
  { value: 'transferencia', label: 'Transferencia', icon: Building2, description: 'Transferencia bancaria' },
  { value: 'efectivo', label: 'Efectivo', icon: Banknote, description: 'Pago contra entrega' },
  { value: 'mercadopago', label: 'MercadoPago', icon: CreditCard, description: 'Tarjeta de crédito/débito' },
] as const;

const PaymentDetails = ({ method, config }: { method: string; config: any }) => {
  if (!config) return null;

  switch (method) {
    case 'yape':
      if (!config.yape_numero) return null;
      return (
        <div className="mt-3 p-3 bg-purple-50 border border-purple-200 rounded-lg text-sm">
          <p className="font-medium text-purple-800">Datos para Yape:</p>
          <p className="text-purple-700 mt-1">Numero: <span className="font-mono font-semibold">{config.yape_numero}</span></p>
        </div>
      );
    case 'plin':
      if (!config.plin_numero) return null;
      return (
        <div className="mt-3 p-3 bg-teal-50 border border-teal-200 rounded-lg text-sm">
          <p className="font-medium text-teal-800">Datos para Plin:</p>
          <p className="text-teal-700 mt-1">Numero: <span className="font-mono font-semibold">{config.plin_numero}</span></p>
        </div>
      );
    case 'transferencia':
      if (!config.banco_nombre && !config.banco_cuenta) return null;
      return (
        <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm">
          <p className="font-medium text-blue-800">Datos para Transferencia:</p>
          <div className="text-blue-700 mt-1 space-y-1">
            {config.banco_nombre && <p>Banco: <span className="font-semibold">{config.banco_nombre}</span></p>}
            {config.banco_titular && <p>Titular: <span className="font-semibold">{config.banco_titular}</span></p>}
            {config.banco_cuenta && <p>Cuenta: <span className="font-mono font-semibold">{config.banco_cuenta}</span></p>}
            {config.banco_cci && <p>CCI: <span className="font-mono font-semibold">{config.banco_cci}</span></p>}
          </div>
        </div>
      );
    case 'efectivo':
      return (
        <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg text-sm">
          <p className="text-green-700">Pagaras en efectivo al momento de recibir tu pedido.</p>
        </div>
      );
    case 'mercadopago':
      if (!config.mercadopago_link) return null;
      return (
        <div className="mt-3 p-3 bg-sky-50 border border-sky-200 rounded-lg text-sm">
          <p className="font-medium text-sky-800">Pago con MercadoPago:</p>
          <p className="text-sky-700 mt-1">
            Despues de confirmar, seras redirigido a MercadoPago para completar tu pago.
          </p>
        </div>
      );
    default:
      return null;
  }
};

const CheckoutPage = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const { items, getTotal, clearCart } = useCartStore();
  const { user } = useAuth();
  const createPedido = useCreatePedido();
  const { data: config } = useConfiguracion();
  const whatsappNumber = config?.whatsapp_numero?.replace(/\D/g, '') || '51913033869';
  const total = getTotal();

  const enabledMethods = useMemo(() => {
    const enabled = config?.metodos_pago_habilitados as string[] | null;
    if (!enabled || enabled.length === 0) return allPaymentMethods;
    return allPaymentMethods.filter((m) => enabled.includes(m.value));
  }, [config]);

  const form = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      cliente_nombre: '',
      email: user?.email || '',
      telefono: '',
      direccion: '',
      ciudad: '',
      notas: '',
      metodo_pago: enabledMethods[0]?.value || 'yape',
    },
  });

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-PE', {
      style: 'currency',
      currency: 'PEN',
    }).format(price);
  };

  const onSubmit = async (values: CheckoutValues) => {
    if (!user) {
      toast.error('Debes iniciar sesión para completar la compra');
      navigate('/auth');
      return;
    }

    if (items.length === 0) {
      toast.error('Tu carrito está vacío');
      navigate('/carrito');
      return;
    }

    setIsLoading(true);
    try {
      await createPedido.mutateAsync({
        cliente_nombre: values.cliente_nombre,
        email: values.email,
        telefono: values.telefono,
        direccion: values.direccion,
        ciudad: values.ciudad,
        notas: values.notas,
        metodo_pago: values.metodo_pago as MetodoPago,
        total,
        productos: items.map((item) => ({
          id: item.id,
          nombre: item.nombre,
          precio: item.precio,
          cantidad: item.cantidad,
          imagen_url: item.imagen_url,
        })),
      });

      // Build WhatsApp message before clearing cart
      const productList = items
        .map((item) => `• ${item.nombre} x${item.cantidad} - ${formatPrice(item.precio * item.cantidad)}`)
        .join('\n');
      const message = `🎁 *Nuevo Pedido*\n\n*Cliente:* ${values.cliente_nombre}\n*Email:* ${values.email}\n*Teléfono:* ${values.telefono}\n*Dirección:* ${values.direccion}, ${values.ciudad}\n\n*Productos:*\n${productList}\n\n*Total:* ${formatPrice(total)}\n*Método de pago:* ${values.metodo_pago.charAt(0).toUpperCase() + values.metodo_pago.slice(1)}${values.notas ? `\n\n*Notas:* ${values.notas}` : ''}`;

      clearCart();

      window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`, '_blank');

      navigate('/gracias');
    } catch (error) {
      console.error('Error creating order:', error);
      toast.error('Error al procesar el pedido');
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    navigate('/auth');
    return null;
  }

  if (items.length === 0) {
    navigate('/carrito');
    return null;
  }

  return (
    <MainLayout>
      <div className="container py-8">
        <h1 className="text-3xl font-display font-bold mb-8">Checkout</h1>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="grid lg:grid-cols-3 gap-8">
              {/* Form */}
              <div className="lg:col-span-2 space-y-6">
                {/* Shipping Info */}
                <Card>
                  <CardHeader>
                    <CardTitle>Información de Envío</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="cliente_nombre"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Nombre Completo</FormLabel>
                            <FormControl>
                              <Input placeholder="Tu nombre" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Correo Electrónico</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                <Input type="email" placeholder="tu@email.com" className="pl-10" {...field} />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <FormField
                      control={form.control}
                      name="telefono"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Teléfono</FormLabel>
                          <FormControl>
                            <Input placeholder="999 999 999" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="direccion"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Dirección</FormLabel>
                          <FormControl>
                            <Input placeholder="Calle, número, referencia" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="ciudad"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Ciudad</FormLabel>
                          <FormControl>
                            <Input placeholder="Lima" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="notas"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Notas adicionales (opcional)</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Instrucciones especiales para la entrega"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>

                {/* Payment Method */}
                <Card>
                  <CardHeader>
                    <CardTitle>Método de Pago</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <FormField
                      control={form.control}
                      name="metodo_pago"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <RadioGroup
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                              className="space-y-3"
                            >
                              {enabledMethods.map((method) => (
                                <div key={method.value}>
                                  <Label
                                    htmlFor={method.value}
                                    className="flex items-center gap-4 p-4 border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors has-[:checked]:border-primary has-[:checked]:bg-primary/5"
                                  >
                                    <RadioGroupItem value={method.value} id={method.value} />
                                    <method.icon className="h-5 w-5 text-muted-foreground" />
                                    <div>
                                      <span className="font-medium">{method.label}</span>
                                      <p className="text-sm text-muted-foreground">
                                        {method.description}
                                      </p>
                                    </div>
                                  </Label>
                                  {field.value === method.value && (
                                    <PaymentDetails method={method.value} config={config} />
                                  )}
                                </div>
                              ))}
                            </RadioGroup>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>
              </div>

              {/* Order Summary */}
              <div>
                <Card className="sticky top-24">
                  <CardHeader>
                    <CardTitle>Resumen del Pedido</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4 mb-6">
                      {items.map((item) => (
                        <div key={item.id} className="flex gap-3">
                          <div className="w-12 h-12 rounded bg-muted flex-shrink-0 overflow-hidden">
                            {item.imagen_url && (
                              <img
                                src={item.imagen_url}
                                alt={item.nombre}
                                className="w-full h-full object-cover"
                              />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium line-clamp-1">{item.nombre}</p>
                            <p className="text-xs text-muted-foreground">
                              {item.cantidad} x {formatPrice(item.precio)}
                            </p>
                          </div>
                          <span className="text-sm font-medium">
                            {formatPrice(item.precio * item.cantidad)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="border-t pt-4 space-y-2">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Subtotal</span>
                        <span>{formatPrice(total)}</span>
                      </div>
                      <div className="flex justify-between font-semibold text-lg pt-2">
                        <span>Total</span>
                        <span className="text-primary">{formatPrice(total)}</span>
                      </div>
                    </div>

                    <Button
                      type="submit"
                      className="w-full mt-6"
                      size="lg"
                      disabled={isLoading}
                    >
                      {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Confirmar Pedido
                    </Button>

                    <p className="text-xs text-center text-muted-foreground mt-4">
                      <MessageCircle className="h-3 w-3 inline mr-1" />
                      Serás redirigido a WhatsApp para confirmar tu pedido
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </form>
        </Form>
      </div>
    </MainLayout>
  );
};

export default CheckoutPage;
