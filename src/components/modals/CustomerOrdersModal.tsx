import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  X,
  PackageCheck,
  ShieldCheck,
  Truck,
  CheckCircle2,
  AlertTriangle,
  MapPin,
} from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { SafeImage } from '../common/SafeImage';
import { OrderStatus } from '../../types/marketplace';

interface CustomerOrdersModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CustomerOrdersModal: React.FC<CustomerOrdersModalProps> = ({
  isOpen,
  onClose,
}) => {
  const {
    orders,
    formatNaira,
    confirmDeliveryAndReleaseEscrow,
    requestOrderRefund,
  } = useMarketplace();

  const [disputeOrderId, setDisputeOrderId] = useState<string | null>(null);
  const [disputeReason, setDisputeReason] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const getStageInfo = (status: OrderStatus) => {
    switch (status) {
      case 'escrow_released':
      case 'completed_commission_deducted':
        return {
          label: 'Delivered & Escrow Released',
          step: 4,
          badgeClass: 'bg-emerald-100 text-emerald-800',
        };
      case 'delivered_pending_inspection':
      case 'delivered_pending_confirmation':
        return {
          label: 'Arrived — Pending Buyer Confirmation',
          step: 3,
          badgeClass: 'bg-purple-100 text-purple-800',
        };
      case 'in_transit':
      case 'dispatched_in_transit':
        return {
          label: 'Dispatched · In Transit',
          step: 2,
          badgeClass: 'bg-blue-100 text-blue-800',
        };
      case 'disputed':
      case 'refund_requested':
      case 'refunded':
        return {
          label: status === 'refunded' ? 'Refunded to Buyer' : 'Dispute / Refund Under Review',
          step: 0,
          badgeClass: 'bg-red-100 text-red-800',
        };
      default:
        return {
          label: 'Secured in Escrow · Preparing Dispatch',
          step: 1,
          badgeClass: 'bg-amber-100 text-amber-800',
        };
    }
  };

  const handleSubmitDispute = (orderId: string) => {
    if (!disputeReason.trim()) return;
    requestOrderRefund(orderId, disputeReason.trim());
    setDisputeOrderId(null);
    setDisputeReason('');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="orders-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4 overflow-y-auto"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="orders-modal-title"
            key="orders-modal-panel"
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FDFCFB] w-full max-w-4xl rounded-t-3xl sm:rounded-3xl border border-[#EAE8E4] shadow-2xl overflow-hidden sm:my-8 max-h-[94vh] sm:max-h-[90vh] flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 bg-white border-b border-[#EAE8E4] shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <PackageCheck className="w-5 h-5 text-emerald-600 shrink-0" />
                <div className="min-w-0">
                  <h3
                    id="orders-modal-title"
                    className="font-serif font-bold text-base sm:text-lg text-[#2D2926] truncate"
                  >
                    My Orders &amp; Escrow Tracking ({orders.length})
                  </h3>
                  <p className="text-[11px] text-[#666] truncate">
                    Track interstate delivery progress and release escrow funds after inspection
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-11 h-11 rounded-full hover:bg-stone-100 text-stone-600 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                aria-label="Close orders modal"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Body */}
            <div className="overflow-y-auto flex-1 p-4 sm:p-6 space-y-4">
              {orders.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-3xl border border-[#EAE8E4] p-6">
                  <PackageCheck className="w-10 h-10 text-[#9A7A58] mx-auto mb-3" />
                  <p className="font-serif font-bold text-lg text-[#2D2926]">
                    No Orders Placed Yet
                  </p>
                  <p className="text-xs text-[#666] mt-1">
                    Your escrow-protected furniture orders will appear here after checkout.
                  </p>
                </div>
              ) : (
                orders.map((order) => {
                  const stage = getStageInfo(order.status);
                  const destState =
                    order.destinationState || order.deliveryAddress?.state || 'Lagos';
                  const firstItem = order.items[0];
                  const canConfirmDelivery =
                    order.status !== 'completed_commission_deducted' &&
                    order.status !== 'escrow_released' &&
                    order.status !== 'refund_requested' &&
                    order.status !== 'refunded' &&
                    order.status !== 'disputed';

                  return (
                    <div
                      key={order.id}
                      className="bg-white rounded-3xl border border-[#EAE8E4] p-4 sm:p-6 space-y-4 shadow-xs"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="flex items-start gap-3.5 min-w-0">
                          {firstItem?.productImage && (
                            <SafeImage
                              src={firstItem.productImage}
                              alt={firstItem.productName}
                              className="w-16 h-16 rounded-2xl object-cover bg-stone-100 border border-[#EAE8E4] shrink-0"
                            />
                          )}
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xs font-bold text-[#2D2926] tabular-nums">
                                {order.orderNumber || order.id}
                              </span>
                              <span
                                className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase ${stage.badgeClass}`}
                              >
                                {stage.label}
                              </span>
                            </div>
                            <h4 className="font-serif font-bold text-base text-[#2D2926] mt-1 truncate">
                              {firstItem?.productName || 'Furniture Order'}
                              {order.items.length > 1
                                ? ` + ${order.items.length - 1} more item(s)`
                                : ''}
                            </h4>
                            <p className="text-xs text-[#666] flex flex-wrap items-center gap-1.5 mt-0.5">
                              <MapPin className="w-3.5 h-3.5 text-[#9A7A58] shrink-0" />
                              <span>
                                {order.deliveryAddress?.street}, {destState} State
                              </span>
                              <span>·</span>
                              <span className="tabular-nums">
                                Est. Arrival: {order.estimatedDeliveryDate}
                              </span>
                            </p>
                          </div>
                        </div>

                        <div className="text-left sm:text-right shrink-0">
                          <p className="text-lg font-black text-[#2D2926] tabular-nums">
                            {formatNaira(order.totalAmount)}
                          </p>
                          <p className="text-[11px] text-[#666] flex items-center sm:justify-end gap-1">
                            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                            <span>
                              {order.escrowStatus === 'released_to_vendor'
                                ? 'Escrow Released'
                                : order.escrowStatus === 'refunded_to_customer'
                                ? 'Refunded'
                                : 'Protected in Escrow'}
                            </span>
                          </p>
                        </div>
                      </div>

                      {/* 4-Step Compact Progress Bar */}
                      {stage.step > 0 && (
                        <div className="grid grid-cols-4 gap-2 pt-2">
                          {[
                            { num: 1, title: 'Escrow Locked' },
                            { num: 2, title: 'In Transit' },
                            { num: 3, title: 'Delivered' },
                            { num: 4, title: 'Confirmed' },
                          ].map((s) => {
                            const done = stage.step >= s.num;
                            return (
                              <div key={s.num} className="space-y-1">
                                <div
                                  className={`h-1.5 rounded-full transition-colors ${
                                    done ? 'bg-emerald-600' : 'bg-[#EAE8E4]'
                                  }`}
                                />
                                <p
                                  className={`text-[10px] font-semibold truncate ${
                                    done ? 'text-[#2D2926]' : 'text-[#888]'
                                  }`}
                                >
                                  {s.title}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Action Buttons */}
                      {canConfirmDelivery && (
                        <div className="pt-3 border-t border-[#EAE8E4] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
                          <p className="text-[11px] text-[#666] flex items-center gap-1.5">
                            <Truck className="w-3.5 h-3.5 text-[#9A7A58] shrink-0" />
                            <span>
                              Inspect furniture upon arrival before releasing funds to{' '}
                              <strong className="text-[#2D2926]">
                                {order.vendorName || firstItem?.vendorName || 'Vendor'}
                              </strong>
                            </span>
                          </p>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                setDisputeOrderId(
                                  disputeOrderId === order.id ? null : order.id
                                )
                              }
                              className="px-3.5 min-h-[40px] rounded-xl bg-[#F0EEEB] hover:bg-[#EAE8E4] text-stone-700 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                            >
                              <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                              <span>Report Issue</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => confirmDeliveryAndReleaseEscrow(order.id)}
                              className="px-4 min-h-[40px] rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm cursor-pointer"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Confirm Delivery &amp; Release Escrow</span>
                            </button>
                          </div>
                        </div>
                      )}

                      {disputeOrderId === order.id && (
                        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 space-y-2.5">
                          <label className="block text-xs font-bold text-amber-950">
                            Describe the issue (e.g. damaged finish, wrong colour, delayed dispatch):
                          </label>
                          <div className="flex flex-col sm:flex-row gap-2">
                            <input
                              type="text"
                              value={disputeReason}
                              onChange={(e) => setDisputeReason(e.target.value)}
                              placeholder="Enter reason for escrow hold / refund review..."
                              className="flex-1 px-3.5 min-h-[40px] rounded-xl bg-white border border-amber-300 text-xs text-[#2D2926]"
                            />
                            <button
                              type="button"
                              onClick={() => handleSubmitDispute(order.id)}
                              className="px-4 min-h-[40px] rounded-xl bg-[#2D2926] text-white text-xs font-bold cursor-pointer shrink-0"
                            >
                              Submit Escrow Dispute
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
