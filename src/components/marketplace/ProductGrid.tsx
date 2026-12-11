import React from 'react';
import { motion } from 'motion/react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { SafeImage } from '../common/SafeImage';
import {
  Search,
  ShieldCheck,
  Star,
  MapPin,
  ShoppingCart,
  Heart,
  Store,
  X,
} from 'lucide-react';
import { PRODUCT_CATEGORIES } from '../../data/mockData';

interface ProductGridProps {
  onOpenProductDetail: (productId: string) => void;
}

export const ProductGrid: React.FC<ProductGridProps> = ({
  onOpenProductDetail,
}) => {
  const {
    filteredProducts,
    filterState,
    setFilterState,
    addToCart,
    toggleWishlist,
    isInWishlist,
    formatNaira,
    products,
  } = useMarketplace();

  return (
    <section id="marketplace-grid" className="bg-[#FDFCFB] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Section Header & Active Filters Strip */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 sm:mb-8 gap-4 pb-6 border-b border-[#EAE8E4]">
          <div>
            <span className="block text-[11px] font-bold uppercase tracking-[0.18em] text-[#9A7A58] mb-1.5">
              AUTHENTIC NIGERIAN CRAFTSMANSHIP
            </span>
            <h2 className="text-2xl sm:text-4xl font-serif font-bold text-[#2D2926]">
              HFBG Verified Showroom Listings
            </h2>
            <p className="text-xs sm:text-sm text-[#666] mt-1 tabular-nums">
              Showing <strong className="text-[#2D2926]">{filteredProducts.length}</strong> of{' '}
              {products.length} furniture items available across Lagos, Abuja, and nationwide.
            </p>
          </div>

          {/* Quick sorting & CAC verified toggle */}
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <label className="inline-flex items-center gap-2 px-3.5 min-h-[44px] rounded-xl bg-white border border-[#EAE8E4] text-xs font-bold text-[#2D2926] cursor-pointer hover:border-[#C4A484] transition-colors shadow-xs">
              <input
                type="checkbox"
                checked={filterState.verifiedVendorOnly}
                onChange={(e) =>
                  setFilterState((prev) => ({
                    ...prev,
                    verifiedVendorOnly: e.target.checked,
                  }))
                }
                className="w-4 h-4 rounded text-[#C4A484] focus:ring-[#C4A484]"
              />
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>CAC Verified Only</span>
            </label>

            <label className="inline-flex items-center gap-2 px-3.5 min-h-[44px] rounded-xl bg-white border border-[#EAE8E4] text-xs font-bold text-[#2D2926] cursor-pointer hover:border-[#C4A484] transition-colors shadow-xs">
              <input
                type="checkbox"
                checked={filterState.inStockOnly}
                onChange={(e) =>
                  setFilterState((prev) => ({
                    ...prev,
                    inStockOnly: e.target.checked,
                  }))
                }
                className="w-4 h-4 rounded text-[#C4A484] focus:ring-[#C4A484]"
              />
              <span>In Stock Only</span>
            </label>

            <select
              value={`${filterState.minPrice}-${filterState.maxPrice}`}
              onChange={(e) => {
                const [min, max] = e.target.value.split('-').map(Number);
                setFilterState((prev) => ({
                  ...prev,
                  minPrice: min,
                  maxPrice: max,
                }));
              }}
              aria-label="Filter by budget"
              className="px-3.5 min-h-[44px] rounded-xl bg-white border border-[#EAE8E4] text-base sm:text-xs font-bold text-[#2D2926] focus:outline-none focus:border-[#C4A484] shadow-xs"
            >
              <option value="0-3000000">All Budgets (₦)</option>
              <option value="0-300000">Under ₦300,000</option>
              <option value="300000-800000">₦300,000 – ₦800,000</option>
              <option value="800000-1500000">₦800,000 – ₦1,500,000</option>
              <option value="1500000-10000000">Luxury ₦1,500,000+</option>
            </select>

            <select
              value={filterState.sortBy}
              onChange={(e) =>
                setFilterState((prev) => ({
                  ...prev,
                  sortBy: e.target.value as typeof prev.sortBy,
                }))
              }
              aria-label="Sort furniture listings"
              className="px-3.5 min-h-[44px] rounded-xl bg-white border border-[#EAE8E4] text-base sm:text-xs font-bold text-[#2D2926] focus:outline-none focus:border-[#C4A484] shadow-xs"
            >
              <option value="featured">Featured First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating_desc">Highest Rated</option>
              <option value="newest">Newest Arrivals</option>
            </select>
          </div>
        </div>

        {/* Active Filters Summary Row */}
        {(filterState.selectedCategory !== 'All' ||
          filterState.selectedState !== 'All' ||
          filterState.searchQuery ||
          filterState.verifiedVendorOnly ||
          filterState.inStockOnly ||
          filterState.minPrice > 0 ||
          filterState.maxPrice < 3000000) && (
          <div className="flex flex-wrap items-center gap-2 mb-6">
            <span className="text-xs font-bold text-[#666] mr-1">Active Filters:</span>
            {filterState.selectedCategory !== 'All' && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#2D2926] text-white text-xs font-semibold">
                Category: {filterState.selectedCategory}
                <button
                  onClick={() =>
                    setFilterState((prev) => ({ ...prev, selectedCategory: 'All' }))
                  }
                  className="hover:text-amber-400 p-0.5 cursor-pointer"
                  aria-label="Remove category filter"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            )}

            {filterState.selectedState !== 'All' && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-700 text-white text-xs font-semibold">
                <MapPin className="w-3 h-3" />
                <span>State: {filterState.selectedState}</span>
                <button
                  onClick={() =>
                    setFilterState((prev) => ({ ...prev, selectedState: 'All' }))
                  }
                  className="hover:text-emerald-200 p-0.5 cursor-pointer"
                  aria-label="Remove state filter"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            )}

            {filterState.searchQuery && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-700 text-white text-xs font-semibold">
                Search: &quot;{filterState.searchQuery}&quot;
                <button
                  onClick={() =>
                    setFilterState((prev) => ({ ...prev, searchQuery: '' }))
                  }
                  className="hover:text-amber-200 p-0.5 cursor-pointer"
                  aria-label="Clear search query"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            )}

            {(filterState.minPrice > 0 || filterState.maxPrice < 3000000) && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#9A7A58] text-white text-xs font-semibold tabular-nums">
                Budget: ₦{filterState.minPrice.toLocaleString('en-NG')} –{' '}
                {filterState.maxPrice >= 10000000
                  ? 'Above'
                  : `₦${filterState.maxPrice.toLocaleString('en-NG')}`}
                <button
                  onClick={() =>
                    setFilterState((prev) => ({
                      ...prev,
                      minPrice: 0,
                      maxPrice: 3000000,
                    }))
                  }
                  className="hover:text-amber-200 p-0.5 cursor-pointer"
                  aria-label="Remove budget filter"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            )}

            <button
              onClick={() =>
                setFilterState({
                  searchQuery: '',
                  selectedCategory: 'All',
                  selectedState: 'All',
                  minPrice: 0,
                  maxPrice: 3000000,
                  inStockOnly: false,
                  verifiedVendorOnly: false,
                  sortBy: 'featured',
                })
              }
              className="text-xs font-bold text-[#9A7A58] hover:underline ml-2 py-2 cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        )}

        {/* Category Strip */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6 sm:mb-8 no-scrollbar">
          <motion.button
            whileTap={{ scale: 0.96 }}
            transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
            onClick={() =>
              setFilterState((prev) => ({ ...prev, selectedCategory: 'All' }))
            }
            className={`px-4 min-h-[44px] rounded-full text-xs font-bold whitespace-nowrap transition-all shrink-0 cursor-pointer ${
              filterState.selectedCategory === 'All'
                ? 'bg-[#2D2926] text-white shadow-md'
                : 'bg-white text-[#555] border border-[#EAE8E4] hover:border-[#C4A484]'
            }`}
          >
            All Categories
          </motion.button>
          {PRODUCT_CATEGORIES.map((cat) => (
            <motion.button
              key={cat}
              whileTap={{ scale: 0.96 }}
              transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
              onClick={() =>
                setFilterState((prev) => ({ ...prev, selectedCategory: cat }))
              }
              className={`px-4 min-h-[44px] rounded-full text-xs font-bold whitespace-nowrap transition-all shrink-0 cursor-pointer ${
                filterState.selectedCategory === cat
                  ? 'bg-[#2D2926] text-white shadow-md'
                  : 'bg-white text-[#555] border border-[#EAE8E4] hover:border-[#C4A484]'
              }`}
            >
              {cat}
            </motion.button>
          ))}
        </div>

        {/* Product Cards Grid */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-16 sm:py-20 bg-white rounded-3xl border border-[#EAE8E4] p-6 sm:p-8">
            <div className="w-16 h-16 rounded-2xl bg-[#F0EEEB] text-[#9A7A58] flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-serif font-bold text-[#2D2926]">
              No Nigerian Furniture Matched Your Filter
            </h3>
            <p className="text-xs text-[#666] max-w-md mx-auto mt-2">
              Try removing some filters, checking your search spelling, or choosing &quot;All
              Nigeria States&quot; to see nationwide workshops.
            </p>
            <button
              onClick={() =>
                setFilterState({
                  searchQuery: '',
                  selectedCategory: 'All',
                  selectedState: 'All',
                  minPrice: 0,
                  maxPrice: 3000000,
                  inStockOnly: false,
                  verifiedVendorOnly: false,
                  sortBy: 'featured',
                })
              }
              className="mt-6 px-6 min-h-[44px] rounded-xl bg-[#2D2926] text-white text-xs font-bold shadow-md hover:bg-[#1A1A1A] transition-colors cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
            {filteredProducts.map((prod, idx) => {
              const displayPrice = prod.discountPrice || prod.price;
              const hasDiscount = !!prod.discountPrice;
              const isWishlisted = isInWishlist(prod.id);

              return (
                <motion.div
                  key={prod.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.05 }}
                  transition={{
                    duration: 0.38,
                    delay: (idx % 4) * 0.04,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="bg-white rounded-3xl border border-[#EAE8E4] hover:border-[#C4A484] transition-colors duration-300 overflow-hidden flex flex-col justify-between group bento-card shadow-xs"
                >
                  {/* Top Image Gallery */}
                  <div className="relative aspect-4/3 overflow-hidden bg-[#F0EEEB]">
                    <div
                      onClick={() => onOpenProductDetail(prod.id)}
                      className="w-full h-full cursor-pointer"
                    >
                      <SafeImage
                        src={prod.images[0]}
                        alt={prod.name}
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>

                    {/* Single subtle top-left tag if featured or sponsored */}
                    {(prod.isFeatured || prod.isSponsored) && (
                      <div className="absolute top-3 left-3">
                        <span className="bg-[#2D2926]/85 backdrop-blur-xs text-[#EAD7C0] text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                          {prod.isSponsored ? 'Sponsored' : 'Featured'}
                        </span>
                      </div>
                    )}

                    {/* Top-right Wishlist Button (44px touch target) */}
                    <motion.button
                      whileTap={{ scale: 0.85 }}
                      transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleWishlist(prod.id);
                      }}
                      className="absolute top-2.5 right-2.5 w-11 h-11 rounded-full bg-white/95 hover:bg-white text-stone-700 hover:text-red-600 flex items-center justify-center shadow-md transition-colors cursor-pointer"
                      title="Save to Wishlist"
                      aria-label="Save to Wishlist"
                    >
                      <Heart
                        className={`w-4 h-4 transition-transform ${
                          isWishlisted ? 'fill-red-600 text-red-600 scale-110' : ''
                        }`}
                      />
                    </motion.button>
                  </div>

                  {/* Body Content */}
                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                    <div>
                      {/* Vendor Info Row */}
                      <div className="flex items-center justify-between text-[11px] text-[#666] mb-1.5 gap-2">
                        <span className="flex items-center gap-1 font-semibold truncate">
                          <Store className="w-3.5 h-3.5 text-[#9A7A58] shrink-0" />
                          <span className="truncate">{prod.vendorName}</span>
                          {prod.vendorCacVerified && (
                            <span className="bg-emerald-100 text-emerald-800 text-[9px] font-bold px-1 py-0.5 rounded shrink-0">
                              CAC
                            </span>
                          )}
                        </span>
                        <span className="flex items-center gap-1 font-bold text-amber-700 shrink-0 tabular-nums">
                          <Star className="w-3 h-3 fill-amber-500" />
                          {prod.ratings} ({prod.reviewCount})
                        </span>
                      </div>

                      {/* Product Name */}
                      <h3
                        onClick={() => onOpenProductDetail(prod.id)}
                        className="font-serif font-bold text-base text-[#2D2926] hover:text-[#9A7A58] transition-colors cursor-pointer line-clamp-2 leading-snug"
                      >
                        {prod.name}
                      </h3>

                      {/* Clean unboxed origin & stock metadata */}
                      <p className="text-[11px] text-[#666] mt-1.5 line-clamp-1">
                        {prod.specifications.originState} Workshop ·{' '}
                        <span
                          className={
                            prod.stockStatus === 'in_stock'
                              ? 'text-emerald-700 font-semibold'
                              : prod.stockStatus === 'made_to_order'
                              ? 'text-amber-700 font-semibold'
                              : 'text-red-700 font-semibold'
                          }
                        >
                          {prod.stockStatus === 'in_stock'
                            ? 'In Stock'
                            : prod.stockStatus === 'made_to_order'
                            ? 'Made to Order'
                            : 'Out of Stock'}
                        </span>
                      </p>

                      {/* Material summary */}
                      <p className="text-[11px] text-[#888] mt-0.5 line-clamp-1">
                        {prod.specifications.woodType || 'Solid Kiln-Dried Wood'} ·{' '}
                        {prod.specifications.upholsteryMaterial || 'Luxury Finish'}
                      </p>
                    </div>

                    {/* Price & Add to Cart */}
                    <div className="mt-4 pt-4 border-t border-[#EAE8E4] flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        {hasDiscount && (
                          <div className="text-xs text-[#888] line-through font-medium tabular-nums">
                            {formatNaira(prod.price)}
                          </div>
                        )}
                        <div className="text-base sm:text-lg font-black text-[#2D2926] leading-none tabular-nums">
                          {formatNaira(displayPrice)}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <motion.button
                          whileTap={{ scale: 0.96 }}
                          transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
                          onClick={() => onOpenProductDetail(prod.id)}
                          className="px-3.5 min-h-[44px] rounded-xl bg-[#F0EEEB] hover:bg-[#EAE8E4] text-[#2D2926] font-bold text-xs transition-colors cursor-pointer"
                        >
                          Details
                        </motion.button>
                        <motion.button
                          whileTap={{ scale: 0.95 }}
                          transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
                          onClick={() => addToCart(prod, prod.colours[0], 1)}
                          className="px-3.5 min-h-[44px] rounded-xl bg-[#2D2926] hover:bg-[#1A1A1A] text-white font-bold text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                          title="Add to Escrow Cart"
                        >
                          <ShoppingCart className="w-3.5 h-3.5 text-[#C4A484]" />
                          <span>Buy</span>
                        </motion.button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
