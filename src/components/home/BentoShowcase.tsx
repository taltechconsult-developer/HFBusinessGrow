import React from 'react';
import { motion } from 'motion/react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { SafeImage } from '../common/SafeImage';
import {
  ShieldCheck,
  ArrowRight,
  MapPin,
  Sparkles,
  TrendingUp,
  Award,
  Truck,
  ChevronRight,
  Star,
  Layers,
} from 'lucide-react';
import { ProductCategory, NigerianState } from '../../types/marketplace';

interface BentoShowcaseProps {
  onSelectCategory: (category: ProductCategory | 'All') => void;
  onSelectState: (state: NigerianState | 'All') => void;
  onOpenProductDetail: (productId: string) => void;
  onBecomeVendor: () => void;
  onOpenEscrowSimulator: () => void;
}

export const BentoShowcase: React.FC<BentoShowcaseProps> = ({
  onSelectCategory,
  onSelectState,
  onOpenProductDetail,
  onBecomeVendor,
  onOpenEscrowSimulator,
}) => {
  const { vendors, products, formatNaira, setActiveRole } = useMarketplace();

  const topVendors = vendors.slice(0, 3);
  const bestSellers = products.slice(0, 3);

  return (
    <section className="bg-[#FDFCFB] py-10 sm:py-12 px-4 sm:px-6 lg:px-8 border-b border-[#EAE8E4]">
      <div className="max-w-7xl mx-auto">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 sm:mb-8 gap-3 sm:gap-4"
        >
          <div>
            <span className="block text-[11px] font-bold uppercase tracking-[0.18em] text-[#9A7A58] mb-2">
              HFBG BENTO SHOWROOM
            </span>
            <h2 className="text-2xl sm:text-4xl font-serif font-bold tracking-tight text-[#2D2926]">
              Nigerian Furniture Craftsmanship, Handpicked.
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#666] max-w-sm">
            Explore authentic luxury furniture from CAC-verified workshops across Lagos, Abuja, and
            Edo State—all protected by automatic Escrow release.
          </p>
        </motion.div>

        {/* 12-Column Responsive Bento Grid Layout (fixes col-span-6 mobile overflow) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-4 auto-rows-[minmax(100px,auto)]">
          {/* TILE 1: HERO SPOTLIGHT */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="sm:col-span-2 md:col-span-8 md:row-span-3 rounded-3xl bg-gradient-to-br from-[#2D2926] via-[#262220] to-[#1A1715] relative overflow-hidden flex flex-col justify-end p-5 sm:p-10 border border-[#3D3D3D] group bento-card min-h-[300px] sm:min-h-[340px]"
          >
            <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#C4A484]/15 blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 right-0 h-1/2 bg-gradient-to-t from-[#1A1715] to-transparent pointer-events-none" />

            <div className="relative z-10 space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#C4A484]">
                <span>2026 Showroom Collection</span>
                <span className="text-stone-500">·</span>
                <span className="inline-flex items-center gap-1 text-emerald-300 normal-case tracking-normal font-medium">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  100% Escrow Guarantee
                </span>
              </div>

              <h3 className="text-white text-2xl sm:text-5xl font-serif font-bold leading-tight max-w-xl">
                The Modern Art of Nigerian Living
              </h3>

              <p className="text-stone-300 text-xs sm:text-sm max-w-lg leading-relaxed">
                Handcrafted mahogany sectionals, solid teak beds, and quartz dining tables shipped
                from Lekki, Wuse 2, and Benin City with money-back Escrow protection.
              </p>

              <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 pt-1">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  onClick={() => onSelectCategory('All')}
                  className="bg-[#C4A484] hover:bg-[#B38F6F] text-stone-950 px-6 min-h-[44px] rounded-full font-bold text-xs transition-colors flex items-center justify-center gap-2 shadow-md cursor-pointer"
                >
                  <span>Browse All 15 Categories</span>
                  <ArrowRight className="w-4 h-4" />
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  onClick={onOpenEscrowSimulator}
                  className="bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/25 text-white px-6 min-h-[44px] rounded-full font-semibold text-xs transition-colors cursor-pointer"
                >
                  How Escrow Works
                </motion.button>
              </div>
            </div>
          </motion.div>

          {/* TILE 2: TOP VENDORS CARD */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.45, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="sm:col-span-2 md:col-span-4 md:row-span-3 rounded-3xl bg-[#F0EEEB] p-5 sm:p-6 flex flex-col justify-between border border-[#EAE8E4] bento-card"
          >
            <div className="flex justify-between items-start gap-2">
              <div>
                <h3 className="font-serif text-xl font-bold text-[#2D2926]">
                  Top Nigerian Vendors
                </h3>
                <p className="text-xs text-[#666]">
                  Verified Corporate Affairs Commission (CAC)
                </p>
              </div>
              <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full font-extrabold tracking-widest uppercase flex items-center gap-1 shrink-0">
                <Award className="w-3 h-3 text-emerald-600" />
                Verified
              </span>
            </div>

            <div className="space-y-3 my-4">
              {topVendors.map((vendor, idx) => {
                const initials = vendor.businessName
                  .split(' ')
                  .slice(0, 2)
                  .map((w) => w[0])
                  .join('');
                return (
                  <button
                    key={vendor.id}
                    onClick={() => onSelectState(vendor.state)}
                    className="w-full text-left flex items-center gap-3 bg-white hover:bg-stone-50 p-3 min-h-[60px] rounded-2xl shadow-xs border border-[#EAE8E4] transition-all group cursor-pointer"
                  >
                    <div
                      className={`w-11 h-11 rounded-xl text-white flex items-center justify-center font-bold text-sm shrink-0 ${
                        idx === 0
                          ? 'bg-[#2D2926]'
                          : idx === 1
                          ? 'bg-[#C4A484]'
                          : 'bg-emerald-800'
                      }`}
                    >
                      {initials}
                    </div>
                    <div className="flex-grow min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="text-xs font-bold text-[#1A1A1A] truncate">
                          {vendor.businessName}
                        </p>
                        <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1 rounded shrink-0">
                          CAC
                        </span>
                      </div>
                      <p className="text-[11px] text-[#666] flex items-center gap-1 mt-0.5 tabular-nums">
                        <MapPin className="w-3 h-3 text-[#9A7A58] shrink-0" />
                        <span>{vendor.state}</span>
                        <span>·</span>
                        <span className="text-amber-700 font-bold flex items-center">
                          {vendor.rating}{' '}
                          <Star className="w-2.5 h-2.5 fill-amber-500 inline ml-0.5" />
                        </span>
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#C4A484] group-hover:translate-x-0.5 transition-transform shrink-0" />
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => setActiveRole('vendor')}
              className="text-xs font-bold underline underline-offset-4 decoration-[#C4A484] text-[#2D2926] hover:text-[#9A7A58] text-center transition-colors py-2 min-h-[44px] cursor-pointer"
            >
              Partner Your Workshop on HFBG ({vendors.length} Verified Makers) →
            </button>
          </motion.div>

          {/* TILE 3: CATEGORY STATS CARD */}
          <motion.button
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.4, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSelectCategory('All')}
            className="col-span-1 md:col-span-2 md:row-span-2 rounded-3xl bg-[#9A7A58] hover:bg-[#866849] p-5 text-white flex flex-col justify-between transition-colors text-left bento-card shadow-xs group min-h-[140px] cursor-pointer"
          >
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Layers className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-3xl font-serif font-extrabold leading-none tabular-nums">
                15+
              </p>
              <p className="text-[11px] uppercase tracking-wider font-semibold opacity-95 mt-1">
                Furniture Categories
              </p>
              <p className="text-[10px] opacity-85 mt-0.5">
                Sofas, Beds, Dining &amp; more
              </p>
            </div>
          </motion.button>

          {/* TILE 4: NATIONWIDE ESCROW BADGE CARD */}
          <motion.button
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.4, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            whileTap={{ scale: 0.98 }}
            onClick={onOpenEscrowSimulator}
            className="col-span-1 md:col-span-2 md:row-span-1 rounded-3xl bg-white border border-[#EAE8E4] p-4 flex items-center gap-3.5 hover:border-[#C4A484] transition-colors cursor-pointer bento-card text-left min-h-[84px]"
          >
            <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center text-orange-600 shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#2D2926] uppercase tracking-tight">
                Nationwide
              </p>
              <p className="text-[11px] text-[#666] truncate">36 States Delivery</p>
            </div>
          </motion.button>

          {/* TILE 5: ACTIVE LISTINGS STAT CARD */}
          <motion.button
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.4, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSelectCategory('All')}
            className="col-span-1 md:col-span-2 md:row-span-1 rounded-3xl bg-white border border-[#EAE8E4] p-4 flex items-center gap-3.5 hover:border-[#C4A484] transition-colors cursor-pointer bento-card text-left min-h-[84px]"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#2D2926] uppercase tracking-tight tabular-nums">
                {products.length} Pieces
              </p>
              <p className="text-[11px] text-[#666] truncate">
                Curated Showroom Stock
              </p>
            </div>
          </motion.button>

          {/* TILE 6: BEST SELLERS CAROUSEL CARD */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.45, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="sm:col-span-2 md:col-span-4 md:row-span-2 rounded-3xl bg-white border border-[#EAE8E4] p-5 flex flex-col justify-between bento-card"
          >
            <div className="flex justify-between items-center mb-3 gap-2">
              <div className="min-w-0">
                <h4 className="text-sm font-serif font-bold text-[#2D2926]">
                  BEST SELLERS
                </h4>
                <p className="text-[11px] text-[#666] truncate">
                  Most ordered this week in Lagos &amp; Abuja
                </p>
              </div>
              <button
                onClick={() => onSelectCategory('All')}
                className="text-[#9A7A58] hover:text-[#2D2926] text-xs font-bold flex items-center gap-0.5 shrink-0 min-h-[36px] cursor-pointer"
              >
                <span>See All</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {bestSellers.map((item) => (
                <button
                  key={item.id}
                  onClick={() => onOpenProductDetail(item.id)}
                  className="group text-left flex sm:flex-col items-center sm:items-stretch gap-3 sm:gap-0 p-2 sm:p-0 rounded-2xl bg-stone-50/70 sm:bg-transparent border border-stone-100 sm:border-0 cursor-pointer"
                >
                  <div className="w-20 h-20 sm:w-full sm:aspect-square rounded-2xl overflow-hidden bg-stone-100 relative sm:mb-1.5 border border-[#EAE8E4] shrink-0">
                    <SafeImage
                      src={item.images[0]}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="hidden sm:block absolute bottom-1 right-1 bg-stone-900/80 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                      {item.specifications.originState}
                    </div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs sm:text-[11px] font-bold text-[#2D2926] truncate group-hover:text-[#9A7A58]">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-[#666] sm:hidden">
                      {item.specifications.originState} Workshop
                    </p>
                    <p className="text-xs sm:text-[11px] font-extrabold text-[#9A7A58] tabular-nums mt-0.5 sm:mt-0">
                      {formatNaira(item.discountPrice || item.price)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>

          {/* TILE 7: EMPOWER YOUR BRAND / VENDOR CTA */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.45, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className="sm:col-span-2 md:col-span-4 md:row-span-2 rounded-3xl bg-[#F9F8F6] border border-[#EAE8E4] p-5 sm:p-6 flex flex-col justify-between bento-card"
          >
            <div>
              <div className="inline-block px-2.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold uppercase tracking-wider mb-2">
                Vendor Program
              </div>
              <h4 className="text-xl font-serif font-bold text-[#2D2926] mb-1.5">
                Empower Your Furniture Brand
              </h4>
              <p className="text-xs text-[#666] leading-relaxed">
                Join Nigeria&apos;s trusted community of furniture craftsmen. Upload products,
                manage escrow payouts, and reach buyers nationwide on HFBG.
              </p>
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-[#EAE8E4] mt-4">
              <div className="text-center flex-1 min-w-[70px]">
                <p className="text-xs font-extrabold text-[#2D2926] tabular-nums">5%–10%</p>
                <p className="text-[9px] text-[#666] uppercase font-semibold">Commission</p>
              </div>
              <div className="h-7 w-px bg-stone-200 hidden sm:block" />
              <div className="text-center flex-1 min-w-[70px]">
                <p className="text-xs font-extrabold text-[#2D2926] tabular-nums">24/7</p>
                <p className="text-[9px] text-[#666] uppercase font-semibold">Live Support</p>
              </div>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                onClick={onBecomeVendor}
                className="w-full sm:w-auto bg-[#2D2926] hover:bg-[#1A1A1A] text-white px-4 min-h-[44px] rounded-xl text-xs font-extrabold uppercase tracking-wider shadow-xs transition-colors cursor-pointer shrink-0"
              >
                Apply Now
              </motion.button>
            </div>
          </motion.div>

          {/* TILE 8: TRENDING REGION STAT */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.45, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
            onClick={() => onSelectState('Lagos')}
            className="sm:col-span-2 md:col-span-4 md:row-span-2 rounded-3xl bg-gradient-to-br from-[#2D2926] to-[#4A4A4A] p-5 sm:p-6 flex flex-col justify-between text-white border border-[#3D3D3D] bento-card cursor-pointer group"
          >
            <div className="flex justify-between items-center gap-2">
              <p className="text-[11px] font-bold text-stone-300 uppercase tracking-wider flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-[#C4A484]" />
                Trending Nigerian Hub
              </p>
              <span className="text-[10px] bg-[#C4A484]/20 text-[#C4A484] px-2 py-0.5 rounded font-bold border border-[#C4A484]/30 shrink-0">
                Lagos State
              </span>
            </div>

            <div className="my-3">
              <h3 className="text-2xl sm:text-3xl font-serif font-bold italic text-white group-hover:text-[#C4A484] transition-colors">
                Lekki Phase 1 &amp; Ikoyi
              </h3>
              <p className="text-xs text-stone-300 mt-1">
                Highest concentration of luxury velvet sectionals and executive office suites.
              </p>
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-stone-700/80 pt-3">
              <div className="flex items-baseline gap-2">
                <span className="text-xl font-extrabold text-[#C4A484] tabular-nums">+32%</span>
                <span className="text-[11px] text-stone-300">buyer demand this week</span>
              </div>
              <span className="text-xs font-bold text-white underline decoration-[#C4A484] shrink-0">
                Filter Lekki →
              </span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
