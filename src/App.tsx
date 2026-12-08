/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { MarketplaceProvider, useMarketplace } from './context/MarketplaceContext';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { HeroSection } from './components/home/HeroSection';
import { BentoShowcase } from './components/home/BentoShowcase';
import { ProductGrid } from './components/marketplace/ProductGrid';
import { ProductDetailModal } from './components/marketplace/ProductDetailModal';
import { CartCheckoutModal } from './components/checkout/CartCheckoutModal';
import { EscrowSimulatorModal } from './components/modals/EscrowSimulatorModal';
import { AuthModal } from './components/modals/AuthModal';
import { VendorDashboard } from './components/vendor/VendorDashboard';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { DeliveryDashboard } from './components/delivery/DeliveryDashboard';
import { SafeImage } from './components/common/SafeImage';
import { NigerianState, ProductCategory } from './types/marketplace';
import { X } from 'lucide-react';

const MainMarketplaceApp: React.FC = () => {
  const {
    activeRole,
    setActiveRole,
    setFilterState,
    isEscrowSimulatorOpen,
    openEscrowSimulator,
    closeEscrowSimulator,
    isAuthModalOpen,
    openAuthModal,
    closeAuthModal,
    wishlist,
    products,
    toggleWishlist,
    addToCart,
    formatNaira,
    portalSession,
  } = useMarketplace();

  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);

  const wishlistedProducts = products.filter((p) => wishlist.includes(p.id));

  const scrollToGrid = () => {
    const gridEl = document.getElementById('marketplace-grid');
    if (gridEl) {
      gridEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectCategory = (cat: ProductCategory | 'All') => {
    setFilterState((prev) => ({ ...prev, selectedCategory: cat }));
    scrollToGrid();
  };

  const handleSelectState = (st: NigerianState | 'All') => {
    setFilterState((prev) => ({ ...prev, selectedState: st }));
    scrollToGrid();
  };

  const renderRestrictedGate = (targetRole: 'admin' | 'vendor') => (
    <section className="max-w-xl mx-auto my-16 px-4 text-center">
      <div className="bg-white rounded-3xl border border-[#EAE8E4] p-8 shadow-sm space-y-4">
        <h2 className="font-serif font-bold text-2xl text-[#2D2926]">
          {targetRole === 'admin' ? 'Admin Authentication Required' : 'Vendor HQ Authentication Required'}
        </h2>
        <p className="text-xs text-[#666]">
          Customers cannot access restricted HFBG management portals. Please sign in with authorized credentials.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <button
            onClick={() => openAuthModal(targetRole)}
            className="px-6 min-h-[44px] rounded-xl bg-[#2D2926] text-white text-xs font-bold cursor-pointer"
          >
            Sign In to {targetRole === 'admin' ? 'Admin Portal' : 'Vendor HQ'}
          </button>
          <button
            onClick={() => setActiveRole('customer')}
            className="px-6 min-h-[44px] rounded-xl bg-[#F0EEEB] text-[#2D2926] text-xs font-bold cursor-pointer"
          >
            Return to Showroom
          </button>
        </div>
      </div>
    </section>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#FDFCFB] text-[#1A1A1A]">
      <Navbar
        onOpenCart={() => setIsCartOpen(true)}
        onOpenWishlist={() => setIsWishlistOpen(true)}
        onOpenProductDetail={(pid) => setSelectedProductId(pid)}
      />

      <main className="flex-grow">
        {activeRole === 'customer' && (
          <>
            <HeroSection
              onBrowseShowroom={scrollToGrid}
              onBecomeVendor={() => openAuthModal('vendor')}
            />

            <BentoShowcase
              onSelectCategory={handleSelectCategory}
              onSelectState={handleSelectState}
              onOpenProductDetail={(pid) => setSelectedProductId(pid)}
              onBecomeVendor={() => openAuthModal('vendor')}
              onOpenEscrowSimulator={openEscrowSimulator}
            />

            <ProductGrid
              onOpenProductDetail={(pid) => setSelectedProductId(pid)}
            />
          </>
        )}

        {activeRole === 'vendor' &&
          (portalSession?.role === 'vendor' ? (
            <VendorDashboard />
          ) : (
            renderRestrictedGate('vendor')
          ))}
        {activeRole === 'admin' &&
          (portalSession?.role === 'admin' ? (
            <AdminDashboard />
          ) : (
            renderRestrictedGate('admin')
          ))}
        {activeRole === 'delivery' && <DeliveryDashboard />}
      </main>

      <Footer />

      <ProductDetailModal
        productId={selectedProductId}
        onClose={() => setSelectedProductId(null)}
        onOpenEscrowSimulator={() => {
          setSelectedProductId(null);
          openEscrowSimulator();
        }}
      />

      <CartCheckoutModal
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onOpenEscrowSimulator={() => {
          setIsCartOpen(false);
          openEscrowSimulator();
        }}
      />

      <EscrowSimulatorModal
        isOpen={isEscrowSimulatorOpen}
        onClose={closeEscrowSimulator}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={closeAuthModal}
      />

      {/* Saved Wishlist Modal */}
      {isWishlistOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4 overflow-y-auto">
          <div className="bg-[#FDFCFB] w-full max-w-2xl rounded-t-3xl sm:rounded-3xl border border-[#EAE8E4] shadow-2xl overflow-hidden sm:my-8 max-h-[92vh] sm:max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 bg-white border-b border-[#EAE8E4] shrink-0">
              <h3 className="font-serif font-bold text-lg text-[#2D2926] tabular-nums">
                Saved Wishlist ({wishlistedProducts.length})
              </h3>
              <button
                onClick={() => setIsWishlistOpen(false)}
                className="w-11 h-11 rounded-full hover:bg-stone-100 text-[#2D2926] flex items-center justify-center cursor-pointer"
                aria-label="Close wishlist"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="overflow-y-auto flex-1 p-4 sm:p-6 space-y-4">
              {wishlistedProducts.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-sm font-bold text-[#666]">Your wishlist is empty.</p>
                  <button
                    onClick={() => {
                      setIsWishlistOpen(false);
                      setActiveRole('customer');
                    }}
                    className="mt-4 px-5 min-h-[44px] rounded-xl bg-[#2D2926] text-white text-xs font-bold cursor-pointer"
                  >
                    Browse Furniture
                  </button>
                </div>
              ) : (
                wishlistedProducts.map((prod) => (
                  <div
                    key={prod.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-white border border-[#EAE8E4]"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <SafeImage
                        src={prod.images[0]}
                        alt={prod.name}
                        className="w-16 h-16 rounded-xl object-cover bg-stone-100 shrink-0"
                      />
                      <div className="min-w-0">
                        <h4 className="font-serif font-bold text-sm text-[#2D2926] truncate">
                          {prod.name}
                        </h4>
                        <p className="text-xs text-[#666] truncate">{prod.vendorName}</p>
                        <p className="text-xs font-black text-[#9A7A58] mt-0.5 tabular-nums">
                          {formatNaira(prod.discountPrice || prod.price)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => {
                          setIsWishlistOpen(false);
                          setSelectedProductId(prod.id);
                        }}
                        className="flex-1 sm:flex-none px-3.5 min-h-[44px] rounded-xl bg-[#F0EEEB] text-[#2D2926] text-xs font-bold cursor-pointer"
                      >
                        View
                      </button>
                      <button
                        onClick={() => {
                          addToCart(prod, prod.colours[0], 1);
                          setIsWishlistOpen(false);
                          setIsCartOpen(true);
                        }}
                        className="flex-1 sm:flex-none px-3.5 min-h-[44px] rounded-xl bg-[#2D2926] text-white text-xs font-bold cursor-pointer"
                      >
                        Add to Cart
                      </button>
                      <button
                        onClick={() => toggleWishlist(prod.id)}
                        className="px-3 min-h-[44px] rounded-xl text-red-600 hover:bg-red-50 text-xs font-bold cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <MarketplaceProvider>
      <MainMarketplaceApp />
    </MarketplaceProvider>
  );
}
