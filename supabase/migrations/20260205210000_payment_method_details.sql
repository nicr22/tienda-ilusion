-- Add payment method details configuration
ALTER TABLE public.configuracion
  ADD COLUMN IF NOT EXISTS yape_numero TEXT,
  ADD COLUMN IF NOT EXISTS plin_numero TEXT,
  ADD COLUMN IF NOT EXISTS banco_nombre TEXT,
  ADD COLUMN IF NOT EXISTS banco_cuenta TEXT,
  ADD COLUMN IF NOT EXISTS banco_cci TEXT,
  ADD COLUMN IF NOT EXISTS banco_titular TEXT,
  ADD COLUMN IF NOT EXISTS mercadopago_link TEXT;
