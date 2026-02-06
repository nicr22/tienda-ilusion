-- Add payment methods configuration and email to pedidos
ALTER TABLE public.configuracion
  ADD COLUMN IF NOT EXISTS metodos_pago_habilitados TEXT[] DEFAULT ARRAY['yape','plin','transferencia','efectivo','mercadopago'];

ALTER TABLE public.pedidos
  ADD COLUMN IF NOT EXISTS email TEXT;
