import React from 'react';
import { motion } from 'motion/react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { HFBG_HERO_IMAGE } from '../../data/mockData';
import { SafeImage } from '../common/SafeImage';
import {
  ShieldCheck,
  Search,
  ArrowRight,
  Store,
  Award,
} from 'lucide-react';

interface HeroSectionProps {
  onBrowseShowroom: () => void;
  onBecomeVendor: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onBrowseShowroom,
  onBecomeVendor,
}) => {
  const {
    filterState,
    setFilterState,
    openEscrowSimulator,
    products,
    vendors,
  } = useMarketplace();
  const verifiedVendorsCount = vendors.filter((v) => v.cacVerified ?? v.isCacVerified).length;

  return (
    <section className="relative bg-gradient-to-b from-stone-900 via-stone-900 to-stone-950 text-white overflow-hidden py-10 sm:py-16 lg:py-24 border-b border-stone-800">
      {/* Subtle ambient glow */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-amber-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-10 w-80 h-80 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Text */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 space-y-5 sm:space-y-6"
          >
            <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-amber-400">
              HFBG · Nigeria&apos;s Multi-Vendor Furniture Showroom
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-[3.5rem] font-black tracking-tight text-white leading-[1.12]">
              Crafted in Nigeria.{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-200 to-amber-500">
                Protected by Escrow.
              </span>
            </h1>

            <p className="text-stone-300 text-sm sm:text-base leading-relaxed max-w-xl">
              Discover authentic luxury sofas, teak beds, Akure dining sets, and ergonomic office
              desks from <strong className="text-white">CAC-verified Nigerian craftsmen</strong> in
              Lagos, Abuja, and Benin City. Your payment stays in escrow until delivery is confirmed.
            </p>

            {/* Quick Hero Search Box */}
            <div className="p-2 sm:p-3 bg-stone-800/90 backdrop-blur-md rounded-2xl border border-stone-700/80 shadow-2xl max-w-xl">
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="flex-1 relative">
                  <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="What furniture are you looking for?"
                    value={filterState.searchQuery}
                    onChange={(e) =>
                      setFilterState((prev) => ({
                        ...prev,
                        searchQuery: e.target.value,
                      }))
                    }
                    className="w-full pl-10 pr-4 min-h-[44px] bg-stone-900 border border-stone-700 rounded-xl text-base sm:text-xs text-white placeholder-stone-400 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <button
                  onClick={onBrowseShowroom}
                  className="px-6 min-h-[44px] bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 font-extrabold text-xs rounded-xl flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer shrink-0"
                >
                  <span>Explore Showroom</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Trust Metrics Row */}
            <div className="grid grid-cols-3 gap-3 sm:gap-4 pt-4 max-w-xl border-t border-stone-800/80">
              <div>
                <div className="text-lg sm:text-2xl font-black text-white tabular-nums">
                  {verifiedVendorsCount} Verified
                </div>
                <div className="text-[11px] text-stone-400">CAC Craft Workshops</div>
              </div>
              <div>
                <div className="text-lg sm:text-2xl font-black text-emerald-400 tabular-nums">
                  {products.length} Pieces
                </div>
                <div className="text-[11px] text-stone-400">Escrow-Protected Listings</div>
              </div>
              <div>
                <div className="text-lg sm:text-2xl font-black text-amber-400 tabular-nums">
                  36 States
                </div>
                <div className="text-[11px] text-stone-400">Nationwide Delivery</div>
              </div>
            </div>

            {/* Quick CTA row */}
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
              <button
                onClick={onBecomeVendor}
                className="px-4 min-h-[44px] rounded-xl bg-stone-800 hover:bg-stone-700 border border-stone-600 text-stone-200 font-semibold text-xs flex items-center justify-center sm:justify-start gap-2 transition-colors cursor-pointer"
              >
                <Store className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Sell Your Furniture on HFBG (0% Signup Fee)</span>
              </button>

              <button
                onClick={openEscrowSimulator}
                className="px-4 min-h-[44px] rounded-xl bg-emerald-950/60 hover:bg-emerald-900/60 border border-emerald-700/60 text-emerald-300 font-semibold text-xs flex items-center justify-center sm:justify-start gap-2 transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>How Escrow Payment Works</span>
              </button>
            </div>
          </motion.div>

          {/* Right Visual Image & Escrow Card */}
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 relative"
          >
            <div className="relative rounded-3xl overflow-hidden border border-stone-800 shadow-2xl group">
              <SafeImage
                src={HFBG_HERO_IMAGE}
                alt="HFBG Luxury Nigerian Living Room Showroom"
                className="w-full h-72 sm:h-96 object-cover object-center group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/20 to-transparent pointer-events-none" />

              {/* Floating Escrow Protected Badge Card */}
              <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 bg-stone-900/95 backdrop-blur-md p-3.5 sm:p-4 rounded-2xl border border-stone-700/80 shadow-xl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white flex flex-wrap items-center gap-1.5">
                        <span>HFBG Escrow Protection Active</span>
                        <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded">
                          Verified
                        </span>
                      </div>
                      <div className="text-[11px] text-stone-400 truncate">
                        Lagos Luxury Woodworks · Lekki Phase 1 (RC-1492044)
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={openEscrowSimulator}
                    className="w-full sm:w-auto px-3.5 min-h-[40px] rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs transition-colors cursor-pointer shrink-0"
                  >
                    Escrow Guide
                  </button>
                </div>
              </div>
            </div>

            {/* Decorative Floating CAC Badge (Desktop/Tablet) */}
            <motion.div
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -top-4 -right-4 bg-stone-800/90 backdrop-blur-md border border-stone-700 px-3.5 py-2 rounded-xl shadow-lg hidden sm:flex items-center gap-2"
            >
              <Award className="w-4 h-4 text-amber-400" />
              <div className="text-[11px] text-stone-200 font-semibold">
                CAC Verified Nigeria Brands
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
