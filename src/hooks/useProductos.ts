import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface Producto {
  id: string;
  nombre: string;
  descripcion: string | null;
  precio: number;
  categoria_id: string | null;
  imagen_url: string | null;
  imagenes: string[] | null;
  destacado: boolean | null;
  activo: boolean | null;
  stock: number | null;
  created_at: string;
  updated_at: string;
  categorias?: {
    id: string;
    nombre: string;
  } | null;
}

export interface ProductoInput {
  nombre: string;
  descripcion?: string;
  precio: number;
  categoria_id?: string | null;
  imagen_url?: string | null;
  imagenes?: string[];
  destacado?: boolean;
  activo?: boolean;
  stock?: number;
}

export const useProductos = (options?: {
  categoriaId?: string;
  destacados?: boolean;
  search?: string;
}) => {
  return useQuery({
    queryKey: ['productos', options],
    queryFn: async () => {
      let query = supabase
        .from('productos')
        .select('*, categorias(id, nombre)')
        .eq('activo', true)
        .order('created_at', { ascending: false });

      if (options?.categoriaId) {
        query = query.eq('categoria_id', options.categoriaId);
      }

      if (options?.destacados) {
        query = query.eq('destacado', true);
      }

      if (options?.search) {
        query = query.ilike('nombre', `%${options.search}%`);
      }

      const { data, error } = await query;

      if (error) throw error;
      return data as Producto[];
    },
  });
};

export const useProducto = (id: string) => {
  return useQuery({
    queryKey: ['producto', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('productos')
        .select('*, categorias(id, nombre)')
        .eq('id', id)
        .single();

      if (error) throw error;
      return data as Producto;
    },
    enabled: !!id,
  });
};

export const useAllProductos = () => {
  return useQuery({
    queryKey: ['productos', 'all'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('productos')
        .select('*, categorias(id, nombre)')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as Producto[];
    },
  });
};

export const useCreateProducto = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (producto: ProductoInput) => {
      const { data, error } = await supabase
        .from('productos')
        .insert(producto)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['productos'] });
    },
  });
};

export const useUpdateProducto = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...updates }: ProductoInput & { id: string }) => {
      const { data, error } = await supabase
        .from('productos')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['productos'] });
    },
  });
};

export const useDeleteProducto = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('productos')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['productos'] });
    },
  });
};
