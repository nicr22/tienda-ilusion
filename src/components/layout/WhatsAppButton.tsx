import { MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useConfiguracion } from '@/hooks/useConfiguracion';

export const WhatsAppButton = () => {
  const { data: config } = useConfiguracion();
  const whatsappNumber = config?.whatsapp_numero?.replace(/\D/g, '') || '51913033869';

  const handleClick = () => {
    const url = `https://wa.me/${whatsappNumber}?text=Hola, me interesa conocer más sobre sus productos`;
    window.open(url, '_blank');
  };

  return (
    <Button
      onClick={handleClick}
      className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg bg-green-500 hover:bg-green-600 z-50"
      size="icon"
    >
      <MessageCircle className="h-7 w-7 text-white" />
    </Button>
  );
};
