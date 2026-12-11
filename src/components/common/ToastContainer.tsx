import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';

interface ToastContainerProps {
  onOpenCart: () => void;
  onOpenWishlist: () => void;
  onOpenOrders: () => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({
  onOpenCart,
  onOpenWishlist,
  onOpenOrders,
}) => {
  const { toasts, dismissToast } = useMarketplace();

  const handleAction = (
    toastId: string,
    actionType?: 'cart' | 'orders' | 'wishlist'
  ) => {
    dismissToast(toastId);
    if (actionType === 'cart') onOpenCart();
    if (actionType === 'wishlist') onOpenWishlist();
    if (actionType === 'orders') onOpenOrders();
  };

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-[70] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto bg-[#2D2926] text-white rounded-2xl border border-[#3D3D3D] shadow-2xl px-4 py-3 flex items-start gap-3"
          >
            <div className="shrink-0 mt-0.5">
              {toast.variant === 'warning' ? (
                <AlertTriangle className="w-4 h-4 text-amber-400" />
              ) : toast.variant === 'info' ? (
                <Info className="w-4 h-4 text-[#C4A484]" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-white leading-snug">
                {toast.title}
              </p>
              {toast.message && (
                <p className="text-[11px] text-stone-300 mt-0.5 truncate">
                  {toast.message}
                </p>
              )}
              {toast.actionLabel && toast.actionType && (
                <button
                  type="button"
                  onClick={() => handleAction(toast.id, toast.actionType)}
                  className="mt-1.5 text-[11px] font-bold text-[#C4A484] hover:text-amber-300 underline underline-offset-2 cursor-pointer"
                >
                  {toast.actionLabel} →
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="text-stone-400 hover:text-white p-1 shrink-0 cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
