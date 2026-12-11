import React, { useState } from 'react';
import {
  ShieldCheck,
  Mail,
  MapPin,
  Send,
  Award,
  CheckCircle2,
  HeartHandshake,
  Lock,
  MessageCircle,
} from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { NigerianState, ProductCategory } from '../../types/marketplace';

export const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const {
    addNotification,
    setActiveRole,
    setFilterState,
    openPolicyModal,
    openAuthModal,
  } = useMarketplace();

  const navigateToHub = (state: NigerianState) => {
    setActiveRole('customer');
    setFilterState((prev) => ({
      ...prev,
      selectedState: state,
    }));
    setTimeout(() => {
      document.getElementById('marketplace-grid')?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  const navigateToCategory = (category: ProductCategory) => {
    setActiveRole('customer');
    setFilterState((prev) => ({
      ...prev,
      selectedCategory: category,
    }));
    setTimeout(() => {
      document.getElementById('marketplace-grid')?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) return;
    setSubscribed(true);
    addNotification(
      'Newsletter Subscription Confirmed',
      `Welcome! ${email} has been subscribed to HFBG Furniture NG weekly Nigerian showroom deals.`,
      'system',
      'email'
    );
    setEmail('');
  };

  return (
    <footer className="bg-stone-950 text-stone-300 border-t border-stone-800 pt-12 sm:pt-16 pb-10 sm:pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Feature Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 pb-10 sm:pb-12 border-b border-stone-800">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-900/30 border border-emerald-700/40 flex items-center justify-center text-emerald-400 shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-white text-sm">100% Escrow Protected</h4>
              <p className="text-xs text-stone-400 mt-1">
                Your payment is securely held in HFBG Escrow until you inspect &amp; confirm delivery.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-900/30 border border-amber-700/40 flex items-center justify-center text-amber-400 shrink-0">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-white text-sm">CAC Verified Nigerian Vendors</h4>
              <p className="text-xs text-stone-400 mt-1">
                Every craftsman and showroom on HFBG undergoes strict CAC &amp; workshop identity verification.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-900/30 border border-indigo-700/40 flex items-center justify-center text-indigo-400 shrink-0">
              <MapPin className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-white text-sm">Nationwide Delivery</h4>
              <p className="text-xs text-stone-400 mt-1">
                We deliver to Lagos, Abuja, Port Harcourt, Ibadan, Kano, and all 36 states across Nigeria.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-teal-900/30 border border-teal-700/40 flex items-center justify-center text-teal-400 shrink-0">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-white text-sm">Automated Commission Payouts</h4>
              <p className="text-xs text-stone-400 mt-1">
                Vendors receive instant settlement to their GTBank, Zenith, Access, or UBA accounts after delivery.
              </p>
            </div>
          </div>
        </div>

        {/* Main Footer Content */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 sm:gap-10 py-10 sm:py-12">
          {/* Col 1: Bio */}
          <div className="sm:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-600 to-amber-800 flex items-center justify-center text-white font-black text-lg shrink-0">
                H
              </div>
              <span className="font-extrabold text-white text-lg tracking-tight">
                HFBG <span className="text-emerald-400">NG</span>
              </span>
            </div>
            <p className="text-xs text-stone-400 leading-relaxed max-w-sm">
              Nigeria&apos;s premier multi-vendor furniture showroom platform connecting verified
              furniture makers in Lekki, Wuse, Benin City, and Ibadan directly with buyers.
              Powered by automatic escrow settlements and transparent commission tracking.
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-stone-400">
              <a
                href="https://wa.me/2349036391350"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 hover:text-emerald-400 transition-colors py-1"
              >
                <MessageCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>WhatsApp: 09036391350</span>
              </a>
              <span className="flex items-center gap-1.5 py-1">
                <Mail className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>support@hfbg.ng</span>
              </span>
            </div>
          </div>

          {/* Col 2: Nigerian Showroom Cities */}
          <div className="space-y-3">
            <h5 className="font-bold text-white text-xs uppercase tracking-wider">
              Nigerian Showroom Hubs
            </h5>
            <ul className="space-y-1.5 text-xs text-stone-400">
              <li>
                <button
                  onClick={() => navigateToHub('Lagos')}
                  className="text-left hover:text-amber-400 transition-colors py-1 cursor-pointer"
                >
                  Lagos Island · Lekki Phase 1 &amp; Ikoyi
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateToHub('Lagos')}
                  className="text-left hover:text-amber-400 transition-colors py-1 cursor-pointer"
                >
                  Lagos Mainland · Ikeja &amp; Yaba
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateToHub('Abuja FCT')}
                  className="text-left hover:text-amber-400 transition-colors py-1 cursor-pointer"
                >
                  Abuja FCT · Wuse 2 &amp; Maitama
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateToHub('Rivers')}
                  className="text-left hover:text-amber-400 transition-colors py-1 cursor-pointer"
                >
                  Port Harcourt · Old GRA &amp; Trans Amadi
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateToHub('Oyo')}
                  className="text-left hover:text-amber-400 transition-colors py-1 cursor-pointer"
                >
                  Oyo State · Ibadan Challenge &amp; Bodija
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateToHub('Edo')}
                  className="text-left hover:text-amber-400 transition-colors py-1 cursor-pointer"
                >
                  Edo State · Benin City Airport Road
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Quick Categories */}
          <div className="space-y-3">
            <h5 className="font-bold text-white text-xs uppercase tracking-wider">
              Popular Categories
            </h5>
            <ul className="space-y-1.5 text-xs text-stone-400">
              <li>
                <button
                  onClick={() => navigateToCategory('Sofas')}
                  className="text-left hover:text-amber-400 transition-colors py-1 cursor-pointer"
                >
                  Velvet &amp; Leather Sofas
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateToCategory('Beds')}
                  className="text-left hover:text-amber-400 transition-colors py-1 cursor-pointer"
                >
                  Teak King Size Beds
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateToCategory('Dining Sets')}
                  className="text-left hover:text-amber-400 transition-colors py-1 cursor-pointer"
                >
                  Akure Rosewood Dining Sets
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateToCategory('Office Furniture')}
                  className="text-left hover:text-amber-400 transition-colors py-1 cursor-pointer"
                >
                  Ergonomic Executive Desks
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateToCategory('Wardrobes')}
                  className="text-left hover:text-amber-400 transition-colors py-1 cursor-pointer"
                >
                  Modular Sliding Wardrobes
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateToCategory('Customized Furniture')}
                  className="text-left hover:text-amber-400 transition-colors py-1 cursor-pointer"
                >
                  Custom Executive Boardrooms
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Newsletter & Security */}
          <div className="space-y-3">
            <h5 className="font-bold text-white text-xs uppercase tracking-wider">
              Weekly Nigerian Design Newsletter
            </h5>
            <p className="text-xs text-stone-400">
              Get exclusive coupon codes and handmade furniture drops straight to your inbox.
            </p>
            {subscribed ? (
              <div className="p-3 rounded-xl bg-emerald-900/40 border border-emerald-700 text-emerald-300 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Thank you! You are subscribed.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <input
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 min-h-[44px] text-base sm:text-xs text-stone-200 bg-stone-900 border border-stone-800 rounded-lg focus:outline-none focus:border-amber-600"
                />
                <button
                  type="submit"
                  className="min-w-[44px] min-h-[44px] px-3 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                  aria-label="Subscribe to newsletter"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            )}

            <div className="pt-2 flex items-center gap-2 text-stone-400 text-[11px]">
              <Lock className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Secured by Paystack &amp; Flutterwave Escrow APIs</span>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 border-t border-stone-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-stone-400">
          <div>
            &copy; {new Date().getFullYear()} HFBG Furniture NG Marketplace Ltd (RC-1849201). All rights
            reserved.
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <button
              onClick={() => openPolicyModal('escrow')}
              className="hover:text-stone-200 transition-colors py-1 cursor-pointer"
            >
              Escrow Terms
            </button>
            <button
              onClick={() => openAuthModal('vendor')}
              className="hover:text-stone-200 transition-colors py-1 cursor-pointer"
            >
              CAC Vendor Verification
            </button>
            <button
              onClick={() => openPolicyModal('refund')}
              className="hover:text-stone-200 transition-colors py-1 cursor-pointer"
            >
              Refund &amp; Dispute Policy
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
