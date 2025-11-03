import React from 'react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import TelegramIcon from './TelegramIcon'; // New import

const TELEGRAM_CHANNEL_URL = "https://t.me/livetraderanuj";

const FloatingTelegramButton: React.FC = () => {
  const handleRedirect = () => {
    window.open(TELEGRAM_CHANNEL_URL, '_blank');
  };

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          onClick={handleRedirect}
          size="icon"
          className="fixed bottom-6 right-6 z-50 h-14 w-14 rounded-full shadow-lg bg-[#0088CC] hover:bg-[#0088CC]/90 transition-transform duration-300 hover:scale-105 animate-pulse-subtle"
          aria-label="Join our Telegram Channel"
        >
          <TelegramIcon className="w-6 h-6 text-white fill-white" />
        </Button>
      </TooltipTrigger>
      <TooltipContent side="left">
        Join our Free Telegram Channel
      </TooltipContent>
    </Tooltip>
  );
};

export default FloatingTelegramButton;