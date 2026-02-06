import { useState, useEffect } from 'react';
import { Loader2, Save, ChevronDown, ChevronUp } from 'lucide-react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ImageUploader } from '@/components/admin/ImageUploader';
import { useConfiguracion, useUpdateConfiguracion } from '@/hooks/useConfiguracion';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';

const ALL_PAYMENT_METHODS = [
  { value: 'yape', label: 'Yape', description: 'Pago con Yape' },
  { value: 'plin', label: 'Plin', description: 'Pago con Plin' },
  { value: 'transferencia', label: 'Transferencia', description: 'Transferencia bancaria' },
  { value: 'efectivo', label: 'Efectivo', description: 'Pago contra entrega' },
  { value: 'mercadopago', label: 'MercadoPago', description: 'Tarjeta de crédito/débito' },
];

const AdminConfiguracion = () => {
  const { data: config, isLoading } = useConfiguracion();
  const updateConfig = useUpdateConfiguracion();

  const [formData, setFormData] = useState({
    nombre_tienda: '',
    whatsapp_numero: '',
    color_primario: '#F9A8D4',
  });

  const [paymentDetails, setPaymentDetails] = useState({
    yape_numero: '',
    plin_numero: '',
    banco_nombre: '',
    banco_cuenta: '',
    banco_cci: '',
    banco_titular: '',
    mercadopago_link: '',
  });

  const [logoImages, setLogoImages] = useState<string[]>([]);
  const [bannerImages, setBannerImages] = useState<string[]>([]);
  const [enabledMethods, setEnabledMethods] = useState<string[]>(
    ALL_PAYMENT_METHODS.map((m) => m.value)
  );
  const [openPaymentDetails, setOpenPaymentDetails] = useState<string | null>(null);

  useEffect(() => {
    if (config) {
      setFormData({
        nombre_tienda: config.nombre_tienda || '',
        whatsapp_numero: config.whatsapp_numero || '',
        color_primario: config.color_primario || '#F9A8D4',
      });
      setPaymentDetails({
        yape_numero: config.yape_numero || '',
        plin_numero: config.plin_numero || '',
        banco_nombre: config.banco_nombre || '',
        banco_cuenta: config.banco_cuenta || '',
        banco_cci: config.banco_cci || '',
        banco_titular: config.banco_titular || '',
        mercadopago_link: config.mercadopago_link || '',
      });
      if (config.logo_url) setLogoImages([config.logo_url]);
      if (config.banner_url) setBannerImages([config.banner_url]);
      if (config.metodos_pago_habilitados && config.metodos_pago_habilitados.length > 0) {
        setEnabledMethods(config.metodos_pago_habilitados);
      }
    }
  }, [config]);

  const togglePaymentMethod = (method: string) => {
    setEnabledMethods((prev) =>
      prev.includes(method)
        ? prev.filter((m) => m !== method)
        : [...prev, method]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (enabledMethods.length === 0) {
      toast.error('Debes habilitar al menos un método de pago');
      return;
    }

    try {
      await updateConfig.mutateAsync({
        ...formData,
        ...paymentDetails,
        logo_url: logoImages[0] || null,
        banner_url: bannerImages[0] || null,
        metodos_pago_habilitados: enabledMethods,
      } as any);
      toast.success('Configuración guardada');
    } catch (error) {
      toast.error('Error al guardar la configuración');
    }
  };

  const renderPaymentMethodDetails = (methodValue: string) => {
    switch (methodValue) {
      case 'yape':
        return (
          <div className="pt-3 border-t mt-3">
            <Label htmlFor="yape_numero">Número de Yape</Label>
            <Input
              id="yape_numero"
              value={paymentDetails.yape_numero}
              onChange={(e) => setPaymentDetails({ ...paymentDetails, yape_numero: e.target.value })}
              placeholder="999 999 999"
            />
            <p className="text-xs text-muted-foreground mt-1">
              El número donde recibirás los pagos de Yape
            </p>
          </div>
        );
      case 'plin':
        return (
          <div className="pt-3 border-t mt-3">
            <Label htmlFor="plin_numero">Número de Plin</Label>
            <Input
              id="plin_numero"
              value={paymentDetails.plin_numero}
              onChange={(e) => setPaymentDetails({ ...paymentDetails, plin_numero: e.target.value })}
              placeholder="999 999 999"
            />
            <p className="text-xs text-muted-foreground mt-1">
              El número donde recibirás los pagos de Plin
            </p>
          </div>
        );
      case 'transferencia':
        return (
          <div className="pt-3 border-t mt-3 space-y-3">
            <div>
              <Label htmlFor="banco_nombre">Nombre del Banco</Label>
              <Input
                id="banco_nombre"
                value={paymentDetails.banco_nombre}
                onChange={(e) => setPaymentDetails({ ...paymentDetails, banco_nombre: e.target.value })}
                placeholder="BCP, Interbank, BBVA, etc."
              />
            </div>
            <div>
              <Label htmlFor="banco_titular">Titular de la cuenta</Label>
              <Input
                id="banco_titular"
                value={paymentDetails.banco_titular}
                onChange={(e) => setPaymentDetails({ ...paymentDetails, banco_titular: e.target.value })}
                placeholder="Nombre completo del titular"
              />
            </div>
            <div>
              <Label htmlFor="banco_cuenta">Número de Cuenta</Label>
              <Input
                id="banco_cuenta"
                value={paymentDetails.banco_cuenta}
                onChange={(e) => setPaymentDetails({ ...paymentDetails, banco_cuenta: e.target.value })}
                placeholder="Número de cuenta bancaria"
              />
            </div>
            <div>
              <Label htmlFor="banco_cci">CCI (Código Interbancario)</Label>
              <Input
                id="banco_cci"
                value={paymentDetails.banco_cci}
                onChange={(e) => setPaymentDetails({ ...paymentDetails, banco_cci: e.target.value })}
                placeholder="Código CCI de 20 dígitos"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Para transferencias desde otros bancos
              </p>
            </div>
          </div>
        );
      case 'mercadopago':
        return (
          <div className="pt-3 border-t mt-3">
            <Label htmlFor="mercadopago_link">Link de MercadoPago</Label>
            <Input
              id="mercadopago_link"
              value={paymentDetails.mercadopago_link}
              onChange={(e) => setPaymentDetails({ ...paymentDetails, mercadopago_link: e.target.value })}
              placeholder="https://www.mercadopago.com.pe/..."
            />
            <p className="text-xs text-muted-foreground mt-1">
              Tu link de cobro de MercadoPago (opcional)
            </p>
          </div>
        );
      case 'efectivo':
        return (
          <div className="pt-3 border-t mt-3">
            <p className="text-sm text-muted-foreground">
              El cliente pagará en efectivo al recibir el pedido.
            </p>
          </div>
        );
      default:
        return null;
    }
  };

  if (isLoading) {
    return (
      <AdminLayout>
        <Skeleton className="h-10 w-48 mb-8" />
        <div className="space-y-6">
          <Skeleton className="h-64 w-full rounded-lg" />
          <Skeleton className="h-48 w-full rounded-lg" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <h1 className="text-3xl font-bold mb-8">Configuración</h1>

      <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle>Información de la Tienda</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="nombre_tienda">Nombre de la Tienda</Label>
              <Input
                id="nombre_tienda"
                value={formData.nombre_tienda}
                onChange={(e) => setFormData({ ...formData, nombre_tienda: e.target.value })}
                placeholder="Mi Tienda"
              />
            </div>
            <div>
              <Label htmlFor="whatsapp_numero">Número de WhatsApp</Label>
              <Input
                id="whatsapp_numero"
                value={formData.whatsapp_numero}
                onChange={(e) => setFormData({ ...formData, whatsapp_numero: e.target.value })}
                placeholder="+51 913 033 869"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Incluye el código de país (ej: +51)
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Imágenes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Logo</Label>
              <ImageUploader
                images={logoImages}
                onChange={setLogoImages}
                bucket="logos"
                maxFiles={1}
              />
            </div>
            <div>
              <Label>Banner Principal</Label>
              <ImageUploader
                images={bannerImages}
                onChange={setBannerImages}
                bucket="banners"
                maxFiles={1}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Métodos de Pago</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground mb-2">
              Habilita los métodos de pago y configura los datos para cada uno.
            </p>
            {ALL_PAYMENT_METHODS.map((method) => (
              <Collapsible
                key={method.value}
                open={openPaymentDetails === method.value}
                onOpenChange={(open) => setOpenPaymentDetails(open ? method.value : null)}
              >
                <div className="border rounded-lg p-3">
                  <div className="flex items-center justify-between">
                    <CollapsibleTrigger asChild>
                      <button type="button" className="flex-1 flex items-center gap-2 text-left">
                        {openPaymentDetails === method.value ? (
                          <ChevronUp className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <ChevronDown className="h-4 w-4 text-muted-foreground" />
                        )}
                        <div>
                          <p className="font-medium">{method.label}</p>
                          <p className="text-sm text-muted-foreground">{method.description}</p>
                        </div>
                      </button>
                    </CollapsibleTrigger>
                    <Switch
                      checked={enabledMethods.includes(method.value)}
                      onCheckedChange={() => togglePaymentMethod(method.value)}
                    />
                  </div>
                  <CollapsibleContent>
                    {renderPaymentMethodDetails(method.value)}
                  </CollapsibleContent>
                </div>
              </Collapsible>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Colores</CardTitle>
          </CardHeader>
          <CardContent>
            <div>
              <Label htmlFor="color_primario">Color Primario</Label>
              <div className="flex gap-2 items-center">
                <Input
                  id="color_primario"
                  type="color"
                  value={formData.color_primario}
                  onChange={(e) => setFormData({ ...formData, color_primario: e.target.value })}
                  className="w-16 h-10 p-1 cursor-pointer"
                />
                <Input
                  value={formData.color_primario}
                  onChange={(e) => setFormData({ ...formData, color_primario: e.target.value })}
                  placeholder="#F9A8D4"
                  className="flex-1"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Button type="submit" disabled={updateConfig.isPending}>
          {updateConfig.isPending ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Save className="h-4 w-4 mr-2" />
          )}
          Guardar Cambios
        </Button>
      </form>
    </AdminLayout>
  );
};

export default AdminConfiguracion;
