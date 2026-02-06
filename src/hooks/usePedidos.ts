import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuthStore } from '@/stores/useAuthStore';

export type EstadoPedido = 'pendiente' | 'procesando' | 'enviado' | 'entregado' | 'cancelado';
export type MetodoPago = 'mercadopago' | 'yape' | 'plin' | 'transferencia' | 'efectivo';

export interface ProductoPedido {
  id: string;
  nombre: string;
  precio: number;
  cantidad: number;
  imagen_url?: string | null;
}

export interface Pedido {
  id: string;
  user_id: string | null;
  cliente_nombre: string;
  email: string | null;
  telefono: string;
  direccion: string;
  ciudad: string;
  notas: string | null;
  metodo_pago: MetodoPago;
  total: number;
  estado: EstadoPedido;
  productos: ProductoPedido[];
  created_at: string;
}

export interface PedidoInput {
  cliente_nombre: string;
  email?: string;
  telefono: string;
  direccion: string;
  ciudad: string;
  notas?: string;
  metodo_pago: MetodoPago;
  total: number;
  productos: ProductoPedido[];
  user_id?: string | null;
}

const parsePedido = (data: any): Pedido => ({
  ...data,
  productos: Array.isArray(data.productos) ? data.productos : [],
});

export const usePedidos = () => {
  const { isAdmin } = useAuthStore();

  return useQuery({
    queryKey: ['pedidos', isAdmin],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('pedidos')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return (data || []).map(parsePedido);
    },
  });
};

export const useMisPedidos = () => {
  const { user } = useAuthStore();

  return useQuery({
    queryKey: ['mis-pedidos', user?.id],
    queryFn: async () => {
      if (!user) return [];

      const { data, error } = await supabase
        .from('pedidos')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return (data || []).map(parsePedido);
    },
    enabled: !!user,
  });
};

export const useCreatePedido = () => {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  return useMutation({
    mutationFn: async (pedido: PedidoInput) => {
      const { data, error } = await supabase
        .from('pedidos')
        .insert({
          cliente_nombre: pedido.cliente_nombre,
          email: pedido.email || null,
          telefono: pedido.telefono,
          direccion: pedido.direccion,
          ciudad: pedido.ciudad,
          notas: pedido.notas || null,
          metodo_pago: pedido.metodo_pago,
          total: pedido.total,
          user_id: pedido.user_id !== undefined ? pedido.user_id : (user?.id || null),
          productos: JSON.parse(JSON.stringify(pedido.productos)),
        })
        .select()
        .single();

      if (error) throw error;

      // Update stock for each product
      for (const item of pedido.productos) {
        try {
          await supabase.rpc('decrement_stock', {
            product_id: item.id,
            quantity: item.cantidad,
          });
        } catch (e) {
          console.error('Error updating stock:', e);
        }
      }

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pedidos'] });
      queryClient.invalidateQueries({ queryKey: ['mis-pedidos'] });
      queryClient.invalidateQueries({ queryKey: ['productos'] });
    },
  });
};

export const useUpdatePedidoEstado = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, estado }: { id: string; estado: EstadoPedido }) => {
      const { data, error } = await supabase
        .from('pedidos')
        .update({ estado })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pedidos'] });
      queryClient.invalidateQueries({ queryKey: ['mis-pedidos'] });
    },
  });
};
