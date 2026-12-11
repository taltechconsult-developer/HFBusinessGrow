import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useMarketplace } from '../../context/MarketplaceContext';
import {
  X,
  ShieldCheck,
  Lock,
  RefreshCw,
} from 'lucide-react';
import { OrderStatus } from '../../types/marketplace';

interface EscrowSimulatorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const EscrowSimulatorModal: React.FC<EscrowSimulatorModalProps> = ({
  isOpen,
  onClose,
}) => {
  const {
    orders,
    simulateEscrowAdvance,
    formatNaira,
  } = useMarketplace();

  const [selectedOrderId, setSelectedOrderId] = useState<string>(
    orders[0]?.id || ''
  );
  const [isSimulating, setIsSimulating] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const currentOrder = orders.find((o) => o.id === selectedOrderId) || orders[0];

  const handleNextStage = () => {
    if (!currentOrder) return;
    setIsSimulating(true);
    setTimeout(() => {
      simulateEscrowAdvance(currentOrder.id);
      setIsSimulating(false);
    }, 400);
  };

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'escrow_locked':
      case 'payment_held_in_escrow':
      case 'vendor_processing':
        return {
          label: '1. ESCROW LOCKED',
          color: 'bg-amber-100 text-amber-900 border-amber-300',
          desc: 'Payment held safely in CBN-supervised Escrow Vault.',
        };
      case 'in_transit':
      case 'dispatched_in_transit':
        return {
          label: '2. NIGERIA IN-TRANSIT',
          color: 'bg-blue-100 text-blue-900 border-blue-300',
          desc: 'Furniture dispatched across Nigeria with tracking waybill.',
        };
      case 'delivered_pending_inspection':
      case 'delivered_pending_confirmation':
        return {
          label: '3. DELIVERED & PENDING CONFIRMATION',
          color: 'bg-purple-100 text-purple-900 border-purple-300',
          desc: 'Customer is inspecting furniture quality at delivery address.',
        };
      case 'escrow_released':
      case 'completed_commission_deducted':
        return {
          label: '4. COMMISSION DEDUCTED & PAID',
          color: 'bg-emerald-100 text-emerald-900 border-emerald-300',
          desc: 'Commission automatically deducted; vendor payout released!',
        };
      case 'disputed':
      case 'refund_requested':
      case 'refunded':
        return {
          label: 'DISPUTED ESCROW',
          color: 'bg-red-100 text-red-900 border-red-300',
          desc: 'Admin mediation in progress.',
        };
      default:
        return {
          label: '1. ESCROW LOCKED',
          color: 'bg-amber-100 text-amber-900 border-amber-300',
          desc: 'Payment held safely in CBN-supervised Escrow Vault.',
        };
    }
  };

  const badge = currentOrder
    ? getStatusBadge(currentOrder.status)
    : getStatusBadge('escrow_locked');

  const isStage1 =
    currentOrder?.status === 'escrow_locked' ||
    currentOrder?.status === 'payment_held_in_escrow' ||
    currentOrder?.status === 'vendor_processing';
  const isStage2 =
    currentOrder?.status === 'in_transit' ||
    currentOrder?.status === 'dispatched_in_transit';
  const isStage3 =
    currentOrder?.status === 'delivered_pending_inspection' ||
    currentOrder?.status === 'delivered_pending_confirmation';
  const isStage4 =
    currentOrder?.status === 'escrow_released' ||
    currentOrder?.status === 'completed_commission_deducted';

  const currentDestination =
    currentOrder?.destinationState || currentOrder?.deliveryAddress?.state || 'Lagos';
  const currentVendorName =
    currentOrder?.vendorName || currentOrder?.items?.[0]?.vendorName || 'Verified Vendor';
  const currentPayout = currentOrder
    ? currentOrder.payoutAmount ?? currentOrder.vendorPayoutAmount
    : 0;
  const currentRatePercent = currentOrder
    ? currentOrder.commissionRate < 1
      ? Math.round(currentOrder.commissionRate * 100)
      : currentOrder.commissionRate
    : 6;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="escrow-sim-backdrop"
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
            aria-label="HFBG Nigerian Escrow and Settlement Guide"
            key="escrow-sim-panel"
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FDFCFB] w-full max-w-4xl rounded-t-3xl sm:rounded-3xl border border-[#EAE8E4] shadow-2xl overflow-hidden sm:my-8 max-h-[94vh] sm:max-h-[90vh] flex flex-col"
          >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 bg-white border-b border-[#EAE8E4] gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <ShieldCheck className="w-6 h-6 text-emerald-600 shrink-0" />
            <div className="min-w-0">
              <h3 className="font-serif font-bold text-base sm:text-lg text-[#2D2926] leading-snug">
                HFBG Nigerian Escrow &amp; Automated Settlement Guide
              </h3>
              <p className="text-[11px] sm:text-xs text-[#666] truncate">
                CBN-aligned payment protection and transparent commission settlement
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-11 h-11 rounded-full hover:bg-stone-100 text-stone-600 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="overflow-y-auto flex-1 p-4 sm:p-8 space-y-6 sm:space-y-8">
          {/* Order Selector */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#F0EEEB] p-4 rounded-2xl border border-[#EAE8E4]">
            <div className="min-w-0 flex-1">
              <label className="block text-xs font-bold text-[#2D2926] uppercase tracking-wider mb-1.5">
                Inspect Active Escrow Order
              </label>
              <select
                value={currentOrder?.id}
                onChange={(e) => setSelectedOrderId(e.target.value)}
                className="w-full max-w-full min-w-0 px-3.5 min-h-[44px] rounded-xl bg-white border border-[#EAE8E4] text-base sm:text-xs font-bold text-[#2D2926] focus:outline-none focus:border-[#C4A484]"
              >
                {orders.map((order) => (
                  <option key={order.id} value={order.id}>
                    Order {order.orderNumber || order.id} · {order.items[0]?.productName || 'Furniture Order'} ·{' '}
                    {formatNaira(order.totalAmount)}
                  </option>
                ))}
              </select>
            </div>

            <div className="text-left sm:text-right shrink-0">
              <span className="text-[11px] text-[#666] block mb-1">Current Escrow State:</span>
              <div
                className={`inline-block px-3 py-1 rounded-full text-[11px] font-extrabold border ${badge.color}`}
              >
                {badge.label}
              </div>
            </div>
          </div>

          {currentOrder && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              {/* Left Col: Order Breakdown & Automatic Commission Math (Span 7) */}
              <div className="md:col-span-7 space-y-6">
                <div className="bg-white rounded-3xl border border-[#EAE8E4] p-5 sm:p-6 shadow-xs space-y-4">
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2 border-b border-[#EAE8E4] pb-4">
                    <div className="min-w-0">
                      <h4 className="font-serif font-bold text-base text-[#2D2926]">
                        {currentOrder.items[0]?.productName || 'Furniture Order'}
                      </h4>
                      <p className="text-xs text-[#666] mt-0.5">
                        Vendor: <strong className="text-[#2D2926]">{currentVendorName}</strong>{' '}
                        · Destination: <strong>{currentDestination} State</strong>
                      </p>
                    </div>
                    <span className="text-lg font-black text-[#2D2926] tabular-nums shrink-0">
                      {formatNaira(currentOrder.totalAmount)}
                    </span>
                  </div>

                  {/* AUTOMATIC COMMISSION BREAKDOWN */}
                  <div className="space-y-2.5 text-xs">
                    <div className="flex justify-between text-[#666]">
                      <span>Gross Order Value:</span>
                      <span className="font-bold text-[#2D2926] tabular-nums">
                        {formatNaira(currentOrder.totalAmount)}
                      </span>
                    </div>

                    <div className="flex justify-between items-center gap-3 text-amber-800 bg-amber-50 px-3 py-2.5 rounded-xl border border-amber-200">
                      <span>
                        Automatic Platform Commission ({currentRatePercent}%):
                        <br />
                        <span className="text-[10px] text-amber-700">
                          (Deducted for Marketplace Owner revenue)
                        </span>
                      </span>
                      <span className="font-extrabold text-sm text-amber-900 tabular-nums shrink-0">
                        -{formatNaira(currentOrder.commissionAmount)}
                      </span>
                    </div>

                    <div className="flex justify-between items-center gap-3 bg-emerald-50 px-3 py-2.5 rounded-xl border border-emerald-200 text-emerald-950 font-bold">
                      <span>
                        Net Vendor Payout Balance:
                        <br />
                        <span className="text-[10px] font-normal text-emerald-800">
                          (Transferred to Vendor&apos;s Nigerian Bank Account)
                        </span>
                      </span>
                      <span className="text-base sm:text-lg font-black text-emerald-800 tabular-nums shrink-0">
                        {formatNaira(currentPayout)}
                      </span>
                    </div>
                  </div>

                  {/* Payment Security Audit */}
                  <div className="pt-3 border-t border-[#EAE8E4] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#666]">
                    <span>Payment Channel: {(currentOrder.paymentMethod || 'card').toUpperCase()}</span>
                    <span className="tabular-nums">Created: {currentOrder.createdAt}</span>
                  </div>
                </div>

                {/* What makes our Escrow Unique */}
                <div className="bg-[#2D2926] rounded-3xl p-5 sm:p-6 text-white space-y-3">
                  <h4 className="font-serif font-bold text-sm text-[#C4A484] flex items-center gap-2">
                    <Lock className="w-4 h-4 text-[#C4A484] shrink-0" />
                    <span>Why Nigerian Buyers &amp; Vendors Trust HFBG Escrow</span>
                  </h4>
                  <ul className="text-xs text-stone-300 space-y-2 list-disc list-inside">
                    <li>
                      <strong>Eliminates Online Fraud:</strong> Customers pay securely without fear
                      of &quot;What I Ordered vs. What I Got&quot;.
                    </li>
                    <li>
                      <strong>Guaranteed Vendor Revenue:</strong> Vendors dispatch with 100%
                      certainty that the buyer&apos;s money is already locked.
                    </li>
                    <li>
                      <strong>Automated Commission Engine:</strong> Platform owner earns 5%–10%
                      instantly upon delivery without manual invoice collection.
                    </li>
                  </ul>
                </div>
              </div>

              {/* Right Col: Lifecycle Stepper & Advance Action (Span 5) */}
              <div className="md:col-span-5 flex flex-col justify-between bg-white rounded-3xl border border-[#EAE8E4] p-5 sm:p-6 shadow-xs">
                <div className="space-y-5">
                  <h4 className="font-serif font-bold text-base text-[#2D2926] border-b border-[#EAE8E4] pb-3">
                    Escrow Lifecycle Progress
                  </h4>

                  <div className="space-y-3.5">
                    <div
                      className={`flex items-start gap-3 p-3 rounded-2xl border transition-all ${
                        isStage1
                          ? 'bg-amber-50 border-amber-300 shadow-xs'
                          : 'bg-white border-[#EAE8E4]'
                      }`}
                    >
                      <div className="w-8 h-8 rounded-full bg-amber-500 text-white font-bold flex items-center justify-center text-xs shrink-0 tabular-nums">
                        1
                      </div>
                      <div>
                        <p className="text-xs font-bold text-[#2D2926]">Escrow Locked</p>
                        <p className="text-[11px] text-[#666]">
                          Buyer payment confirmed in Escrow. Vendor preparing item.
                        </p>
                      </div>
                    </div>

                    <div
                      className={`flex items-start gap-3 p-3 rounded-2xl border transition-all ${
                        isStage2
                          ? 'bg-blue-50 border-blue-300 shadow-xs'
                          : 'bg-white border-[#EAE8E4]'
                      }`}
                    >
                      <div className="w-8 h-8 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-xs shrink-0 tabular-nums">
                        2
                      </div>
                      <div>
                        <p className="text-xs font-bold text-[#2D2926]">In-Transit Across Nigeria</p>
                        <p className="text-[11px] text-[#666]">
                          Logistics partner dispatched to {currentDestination} State.
                        </p>
                      </div>
                    </div>

                    <div
                      className={`flex items-start gap-3 p-3 rounded-2xl border transition-all ${
                        isStage3
                          ? 'bg-purple-50 border-purple-300 shadow-xs'
                          : 'bg-white border-[#EAE8E4]'
                      }`}
                    >
                      <div className="w-8 h-8 rounded-full bg-purple-600 text-white font-bold flex items-center justify-center text-xs shrink-0 tabular-nums">
                        3
                      </div>
                      <div>
                        <p className="text-xs font-bold text-[#2D2926]">Delivered &amp; Inspection</p>
                        <p className="text-[11px] text-[#666]">
                          Customer inspecting furniture finish and quality.
                        </p>
                      </div>
                    </div>

                    <div
                      className={`flex items-start gap-3 p-3 rounded-2xl border transition-all ${
                        isStage4
                          ? 'bg-emerald-50 border-emerald-300 shadow-xs'
                          : 'bg-white border-[#EAE8E4]'
                      }`}
                    >
                      <div className="w-8 h-8 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center text-xs shrink-0 tabular-nums">
                        4
                      </div>
                      <div>
                        <p className="text-xs font-bold text-[#2D2926]">Commission &amp; Payout</p>
                        <p className="text-[11px] text-[#666] tabular-nums">
                          Commission deducted; {formatNaira(currentPayout)} sent to vendor!
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Advance Lifecycle Action Button */}
                <div className="mt-6 pt-4 border-t border-[#EAE8E4]">
                  {isStage4 ? (
                    <div className="bg-emerald-100 text-emerald-900 rounded-2xl p-4 text-center font-bold text-xs">
                      Order Completed! Platform Commission Deducted &amp; Vendor Paid.
                    </div>
                  ) : (
                    <button
                      onClick={handleNextStage}
                      disabled={isSimulating}
                      className="w-full bg-[#2D2926] hover:bg-[#1A1A1A] text-white min-h-[48px] px-4 rounded-2xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer disabled:opacity-50"
                    >
                      <RefreshCw
                        className={`w-4 h-4 text-[#C4A484] shrink-0 ${
                          isSimulating ? 'animate-spin' : ''
                        }`}
                      />
                      <span>Advance Escrow Milestone →</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
