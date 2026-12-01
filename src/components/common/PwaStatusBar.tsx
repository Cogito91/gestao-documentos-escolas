import React, { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';

export const PwaStatusBar: React.FC = () => {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline) {
    return null;
  }

  return (
    <div className="fixed bottom-16 right-3 z-[9990] flex flex-col gap-2 max-w-xs">
      <div className="px-3.5 py-2.5 rounded-2xl bg-amber-900 text-amber-50 shadow-xl border border-amber-700 flex items-center gap-2.5 text-xs font-semibold">
        <WifiOff className="w-4 h-4 text-amber-300 shrink-0" />
        <span>Modo Offline ativo — seus rascunhos e registros locais estão protegidos.</span>
      </div>
    </div>
  );
};
