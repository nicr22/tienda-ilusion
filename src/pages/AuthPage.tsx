import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, Mail, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
// Tabs hidden - registration disabled for now
// import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/hooks/useAuth';
import { useConfiguracion } from '@/hooks/useConfiguracion';
import { toast } from 'sonner';

const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
});

// Registration schema - hidden for now
// const registerSchema = z.object({
//   email: z.string().email('Email inválido'),
//   password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
//   confirmPassword: z.string(),
// }).refine((data) => data.password === data.confirmPassword, {
//   message: 'Las contraseñas no coinciden',
//   path: ['confirmPassword'],
// });

type LoginValues = z.infer<typeof loginSchema>;
// type RegisterValues = z.infer<typeof registerSchema>;

const AuthPage = () => {
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { signIn, user } = useAuth();
  const { data: config } = useConfiguracion();

  const loginForm = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  // Registration form - hidden for now
  // const registerForm = useForm<RegisterValues>({
  //   resolver: zodResolver(registerSchema),
  //   defaultValues: { email: '', password: '', confirmPassword: '' },
  // });

  // Redirect if already logged in
  if (user) {
    navigate('/');
    return null;
  }

  const onLogin = async (values: LoginValues) => {
    setIsLoading(true);
    try {
      const { error } = await signIn(values.email, values.password);
      if (error) {
        if (error.message.includes('Invalid login credentials')) {
          toast.error('Email o contraseña incorrectos');
        } else if (error.message.includes('Email not confirmed')) {
          toast.error('Por favor confirma tu email antes de iniciar sesión');
        } else {
          toast.error(error.message);
        }
      } else {
        toast.success('¡Bienvenido!');
        navigate('/');
      }
    } catch (e) {
      toast.error('Error al iniciar sesión');
    } finally {
      setIsLoading(false);
    }
  };

  // Registration handler - hidden for now
  // const onRegister = async (values: RegisterValues) => {
  //   setIsLoading(true);
  //   try {
  //     const { error } = await signUp(values.email, values.password);
  //     if (error) {
  //       if (error.message.includes('already registered')) {
  //         toast.error('Este email ya está registrado');
  //       } else {
  //         toast.error(error.message);
  //       }
  //     } else {
  //       toast.success('¡Cuenta creada! Por favor revisa tu email para confirmar tu cuenta.');
  //     }
  //   } catch (e) {
  //     toast.error('Error al crear cuenta');
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-rose-light via-secondary to-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <Link to="/" className="inline-block mb-4">
            <span className="font-display text-2xl font-bold text-primary">
              {config?.nombre_tienda || 'Mi Tienda'}
            </span>
          </Link>
          <CardTitle className="text-2xl">Bienvenido</CardTitle>
          <CardDescription>
            Inicia sesión para continuar
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Registration temporarily disabled - set SHOW_REGISTRATION to true to enable */}
          <div className="w-full">
              <Form {...loginForm}>
                <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-4">
                  <FormField
                    control={loginForm.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                            <Input
                              type="email"
                              placeholder="tu@email.com"
                              className="pl-10"
                              {...field}
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={loginForm.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Contraseña</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                            <Input
                              type="password"
                              placeholder="••••••••"
                              className="pl-10"
                              {...field}
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Iniciar Sesión
                  </Button>
                </form>
              </Form>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AuthPage;
