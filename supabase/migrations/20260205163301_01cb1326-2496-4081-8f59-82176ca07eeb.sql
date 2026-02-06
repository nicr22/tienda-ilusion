-- Create function to decrement stock
CREATE OR REPLACE FUNCTION public.decrement_stock(product_id UUID, quantity INTEGER)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.productos
  SET stock = GREATEST(0, stock - quantity)
  WHERE id = product_id;
END;
$$;