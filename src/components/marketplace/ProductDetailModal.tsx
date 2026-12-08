import React, { useState, useEffect } from 'react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { SafeImage } from '../common/SafeImage';
import {
  X,
  ShieldCheck,
  Star,
  MapPin,
  ShoppingCart,
  MessageCircle,
  Heart,
  Award,
} from 'lucide-react';

interface ProductDetailModalProps {
  productId: string | null;
  onClose: () => void;
  onOpenEscrowSimulator: () => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  productId,
  onClose,
  onOpenEscrowSimulator,
}) => {
  const { products, addToCart, formatNaira, toggleWishlist, isInWishlist } =
    useMarketplace();

  const product = products.find((p) => p.id === productId);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedColour, setSelectedColour] = useState<string>('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setSelectedImageIdx(0);
    setSelectedColour('');
    setQuantity(1);
  }, [productId]);

  if (!product) return null;

  const currentColour = selectedColour || product.colours[0] || 'Default';
  const displayPrice = product.discountPrice || product.price;
  const isWishlisted = isInWishlist(product.id);

  const whatsappText = encodeURIComponent(
    `Hello ${product.vendorName}, I am interested in your "${product.name}" (${formatNaira(
      displayPrice
    )}) listed on HFBG Furniture NG. Is it available for delivery to my location?`
  );
  const whatsappUrl = `https://wa.me/2349036391350?text=${whatsappText}`;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4 overflow-y-auto">
      <div className="bg-[#FDFCFB] w-full max-w-5xl rounded-t-3xl sm:rounded-3xl border border-[#EAE8E4] shadow-2xl overflow-hidden sm:my-8 max-h-[94vh] sm:max-h-[90vh] flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 bg-white border-b border-[#EAE8E4] shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="text-[11px] sm:text-xs font-bold uppercase tracking-widest text-[#555] truncate">
              HFBG ESCROW VERIFIED SHOWROOM
            </span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={() => toggleWishlist(product.id)}
              className="w-11 h-11 rounded-full hover:bg-stone-100 text-stone-700 flex items-center justify-center transition-colors cursor-pointer"
              title="Save to Wishlist"
              aria-label="Save to Wishlist"
            >
              <Heart
                className={`w-5 h-5 ${
                  isWishlisted ? 'fill-red-600 text-red-600' : ''
                }`}
              />
            </button>
            <button
              onClick={onClose}
              className="w-11 h-11 rounded-full hover:bg-stone-100 text-stone-700 flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Modal Content Body */}
        <div className="overflow-y-auto flex-1 p-4 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
            {/* Left Col: Photo Gallery (Span 7) */}
            <div className="lg:col-span-7 space-y-4">
              <div className="aspect-4/3 rounded-2xl sm:rounded-3xl overflow-hidden bg-[#F0EEEB] border border-[#EAE8E4] relative">
                <SafeImage
                  src={product.images[selectedImageIdx] || product.images[0]}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-3 left-3 sm:bottom-4 sm:left-4 bg-stone-900/85 backdrop-blur-xs text-white text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>
                    Workshop Origin: {product.specifications.originState} State
                  </span>
                </div>
              </div>

              {/* Thumbnails */}
              {product.images.length > 1 && (
                <div className="flex items-center gap-3 overflow-x-auto pb-2 no-scrollbar">
                  {product.images.map((imgUrl, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImageIdx(idx)}
                      className={`w-18 h-18 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${
                        selectedImageIdx === idx
                          ? 'border-[#C4A484] shadow-md'
                          : 'border-[#EAE8E4] opacity-75 hover:opacity-100'
                      }`}
                    >
                      <SafeImage
                        src={imgUrl}
                        alt={`${product.name} view ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}

              {/* Escrow & Guarantee Notice Box */}
              <div className="bg-[#F0EEEB] rounded-2xl p-4 sm:p-5 border border-[#EAE8E4]">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-[#2D2926]">
                      100% Money-Back Escrow Protection
                    </h4>
                    <p className="text-xs text-[#666] mt-1 leading-relaxed">
                      Your payment is held safely in our CBN-compliant Escrow account. The vendor
                      does not receive a Kobo until you receive and inspect your furniture to ensure
                      it matches these workshop specifications.
                    </p>
                    <button
                      onClick={onOpenEscrowSimulator}
                      className="text-xs font-bold text-[#9A7A58] hover:underline mt-2 inline-block py-1 cursor-pointer"
                    >
                      See How HFBG Nigerian Escrow Works →
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Col: Details & Ordering (Span 5) */}
            <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
              <div>
                {/* Category & Rating */}
                <div className="flex items-center justify-between text-xs text-[#666] mb-2 gap-2">
                  <span className="uppercase tracking-wider font-bold text-[#9A7A58]">
                    {product.category}
                  </span>
                  <span className="flex items-center gap-1 font-bold text-amber-700 tabular-nums">
                    <Star className="w-4 h-4 fill-amber-500" />
                    {product.ratings} ({product.reviewCount} reviews)
                  </span>
                </div>

                {/* Product Title */}
                <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#2D2926] leading-tight">
                  {product.name}
                </h2>

                {/* Vendor name with CAC badge */}
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <span className="text-xs text-[#666]">Crafted by:</span>
                  <span className="text-xs font-bold text-[#2D2926] underline decoration-[#C4A484]">
                    {product.vendorName}
                  </span>
                  {product.vendorCacVerified && (
                    <span className="bg-emerald-100 text-emerald-800 text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase flex items-center gap-0.5">
                      <Award className="w-3 h-3" /> CAC Verified
                    </span>
                  )}
                </div>

                {/* Price block */}
                <div className="mt-5 p-4 rounded-2xl bg-white border border-[#EAE8E4]">
                  <div className="flex items-baseline gap-3">
                    <span className="text-2xl sm:text-3xl font-black text-[#2D2926] tabular-nums">
                      {formatNaira(displayPrice)}
                    </span>
                    {product.discountPrice && (
                      <span className="text-sm text-[#888] line-through font-medium tabular-nums">
                        {formatNaira(product.price)}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#666] mt-1">
                    Inclusive of VAT &amp; Platform Escrow protection fee.
                  </p>
                </div>

                {/* Description */}
                <div className="mt-6">
                  <h4 className="text-xs font-bold text-[#2D2926] uppercase tracking-wider mb-2">
                    Craftsmanship Description
                  </h4>
                  <p className="text-xs sm:text-sm text-[#666] leading-relaxed">
                    {product.description}
                  </p>
                </div>

                {/* Colour Options */}
                {product.colours.length > 0 && (
                  <div className="mt-6">
                    <h4 className="text-xs font-bold text-[#2D2926] uppercase tracking-wider mb-2.5">
                      Available Workshop Finishes / Colours
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {product.colours.map((col) => (
                        <button
                          key={col}
                          onClick={() => setSelectedColour(col)}
                          className={`px-3.5 min-h-[44px] rounded-xl text-xs font-bold transition-all cursor-pointer ${
                            currentColour === col
                              ? 'bg-[#2D2926] text-white shadow-md'
                              : 'bg-[#F0EEEB] text-[#555] hover:bg-[#EAE8E4]'
                          }`}
                        >
                          {col}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Technical Specifications Grid */}
                <div className="mt-6 bg-[#F9F8F6] rounded-2xl p-4 border border-[#EAE8E4]">
                  <h4 className="text-xs font-bold text-[#2D2926] uppercase tracking-wider mb-3">
                    Technical Specifications
                  </h4>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-[#888]">Wood Type:</span>
                      <p className="font-bold text-[#2D2926]">
                        {product.specifications.woodType || 'Solid Mahogany'}
                      </p>
                    </div>
                    <div>
                      <span className="text-[#888]">Upholstery:</span>
                      <p className="font-bold text-[#2D2926]">
                        {product.specifications.upholsteryMaterial || 'Italian Velvet'}
                      </p>
                    </div>
                    <div>
                      <span className="text-[#888]">Dimensions:</span>
                      <p className="font-bold text-[#2D2926]">
                        {product.specifications.dimensions ||
                          (product.dimensions
                            ? `${product.dimensions.lengthCm}cm × ${product.dimensions.widthCm}cm × ${product.dimensions.heightCm}cm`
                            : '220cm x 95cm x 85cm')}
                      </p>
                    </div>
                    <div>
                      <span className="text-[#888]">Warranty:</span>
                      <p className="font-bold text-[#2D2926]">
                        {product.specifications.warranty ||
                          product.warrantyInfo ||
                          '3 Years Structural'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Desktop Action Buttons Footer */}
              <div className="hidden lg:block pt-4 border-t border-[#EAE8E4] space-y-3">
                <div className="flex items-center gap-3">
                  <div className="flex items-center border border-[#EAE8E4] rounded-2xl bg-white px-2 min-h-[44px]">
                    <button
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="text-stone-600 hover:text-stone-900 font-bold w-9 h-9 flex items-center justify-center cursor-pointer"
                      aria-label="Decrease quantity"
                    >
                      -
                    </button>
                    <span className="px-3 text-sm font-bold text-[#2D2926] tabular-nums">
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity((q) => q + 1)}
                      className="text-stone-600 hover:text-stone-900 font-bold w-9 h-9 flex items-center justify-center cursor-pointer"
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>

                  <button
                    onClick={() => {
                      addToCart(product, currentColour, quantity);
                      onClose();
                    }}
                    className="flex-1 bg-[#2D2926] hover:bg-[#1A1A1A] text-white min-h-[48px] px-6 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer"
                  >
                    <ShoppingCart className="w-4 h-4 text-[#C4A484]" />
                    <span>Add to Escrow Cart</span>
                  </button>
                </div>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-[#128C7E] hover:bg-[#075E54] text-white min-h-[44px] rounded-2xl font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Chat with Vendor on WhatsApp ({product.vendorName})</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Mobile Purchase Footer */}
        <div className="lg:hidden sticky bottom-0 bg-white border-t border-[#EAE8E4] px-4 py-3 space-y-2 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="flex items-center border border-[#EAE8E4] rounded-xl bg-[#FDFCFB] px-1 min-h-[44px]">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="text-stone-700 font-bold w-9 h-9 flex items-center justify-center"
                aria-label="Decrease quantity"
              >
                -
              </button>
              <span className="px-2 text-sm font-bold text-[#2D2926] tabular-nums">
                {quantity}
              </span>
              <button
                onClick={() => setQuantity((q) => q + 1)}
                className="text-stone-700 font-bold w-9 h-9 flex items-center justify-center"
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>

            <button
              onClick={() => {
                addToCart(product, currentColour, quantity);
                onClose();
              }}
              className="flex-1 bg-[#2D2926] hover:bg-[#1A1A1A] text-white min-h-[44px] px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-md"
            >
              <ShoppingCart className="w-4 h-4 text-[#C4A484]" />
              <span className="tabular-nums">
                Add ({formatNaira(displayPrice * quantity)})
              </span>
            </button>
          </div>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full bg-[#128C7E] text-white min-h-[44px] rounded-xl font-bold text-xs flex items-center justify-center gap-2"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Chat on WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
};
