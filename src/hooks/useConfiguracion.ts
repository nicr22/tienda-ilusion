import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

interface Configuracion {
  id: string;
  whatsapp_numero: string | null;
  nombre_tienda: string | null;
  logo_url: string | null;
  banner_url: string | null;
  color_primario: string | null;
  metodos_pago_habilitados: string[] | null;
  yape_numero: string | null;
  plin_numero: string | null;
  banco_nombre: string | null;
  banco_cuenta: string | null;
  banco_cci: string | null;
  banco_titular: string | null;
  mercadopago_link: string | null;
  created_at: string;
  updated_at: string;
}

export const useConfiguracion = () => {
  return useQuery({
    queryKey: ['configuracion'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('configuracion')
        .select('*')
        .limit(1)
        .maybeSingle();

      if (error) throw error;
      return data as Configuracion | null;
    },
  });
};

export const useUpdateConfiguracion = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (updates: Partial<Configuracion>) => {
      const { data: existing } = await supabase
        .from('configuracion')
        .select('id')
        .limit(1)
        .maybeSingle();

      if (existing) {
        const { data, error } = await supabase
          .from('configuracion')
          .update(updates)
          .eq('id', existing.id)
          .select()
          .single();

        if (error) throw error;
        return data;
      } else {
        const { data, error } = await supabase
          .from('configuracion')
          .insert(updates)
          .select()
          .single();

        if (error) throw error;
        return data;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['configuracion'] });
    },
  });
};
