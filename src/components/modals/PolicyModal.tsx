import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X, ShieldCheck, Scale, Lock, Truck, CheckCircle2 } from 'lucide-react';

interface PolicyModalProps {
  policyType: 'escrow' | 'refund' | null;
  onClose: () => void;
  onOpenEscrowGuide: () => void;
}

export const PolicyModal: React.FC<PolicyModalProps> = ({
  policyType,
  onClose,
  onOpenEscrowGuide,
}) => {
  useEffect(() => {
    if (!policyType) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [policyType, onClose]);

  const isEscrow = policyType === 'escrow';

  return (
    <AnimatePresence>
      {policyType && (
        <motion.div
          key="policy-backdrop"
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
            aria-labelledby="policy-modal-title"
            key={policyType}
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FDFCFB] w-full max-w-2xl rounded-t-3xl sm:rounded-3xl border border-[#EAE8E4] shadow-2xl overflow-hidden sm:my-8 max-h-[92vh] flex flex-col"
          >
            <div className="flex items-center justify-between px-5 sm:px-6 py-4 bg-white border-b border-[#EAE8E4] shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                {isEscrow ? (
                  <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
                ) : (
                  <Scale className="w-5 h-5 text-[#9A7A58] shrink-0" />
                )}
                <h3
                  id="policy-modal-title"
                  className="font-serif font-bold text-base sm:text-lg text-[#2D2926] truncate"
                >
                  {isEscrow
                    ? 'HFBG Nigerian Escrow Terms & Buyer Protection'
                    : 'Refund, Inspection & Dispute Resolution Policy'}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-11 h-11 rounded-full hover:bg-stone-100 text-stone-600 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                aria-label="Close policy dialog"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 p-5 sm:p-7 space-y-5 text-xs sm:text-sm text-[#4A4642] leading-relaxed">
              {isEscrow ? (
                <>
                  <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-start gap-3">
                    <Lock className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-emerald-950">
                        Zero Direct Pre-Payment Risk to Unverified Accounts
                      </p>
                      <p className="text-xs text-emerald-900 mt-1">
                        Every payment made via Paystack, Flutterwave, or NIBSS Bank Transfer on HFBG is held in an independent Escrow Vault until your furniture arrives and passes your inspection.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h4 className="font-serif font-bold text-base text-[#2D2926]">
                      1. How Funds Move
                    </h4>
                    <ul className="space-y-2 list-disc list-inside text-xs sm:text-sm">
                      <li>
                        <strong>Order Placement:</strong> Buyer funds (item price + interstate delivery + 1.5% escrow security charge) are locked in escrow immediately upon payment confirmation.
                      </li>
                      <li>
                        <strong>Workshop Dispatch:</strong> The CAC-verified vendor fabricates or prepares your piece and uploads an interstate waybill.
                      </li>
                      <li>
                        <strong>Delivery Inspection:</strong> Upon arrival at your Nigerian address, you have 48 hours to inspect wood quality, upholstery finish, and dimensions before clicking <em>Confirm Delivery</em>.
                      </li>
                      <li>
                        <strong>Automated Settlement:</strong> Once confirmed, HFBG deducts the agreed vendor commission (5%–10% depending on tier) and settles the net payout directly to the vendor&apos;s Nigerian bank account.
                      </li>
                    </ul>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-serif font-bold text-base text-[#2D2926]">
                      2. Vendor CAC Verification Standard
                    </h4>
                    <p className="text-xs sm:text-sm text-[#666]">
                      All showroom partners submit Corporate Affairs Commission (CAC) registration details (RC or BN number) and workshop address verification prior to listing inventory.
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <div className="bg-[#F0EEEB] border border-[#EAE8E4] rounded-2xl p-4 flex items-start gap-3">
                    <Truck className="w-5 h-5 text-[#9A7A58] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-[#2D2926]">
                        48-Hour Inspection Window on All Deliveries
                      </p>
                      <p className="text-xs text-[#666] mt-1">
                        If a delivered piece arrives damaged in transit, has incorrect dimensions, or differs materially from the workshop listing, do not click Confirm Delivery—open a dispute in <strong>My Orders</strong> immediately.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-serif font-bold text-base text-[#2D2926]">
                      1. Eligible Refund &amp; Replacement Grounds
                    </h4>
                    <ul className="space-y-1.5 list-disc list-inside text-xs sm:text-sm">
                      <li>Transit damage (scratches, cracked marble/quartz, broken frame joints).</li>
                      <li>Wrong finish, fabric colour, or dimensions compared to order specifications.</li>
                      <li>Failure by the workshop to dispatch within the confirmed production timeline.</li>
                    </ul>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-serif font-bold text-base text-[#2D2926]">
                      2. Mediation &amp; Payout Timeline
                    </h4>
                    <p className="text-xs sm:text-sm text-[#666]">
                      When a dispute is opened, escrow funds remain frozen while HFBG Admin mediates within 24–48 business hours. Approved refunds are returned to the buyer&apos;s original Paystack/Flutterwave card or Nigerian bank account within 2–3 working days.
                    </p>
                  </div>
                </>
              )}
            </div>

            <div className="px-5 sm:px-6 py-4 bg-white border-t border-[#EAE8E4] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shrink-0">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenEscrowGuide();
                }}
                className="px-4 min-h-[44px] rounded-xl bg-[#F0EEEB] hover:bg-[#EAE8E4] text-[#2D2926] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                <span>View Interactive Escrow Guide</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-6 min-h-[44px] rounded-xl bg-[#2D2926] hover:bg-[#1A1A1A] text-white text-xs font-bold cursor-pointer"
              >
                Close
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
