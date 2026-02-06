import { Link } from 'react-router-dom';
import { CheckCircle, ShoppingBag, Home } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

const GraciasPage = () => {
  return (
    <MainLayout>
      <div className="container py-16 flex items-center justify-center">
        <Card className="max-w-lg w-full text-center">
          <CardContent className="pt-10 pb-8 px-8 space-y-6">
            <div className="flex justify-center">
              <div className="h-20 w-20 rounded-full bg-green-100 flex items-center justify-center">
                <CheckCircle className="h-10 w-10 text-green-600" />
              </div>
            </div>

            <div className="space-y-2">
              <h1 className="text-3xl font-display font-bold">
                ¡Gracias por tu pedido!
              </h1>
              <p className="text-muted-foreground">
                Tu pedido ha sido registrado exitosamente. Nos pondremos en contacto contigo por WhatsApp para confirmar los detalles.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
              <Link to="/mis-pedidos">
                <Button variant="outline" className="w-full sm:w-auto">
                  <ShoppingBag className="h-4 w-4 mr-2" />
                  Ver mis pedidos
                </Button>
              </Link>
              <Link to="/">
                <Button className="w-full sm:w-auto">
                  <Home className="h-4 w-4 mr-2" />
                  Volver al inicio
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
};

export default GraciasPage;
