import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { SafeImage } from '../common/SafeImage';
import {
  X,
  Trash2,
  ShieldCheck,
  Truck,
  CreditCard,
  Building2,
  Lock,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { NigerianState } from '../../types/marketplace';
import { NIGERIAN_STATES } from '../../data/mockData';

interface CartCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenEscrowSimulator: () => void;
}

export const CartCheckoutModal: React.FC<CartCheckoutModalProps> = ({
  isOpen,
  onClose,
  onOpenEscrowSimulator,
}) => {
  const {
    cart,
    removeFromCart,
    updateCartQuantity,
    cartTotal,
    formatNaira,
    createOrderFromCart,
    calculateDeliveryFee,
  } = useMarketplace();

  const [step, setStep] = useState<'cart' | 'shipping' | 'payment' | 'success'>('cart');
  const [selectedState, setSelectedState] = useState<NigerianState>('Lagos');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [fullName, setFullName] = useState('');
  const [shippingError, setShippingError] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'paystack' | 'flutterwave' | 'bank_transfer'>(
    'paystack'
  );
  const [lastPlacedOrderId, setLastPlacedOrderId] = useState<string>('');
  const [lastOrderTotal, setLastOrderTotal] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (isOpen && step === 'success' && cart.length > 0) {
      setStep('cart');
    }
  }, [isOpen, cart.length, step]);

  const handleClose = () => {
    setShippingError('');
    if (step === 'success') {
      setStep('cart');
    }
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, step]);

  const deliveryFee = calculateDeliveryFee(selectedState);
  const subtotal = cartTotal;
  const escrowFee = Math.round(subtotal * 0.015);
  const totalAmount = subtotal + deliveryFee + escrowFee;

  const handlePlaceOrder = async () => {
    if (cart.length === 0) return;
    setIsProcessing(true);
    const snapshotTotal = totalAmount;
    setTimeout(() => {
      const order = createOrderFromCart(
        {
          street: address,
          city: selectedState,
          state: selectedState,
        },
        paymentMethod,
        undefined,
        { name: fullName, phone }
      );
      if (order) {
        setLastPlacedOrderId(order.orderNumber || order.id);
        setLastOrderTotal(snapshotTotal);
        setStep('success');
      }
      setIsProcessing(false);
    }, 1000);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="cart-checkout-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={handleClose}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4 overflow-y-auto"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="HFBG Escrow Cart and Checkout"
            key="cart-checkout-panel"
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FDFCFB] w-full max-w-3xl rounded-t-3xl sm:rounded-3xl border border-[#EAE8E4] shadow-2xl overflow-hidden sm:my-8 max-h-[94vh] sm:max-h-[90vh] flex flex-col"
          >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 bg-white border-b border-[#EAE8E4] shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
            <h3 className="font-serif font-bold text-base sm:text-lg text-[#2D2926] truncate">
              {step === 'cart' && 'HFBG Nigerian Escrow Cart'}
              {step === 'shipping' && 'Delivery Address & Nigerian State'}
              {step === 'payment' && 'Secure Escrow Payment'}
              {step === 'success' && 'Order Placed into CBN Escrow'}
            </h3>
          </div>
          <button
            onClick={handleClose}
            className="w-11 h-11 rounded-full hover:bg-stone-100 text-stone-600 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="overflow-y-auto flex-1 p-4 sm:p-8">
          {/* STEP 1: CART ITEMS VIEW */}
          {step === 'cart' && (
            <div>
              {cart.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-sm font-bold text-[#666]">
                    Your HFBG Escrow Cart is currently empty.
                  </p>
                  <button
                    onClick={handleClose}
                    className="mt-4 px-6 min-h-[44px] rounded-xl bg-[#2D2926] text-white text-xs font-bold shadow-md hover:bg-[#1A1A1A] cursor-pointer"
                  >
                    Browse Nigerian Furniture Showrooms
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="divide-y divide-[#EAE8E4]">
                    {cart.map((item) => {
                      const itemName = item.productName || item.product?.name || 'Furniture Item';
                      const itemImage = item.productImage || item.product?.images?.[0] || '';
                      const itemVendor = item.vendorName || item.product?.vendorName || 'Verified Vendor';
                      const itemColor = item.selectedColor || item.selectedColour || 'Default';
                      const itemPrice = item.price || item.product?.discountPrice || item.product?.price || 0;

                      return (
                        <div
                          key={`${item.productId}-${itemColor}`}
                          className="py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                        >
                          <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                            <SafeImage
                              src={itemImage}
                              alt={itemName}
                              className="w-16 h-16 rounded-2xl object-cover bg-stone-100 border border-[#EAE8E4] shrink-0"
                            />
                            <div className="min-w-0">
                              <h4 className="font-serif font-bold text-sm text-[#2D2926] truncate">
                                {itemName}
                              </h4>
                              <p className="text-xs text-[#666] mt-0.5">
                                Workshop: {itemVendor} · Finish:{' '}
                                <span className="text-[#2D2926] font-medium">{itemColor}</span>
                              </p>
                              <p className="text-xs font-black text-[#9A7A58] mt-1 tabular-nums">
                                {formatNaira(itemPrice)}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between w-full sm:w-auto gap-3">
                            <div className="flex items-center border border-[#EAE8E4] rounded-xl bg-white px-1 min-h-[44px]">
                              <button
                                onClick={() =>
                                  updateCartQuantity(item.productId, itemColor, item.quantity - 1)
                                }
                                className="text-stone-600 font-bold w-9 h-9 flex items-center justify-center cursor-pointer"
                                aria-label="Decrease quantity"
                              >
                                -
                              </button>
                              <span className="px-2.5 text-xs font-bold text-[#2D2926] tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() =>
                                  updateCartQuantity(item.productId, itemColor, item.quantity + 1)
                                }
                                className="text-stone-600 font-bold w-9 h-9 flex items-center justify-center cursor-pointer"
                                aria-label="Increase quantity"
                              >
                                +
                              </button>
                            </div>
                            <button
                              onClick={() => removeFromCart(item.productId, itemColor)}
                              className="w-11 h-11 rounded-xl text-stone-500 hover:text-red-600 hover:bg-red-50 flex items-center justify-center transition-colors cursor-pointer"
                              title="Remove item"
                              aria-label="Remove item"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Summary Footer */}
                  <div className="bg-[#F0EEEB] rounded-2xl p-4 sm:p-5 border border-[#EAE8E4]">
                    <div className="flex justify-between items-center text-sm">
                      <span className="font-bold text-[#666]">Cart Subtotal:</span>
                      <span className="font-black text-xl text-[#2D2926] tabular-nums">
                        {formatNaira(cartTotal)}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#666] mt-1">
                      Delivery fee &amp; Escrow security charge calculated at next step.
                    </p>
                    <button
                      onClick={() => setStep('shipping')}
                      className="w-full mt-4 bg-[#2D2926] hover:bg-[#1A1A1A] text-white min-h-[48px] rounded-2xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer"
                    >
                      <span>Proceed to Shipping &amp; State Selection</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 2: SHIPPING ADDRESS & NIGERIAN STATE SELECTION */}
          {step === 'shipping' && (
            <div className="space-y-5">
              {shippingError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-bold">
                  {shippingError}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#2D2926] mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => {
                      setShippingError('');
                      setFullName(e.target.value);
                    }}
                    placeholder="Enter recipient full name"
                    className="w-full px-4 min-h-[44px] rounded-xl bg-white border border-[#EAE8E4] text-base sm:text-xs font-bold text-[#2D2926] focus:outline-none focus:border-[#C4A484]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#2D2926] mb-1">
                    Nigerian Phone Number (WhatsApp Enabled) *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => {
                      setShippingError('');
                      setPhone(e.target.value);
                    }}
                    placeholder="e.g. 0803 123 4567"
                    className="w-full px-4 min-h-[44px] rounded-xl bg-white border border-[#EAE8E4] text-base sm:text-xs font-bold text-[#2D2926] focus:outline-none focus:border-[#C4A484]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#2D2926] mb-1">
                  Destination Nigerian State
                </label>
                <select
                  value={selectedState}
                  onChange={(e) => setSelectedState(e.target.value as NigerianState)}
                  className="w-full px-4 min-h-[44px] rounded-xl bg-white border border-[#EAE8E4] text-base sm:text-xs font-bold text-[#2D2926] focus:outline-none focus:border-[#C4A484]"
                >
                  {NIGERIAN_STATES.map((state) => (
                    <option key={state} value={state}>
                      {state} State (Delivery: {formatNaira(calculateDeliveryFee(state))})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#2D2926] mb-1">
                  Detailed Street / Landmark Address *
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => {
                    setShippingError('');
                    setAddress(e.target.value);
                  }}
                  placeholder="e.g. 14 Admiralty Way, Lekki Phase 1, Lagos"
                  className="w-full px-4 min-h-[44px] rounded-xl bg-white border border-[#EAE8E4] text-base sm:text-xs font-bold text-[#2D2926] focus:outline-none focus:border-[#C4A484]"
                />
              </div>

              <div className="bg-emerald-50 rounded-2xl p-4 border border-emerald-200 text-xs text-emerald-900">
                <p className="font-bold flex items-center gap-1.5">
                  <Truck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Nationwide Logistics Guarantee</span>
                </p>
                <p className="mt-1 text-emerald-800">
                  All shipments to {selectedState} are tracked by our insured Nigerian logistics
                  partners. Your payment remains locked in HFBG Escrow until you inspect your items.
                </p>
              </div>

              <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                <button
                  onClick={() => setStep('cart')}
                  className="px-6 min-h-[44px] rounded-2xl bg-[#F0EEEB] text-[#2D2926] font-bold text-xs cursor-pointer"
                >
                  Back to Cart
                </button>
                <button
                  onClick={() => {
                    if (
                      fullName.trim().length < 2 ||
                      phone.replace(/\D/g, '').length < 10 ||
                      address.trim().length < 6
                    ) {
                      setShippingError(
                        'Please enter your full name, a valid 11-digit Nigerian phone number, and delivery street address.'
                      );
                      return;
                    }
                    setShippingError('');
                    setStep('payment');
                  }}
                  className="flex-1 bg-[#2D2926] hover:bg-[#1A1A1A] text-white min-h-[48px] px-5 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer"
                >
                  <span>Continue to Secure Payment</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: SECURE ESCROW PAYMENT */}
          {step === 'payment' && (
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-[#2D2926] mb-2">
                  Select Nigerian Payment Channel
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button
                    onClick={() => setPaymentMethod('paystack')}
                    className={`p-4 min-h-[76px] rounded-2xl border-2 text-left transition-all cursor-pointer ${
                      paymentMethod === 'paystack'
                        ? 'border-[#C4A484] bg-white shadow-md'
                        : 'border-[#EAE8E4] bg-[#F0EEEB] opacity-80'
                    }`}
                  >
                    <CreditCard className="w-5 h-5 text-[#9A7A58] mb-2" />
                    <p className="text-xs font-bold text-[#2D2926]">Paystack Escrow</p>
                    <p className="text-[11px] text-[#666]">Cards / USSD / NQR</p>
                  </button>

                  <button
                    onClick={() => setPaymentMethod('flutterwave')}
                    className={`p-4 min-h-[76px] rounded-2xl border-2 text-left transition-all cursor-pointer ${
                      paymentMethod === 'flutterwave'
                        ? 'border-[#C4A484] bg-white shadow-md'
                        : 'border-[#EAE8E4] bg-[#F0EEEB] opacity-80'
                    }`}
                  >
                    <CreditCard className="w-5 h-5 text-amber-600 mb-2" />
                    <p className="text-xs font-bold text-[#2D2926]">Flutterwave</p>
                    <p className="text-[11px] text-[#666]">Mastercard / Visa / Verve</p>
                  </button>

                  <button
                    onClick={() => setPaymentMethod('bank_transfer')}
                    className={`p-4 min-h-[76px] rounded-2xl border-2 text-left transition-all cursor-pointer ${
                      paymentMethod === 'bank_transfer'
                        ? 'border-[#C4A484] bg-white shadow-md'
                        : 'border-[#EAE8E4] bg-[#F0EEEB] opacity-80'
                    }`}
                  >
                    <Building2 className="w-5 h-5 text-emerald-600 mb-2" />
                    <p className="text-xs font-bold text-[#2D2926]">CBN Escrow Bank</p>
                    <p className="text-[11px] text-[#666]">Direct NIBSS Transfer</p>
                  </button>
                </div>
              </div>

              <div className="bg-[#F0EEEB] rounded-2xl p-4 sm:p-5 border border-[#EAE8E4] space-y-2 text-xs">
                <div className="flex justify-between text-[#666]">
                  <span>Furniture Subtotal ({cart.length} items):</span>
                  <span className="font-bold text-[#2D2926] tabular-nums">{formatNaira(subtotal)}</span>
                </div>
                <div className="flex justify-between text-[#666]">
                  <span>{selectedState} State Delivery Fee:</span>
                  <span className="font-bold text-[#2D2926] tabular-nums">{formatNaira(deliveryFee)}</span>
                </div>
                <div className="flex justify-between text-[#666]">
                  <span>1.5% Escrow Protection Charge:</span>
                  <span className="font-bold text-[#2D2926] tabular-nums">{formatNaira(escrowFee)}</span>
                </div>
                <div className="border-t border-[#EAE8E4] pt-3 flex justify-between items-baseline">
                  <span className="font-bold text-[#2D2926] text-sm">Total Payable Now:</span>
                  <span className="font-black text-[#2D2926] text-xl sm:text-2xl tabular-nums">
                    {formatNaira(totalAmount)}
                  </span>
                </div>
              </div>

              <div className="bg-amber-50 rounded-2xl p-4 border border-amber-200 text-xs text-amber-900 flex items-start gap-3">
                <Lock className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">How Your Escrow Payment Works:</p>
                  <p className="mt-0.5 text-amber-800">
                    Your {formatNaira(totalAmount)} is held in an independent Escrow Vault. When the
                    vendor delivers and you click <strong>&quot;Confirm Delivery&quot;</strong>, HFBG automatically
                    deducts its platform commission (5%–10%) and releases the balance to the
                    vendor&apos;s verified Nigerian bank account.
                  </p>
                </div>
              </div>

              <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                <button
                  onClick={() => setStep('shipping')}
                  className="px-6 min-h-[44px] rounded-2xl bg-[#F0EEEB] text-[#2D2926] font-bold text-xs cursor-pointer"
                >
                  Back
                </button>
                <button
                  onClick={handlePlaceOrder}
                  disabled={isProcessing}
                  className="flex-1 bg-[#2D2926] hover:bg-[#1A1A1A] text-white min-h-[48px] px-5 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 shadow-xl transition-all cursor-pointer disabled:opacity-50"
                >
                  {isProcessing ? (
                    <span>Securing Nigerian Escrow...</span>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span className="tabular-nums">
                        Pay {formatNaira(totalAmount)} into Escrow
                      </span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: ORDER SUCCESS */}
          {step === 'success' && (
            <div className="text-center py-6 sm:py-8 space-y-6">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-md">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <div>
                <span className="text-[10px] bg-emerald-100 text-emerald-800 font-extrabold px-3 py-1 rounded-full uppercase tracking-widest">
                  ESCROW PROTECTED
                </span>
                <h3 className="text-2xl sm:text-3xl font-serif font-bold text-[#2D2926] mt-2">
                  Order Successfully Placed!
                </h3>
                <p className="text-xs text-[#666] max-w-md mx-auto mt-2">
                  Order ID:{' '}
                  <strong className="text-[#2D2926]">{lastPlacedOrderId || 'HFBG-NG-2026'}</strong>
                  <br />
                  Your payment of{' '}
                  <strong className="text-[#2D2926] tabular-nums">
                    {formatNaira(lastOrderTotal || totalAmount)}
                  </strong>{' '}
                  is now locked in HFBG Escrow. The vendor has been notified to begin dispatch.
                </p>
              </div>

              <div className="bg-[#F0EEEB] rounded-2xl p-4 max-w-md mx-auto text-left text-xs text-[#2D2926] border border-[#EAE8E4]">
                <p className="font-bold mb-1">What Happens Next?</p>
                <ul className="list-disc list-inside space-y-1 text-[#666]">
                  <li>Vendor dispatches from workshop to {selectedState} State</li>
                  <li>Our logistics partner updates tracking status</li>
                  <li>You inspect items and confirm delivery on your portal</li>
                  <li>Platform automatically deducts commission &amp; pays vendor</li>
                </ul>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-2">
                <button
                  onClick={() => {
                    setStep('cart');
                    onOpenEscrowSimulator();
                  }}
                  className="px-6 min-h-[44px] rounded-2xl bg-[#9A7A58] hover:bg-[#866849] text-white font-bold text-xs shadow-md transition-colors cursor-pointer"
                >
                  View Escrow &amp; Order Progress
                </button>
                <button
                  onClick={handleClose}
                  className="px-6 min-h-[44px] rounded-2xl bg-[#2D2926] hover:bg-[#1A1A1A] text-white font-bold text-xs shadow-md transition-colors cursor-pointer"
                >
                  Continue Shopping
                </button>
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
