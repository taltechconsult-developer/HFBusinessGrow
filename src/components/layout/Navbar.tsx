import React, { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useMarketplace } from '../../context/MarketplaceContext';
import {
  ProductCategory,
  NigerianState,
} from '../../types/marketplace';
import {
  PRODUCT_CATEGORIES,
  NIGERIAN_STATES,
} from '../../data/mockData';
import {
  Search,
  ShoppingCart,
  Heart,
  User,
  ShieldCheck,
  Store,
  ShieldAlert,
  Truck,
  Menu,
  X,
  ChevronDown,
  Bell,
  Sparkles,
  MapPin,
  Lock,
  LogOut,
  CheckCheck,
  PackageCheck,
} from 'lucide-react';

interface NavbarProps {
  onOpenCart: () => void;
  onOpenWishlist: () => void;
  onOpenProductDetail: (productId: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenCart,
  onOpenWishlist,
}) => {
  const {
    activeRole,
    setActiveRole,
    cart,
    wishlist,
    orders,
    cartSubtotal,
    formatNaira,
    filterState,
    setFilterState,
    openAuthModal,
    openEscrowSimulator,
    openOrdersModal,
    notifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    portalSession,
    logoutPortal,
  } = useMarketplace();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);
  const [isStateDropdownOpen, setIsStateDropdownOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [searchSuggestions, setSearchSuggestions] = useState<string[]>([]);
  const notifContainerRef = useRef<HTMLDivElement | null>(null);
  const categoryContainerRef = useRef<HTMLDivElement | null>(null);
  const stateContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isNotifOpen && !isCategoryDropdownOpen && !isStateDropdownOpen) return;
    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        isNotifOpen &&
        notifContainerRef.current &&
        !notifContainerRef.current.contains(target)
      ) {
        setIsNotifOpen(false);
      }
      if (
        isCategoryDropdownOpen &&
        categoryContainerRef.current &&
        !categoryContainerRef.current.contains(target)
      ) {
        setIsCategoryDropdownOpen(false);
      }
      if (
        isStateDropdownOpen &&
        stateContainerRef.current &&
        !stateContainerRef.current.contains(target)
      ) {
        setIsStateDropdownOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsNotifOpen(false);
        setIsCategoryDropdownOpen(false);
        setIsStateDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isNotifOpen, isCategoryDropdownOpen, isStateDropdownOpen]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setFilterState((prev) => ({ ...prev, searchQuery: query }));
    if (query.length >= 2) {
      const qLower = query.toLowerCase();
      const suggestions = [
        'Lekki Executive L-Shape Sofa',
        'Abuja Solid Teak King Bed',
        'Akure Rosewood Dining Set',
        'Ergonomic Mesh Office Chair',
        'Mirrored Sliding Wardrobe',
        'Lagos Luxury Woodworks',
      ].filter((s) => s.toLowerCase().includes(qLower));
      setSearchSuggestions(suggestions);
    } else {
      setSearchSuggestions([]);
    }
  };

  const selectCategory = (cat: ProductCategory | 'All') => {
    setFilterState((prev) => ({ ...prev, selectedCategory: cat }));
    setIsCategoryDropdownOpen(false);
  };

  const selectState = (state: NigerianState | 'All') => {
    setFilterState((prev) => ({ ...prev, selectedState: state }));
    setIsStateDropdownOpen(false);
  };

  const unreadNotifCount = notifications.filter((n) => !n.read).length;
  const totalCartItems = cart.reduce((s, i) => s + i.quantity, 0);

  return (
    <>
      {/* Non-sticky Portal Role Switcher & Escrow Strip (scrolls cleanly out of view on mobile) */}
      <div className="bg-stone-900 text-stone-100 text-xs px-3 sm:px-4 py-2 border-b border-stone-800">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="flex items-center justify-between sm:justify-start gap-2.5 min-w-0">
            <span className="flex items-center gap-1.5 font-semibold text-emerald-400 truncate">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">100% HFBG Escrow Protection</span>
            </span>
            <span className="hidden md:inline text-stone-500">·</span>
            <span className="hidden md:inline text-stone-300 truncate">
              Funds held safely until delivery &amp; inspection across Nigeria
            </span>
            <button
              onClick={openEscrowSimulator}
              className="sm:hidden shrink-0 px-2.5 py-1 rounded-md bg-emerald-600 text-white font-bold text-[11px] flex items-center gap-1 cursor-pointer"
            >
              <Sparkles className="w-3 h-3" />
              <span>How Escrow Works</span>
            </button>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 sm:pb-0">
            <span className="text-stone-400 font-medium hidden lg:inline shrink-0">
              Portal:
            </span>
            <div className="inline-flex rounded-lg bg-stone-800 p-0.5 border border-stone-700 shrink-0">
              <button
                onClick={() => setActiveRole('customer')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                  activeRole === 'customer'
                    ? 'bg-emerald-600 text-white'
                    : 'text-stone-300 hover:text-white'
                }`}
              >
                <User className="w-3 h-3" />
                <span>Customer</span>
              </button>
              <button
                onClick={() => setActiveRole('vendor')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                  activeRole === 'vendor'
                    ? 'bg-amber-600 text-white'
                    : 'text-stone-300 hover:text-white'
                }`}
                title={
                  portalSession?.role === 'vendor'
                    ? 'Open Vendor HQ'
                    : 'Vendor HQ Login Required'
                }
              >
                {portalSession?.role === 'vendor' ? (
                  <Store className="w-3 h-3" />
                ) : (
                  <Lock className="w-3 h-3 text-amber-400" />
                )}
                <span>Vendor HQ</span>
              </button>
              <button
                onClick={() => setActiveRole('admin')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                  activeRole === 'admin'
                    ? 'bg-indigo-600 text-white'
                    : 'text-stone-300 hover:text-white'
                }`}
                title={
                  portalSession?.role === 'admin'
                    ? 'Open Admin Room'
                    : 'Admin Login Required'
                }
              >
                {portalSession?.role === 'admin' ? (
                  <ShieldAlert className="w-3 h-3" />
                ) : (
                  <Lock className="w-3 h-3 text-indigo-400" />
                )}
                <span>Admin</span>
              </button>
              <button
                onClick={() => setActiveRole('delivery')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                  activeRole === 'delivery'
                    ? 'bg-blue-600 text-white'
                    : 'text-stone-300 hover:text-white'
                }`}
              >
                <Truck className="w-3 h-3" />
                <span>Logistics</span>
              </button>
            </div>

            {portalSession && (
              <button
                onClick={logoutPortal}
                className="inline-flex shrink-0 px-2.5 py-1 rounded-md bg-stone-700 hover:bg-stone-600 text-stone-100 font-bold text-xs items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                title="Sign out of restricted portal"
              >
                <LogOut className="w-3 h-3" />
                <span>Sign Out</span>
              </button>
            )}

            <button
              onClick={openEscrowSimulator}
              className="hidden sm:inline-flex shrink-0 px-2.5 py-1 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              title="See how HFBG Nigerian Escrow protection works"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>How Escrow Works</span>
            </button>
          </div>
        </div>
      </div>

      {/* Compact Sticky Main Navbar (64px single row) */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-2 sm:gap-4">
            {/* Brand + Desktop Filters */}
            <div className="flex items-center gap-3 sm:gap-5 min-w-0">
              <button
                onClick={() => {
                  setActiveRole('customer');
                  setFilterState((prev) => ({
                    ...prev,
                    searchQuery: '',
                    selectedCategory: 'All',
                    selectedState: 'All',
                  }));
                }}
                className="flex items-center gap-2.5 text-left group min-w-0 cursor-pointer"
              >
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-amber-600 via-stone-800 to-stone-900 flex items-center justify-center text-white font-black text-lg sm:text-xl shadow-md group-hover:scale-105 transition-transform shrink-0">
                  H
                </div>
                <div className="min-w-0">
                  <div className="font-extrabold text-stone-900 text-base sm:text-lg tracking-tight leading-none flex items-center gap-1.5">
                    <span>HFBG</span>
                    <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">
                      NG
                    </span>
                  </div>
                  <div className="hidden sm:block text-[11px] text-stone-500 font-medium tracking-wide truncate">
                    Nigeria&apos;s Multi-Vendor Furniture Showroom
                  </div>
                </div>
              </button>

              {/* Category Selector Dropdown (Desktop) */}
              <div className="relative hidden lg:block" ref={categoryContainerRef}>
                <button
                  onClick={() => {
                    setIsStateDropdownOpen(false);
                    setIsCategoryDropdownOpen(!isCategoryDropdownOpen);
                  }}
                  className="flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg border border-stone-200 hover:border-stone-300 text-stone-700 text-xs font-semibold bg-stone-50 hover:bg-stone-100 transition-colors cursor-pointer"
                >
                  <span>
                    {filterState.selectedCategory === 'All'
                      ? 'All 15 Categories'
                      : filterState.selectedCategory}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-stone-400" />
                </button>

                {isCategoryDropdownOpen && (
                  <div className="absolute top-full left-0 mt-2 w-64 bg-white border border-stone-200 rounded-xl shadow-xl z-50 py-2 max-h-96 overflow-y-auto">
                    <div className="px-3 py-1 text-[10px] font-bold text-stone-400 uppercase tracking-wider">
                      Browse Furniture Categories
                    </div>
                    <button
                      onClick={() => selectCategory('All')}
                      className={`w-full text-left px-4 py-2.5 text-xs font-medium hover:bg-stone-50 transition-colors ${
                        filterState.selectedCategory === 'All'
                          ? 'text-amber-700 font-bold bg-amber-50/50'
                          : 'text-stone-700'
                      }`}
                    >
                      All Categories
                    </button>
                    {PRODUCT_CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        onClick={() => selectCategory(cat)}
                        className={`w-full text-left px-4 py-2.5 text-xs font-medium hover:bg-stone-50 transition-colors ${
                          filterState.selectedCategory === cat
                            ? 'text-amber-700 font-bold bg-amber-50/50'
                            : 'text-stone-700'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* State/Location Filter Dropdown (Desktop) */}
              <div className="relative hidden xl:block" ref={stateContainerRef}>
                <button
                  onClick={() => {
                    setIsCategoryDropdownOpen(false);
                    setIsStateDropdownOpen(!isStateDropdownOpen);
                  }}
                  className="flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg border border-stone-200 hover:border-stone-300 text-stone-700 text-xs font-semibold bg-stone-50 hover:bg-stone-100 transition-colors cursor-pointer"
                >
                  <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                  <span>
                    {filterState.selectedState === 'All'
                      ? 'All Nigeria States'
                      : filterState.selectedState}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-stone-400" />
                </button>

                {isStateDropdownOpen && (
                  <div className="absolute top-full left-0 mt-2 w-52 bg-white border border-stone-200 rounded-xl shadow-xl z-50 py-2 max-h-80 overflow-y-auto">
                    <div className="px-3 py-1 text-[10px] font-bold text-stone-400 uppercase tracking-wider">
                      Filter by Nigerian State
                    </div>
                    <button
                      onClick={() => selectState('All')}
                      className="w-full text-left px-4 py-2.5 text-xs font-medium text-stone-700 hover:bg-stone-50"
                    >
                      All States (Nationwide)
                    </button>
                    {NIGERIAN_STATES.map((state) => (
                      <button
                        key={state}
                        onClick={() => selectState(state)}
                        className="w-full text-left px-4 py-2.5 text-xs font-medium text-stone-700 hover:bg-stone-50"
                      >
                        {state}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Desktop Search Bar */}
            <div className="flex-1 max-w-lg relative hidden md:block">
              <div className="relative">
                <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search sofas, teak beds, dining tables, vendors in Lagos or Abuja..."
                  value={filterState.searchQuery}
                  onChange={handleSearchChange}
                  className="w-full pl-10 pr-8 py-2 text-xs text-stone-800 bg-stone-100 border border-transparent rounded-full focus:bg-white focus:border-amber-600 focus:outline-none transition-all shadow-inner"
                />
                {filterState.searchQuery && (
                  <button
                    onClick={() =>
                      setFilterState((prev) => ({ ...prev, searchQuery: '' }))
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {searchSuggestions.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-1.5 bg-white border border-stone-200 rounded-xl shadow-xl z-50 overflow-hidden">
                  <div className="px-3 py-1.5 text-[10px] font-bold text-stone-400 uppercase bg-stone-50">
                    Search Suggestions
                  </div>
                  {searchSuggestions.map((item, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setFilterState((prev) => ({ ...prev, searchQuery: item }));
                        setSearchSuggestions([]);
                      }}
                      className="w-full text-left px-4 py-2.5 text-xs font-medium text-stone-700 hover:bg-stone-50 border-b border-stone-100 last:border-0 flex items-center gap-2"
                    >
                      <Search className="w-3 h-3 text-amber-600" />
                      <span>{item}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right Controls */}
            <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
              {/* Notification Bell */}
              <div className="relative" ref={notifContainerRef}>
                <motion.button
                  whileTap={{ scale: 0.92 }}
                  transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
                  onClick={() => setIsNotifOpen((prev) => !prev)}
                  className="w-11 h-11 rounded-lg text-stone-600 hover:text-stone-900 hover:bg-stone-100 relative flex items-center justify-center transition-colors cursor-pointer"
                  title="Notifications"
                  aria-label={`Notifications${unreadNotifCount > 0 ? ` (${unreadNotifCount} unread)` : ''}`}
                  aria-expanded={isNotifOpen}
                >
                  <Bell className="w-5 h-5" />
                  <AnimatePresence>
                    {unreadNotifCount > 0 && (
                      <motion.span
                        key={unreadNotifCount}
                        initial={{ scale: 0.7, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.6, opacity: 0 }}
                        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                        className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 bg-amber-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center tabular-nums"
                      >
                        {unreadNotifCount}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>

                <AnimatePresence>
                  {isNotifOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.98 }}
                      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                      className="fixed inset-x-3 top-28 sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-96 bg-white border border-stone-200 rounded-2xl shadow-2xl z-50 overflow-hidden"
                    >
                      <div className="p-3.5 bg-stone-900 text-white flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-bold text-xs truncate">
                            Platform Notifications
                          </span>
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-stone-800 text-amber-300 tabular-nums shrink-0">
                            {unreadNotifCount > 0 ? `${unreadNotifCount} unread` : 'All read'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {unreadNotifCount > 0 && (
                            <button
                              type="button"
                              onClick={markAllNotificationsAsRead}
                              className="text-[10px] font-bold text-emerald-300 hover:text-emerald-200 bg-stone-800 hover:bg-stone-700 px-2.5 py-1 rounded-md flex items-center gap-1 transition-colors cursor-pointer"
                            >
                              <CheckCheck className="w-3 h-3" />
                              <span>Mark all read</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setIsNotifOpen(false)}
                            className="p-1 text-stone-300 hover:text-white sm:hidden cursor-pointer"
                            aria-label="Close notifications"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <div className="max-h-80 overflow-y-auto divide-y divide-stone-100">
                        {notifications.length === 0 ? (
                          <div className="p-6 text-center text-xs text-stone-500">
                            No notifications yet.
                          </div>
                        ) : (
                          notifications.map((notif) => (
                            <button
                              key={notif.id}
                              type="button"
                              onClick={() => markNotificationAsRead(notif.id)}
                              className={`w-full text-left p-3.5 transition-colors cursor-pointer block ${
                                notif.read
                                  ? 'bg-white hover:bg-stone-50'
                                  : 'bg-amber-50/70 hover:bg-amber-50'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-center gap-2 min-w-0">
                                  {!notif.read && (
                                    <span
                                      className="w-2 h-2 rounded-full bg-amber-600 shrink-0"
                                      aria-label="Unread"
                                    />
                                  )}
                                  <span
                                    className={`text-xs truncate ${
                                      notif.read
                                        ? 'font-semibold text-stone-700'
                                        : 'font-bold text-stone-900'
                                    }`}
                                  >
                                    {notif.title}
                                  </span>
                                </div>
                                <span className="text-[10px] text-stone-400 shrink-0 tabular-nums">
                                  {notif.time}
                                </span>
                              </div>
                              <p
                                className={`text-xs mt-1 leading-relaxed ${
                                  notif.read ? 'text-stone-500' : 'text-stone-700'
                                }`}
                              >
                                {notif.message}
                              </p>
                              <div className="mt-2 flex items-center justify-between gap-2">
                                <span className="text-[10px] uppercase font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                                  {notif.channel}
                                </span>
                                <span
                                  className={`text-[10px] font-semibold ${
                                    notif.read ? 'text-stone-400' : 'text-amber-700'
                                  }`}
                                >
                                  {notif.read ? 'Read' : 'Tap to mark read'}
                                </span>
                              </div>
                            </button>
                          ))
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* My Orders Button */}
              <button
                onClick={openOrdersModal}
                className="w-11 h-11 rounded-lg text-stone-600 hover:text-stone-900 hover:bg-stone-100 relative transition-colors hidden sm:flex items-center justify-center cursor-pointer"
                title="My Orders & Escrow Tracking"
                aria-label="My Orders and Escrow Tracking"
              >
                <PackageCheck className="w-5 h-5" />
                {orders.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 bg-emerald-700 text-white text-[10px] font-bold rounded-full flex items-center justify-center tabular-nums">
                    {orders.length}
                  </span>
                )}
              </button>

              {/* Wishlist Button */}
              <button
                onClick={onOpenWishlist}
                className="w-11 h-11 rounded-lg text-stone-600 hover:text-stone-900 hover:bg-stone-100 relative transition-colors hidden sm:flex items-center justify-center cursor-pointer"
                title="Saved Wishlist"
                aria-label="Saved Wishlist"
              >
                <Heart className="w-5 h-5" />
                {wishlist.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-stone-900 text-white text-[10px] font-bold rounded-full flex items-center justify-center tabular-nums">
                    {wishlist.length}
                  </span>
                )}
              </button>

              {/* Cart Button with Naira Total */}
              <button
                onClick={onOpenCart}
                className="flex items-center gap-2 px-3 sm:px-3.5 min-h-[44px] rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-semibold text-xs transition-colors shadow-xs cursor-pointer"
                aria-label="Open Cart"
              >
                <div className="relative">
                  <ShoppingCart className="w-4 h-4 text-emerald-400" />
                  {totalCartItems > 0 && (
                    <span className="absolute -top-2 -right-2.5 w-4 h-4 bg-amber-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center tabular-nums">
                      {totalCartItems}
                    </span>
                  )}
                </div>
                <span className="hidden sm:inline font-bold tabular-nums">
                  {cart.length > 0 ? formatNaira(cartSubtotal) : 'Cart'}
                </span>
              </button>

              {/* Auth / Account Profile Button (Desktop / Tablet) */}
              <div className="hidden sm:flex items-center border-l border-stone-200 pl-2">
                <button
                  onClick={() => openAuthModal(activeRole)}
                  className="flex items-center gap-2 px-3 min-h-[44px] rounded-lg border border-stone-200 hover:border-amber-600 text-stone-800 text-xs font-semibold bg-white hover:bg-amber-50/50 transition-colors cursor-pointer"
                >
                  <User className="w-4 h-4 text-amber-700" />
                  <span className="hidden lg:inline">
                    {portalSession
                      ? portalSession.displayName
                      : activeRole === 'delivery'
                      ? 'Dispatch Desk'
                      : 'Sign In / Sell'}
                  </span>
                </button>
              </div>

              {/* Mobile Menu Toggle Button (44x44px touch target) */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="w-11 h-11 rounded-lg text-stone-700 hover:bg-stone-100 flex items-center justify-center md:hidden cursor-pointer"
                aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
              >
                {isMobileMenuOpen ? (
                  <X className="w-5 h-5" />
                ) : (
                  <Menu className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Drawer Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-stone-200 px-4 py-4 space-y-4 max-h-[82vh] overflow-y-auto shadow-xl">
            {/* Mobile Search */}
            <div className="relative">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search sofas, beds, workshops in Nigeria..."
                value={filterState.searchQuery}
                onChange={handleSearchChange}
                className="w-full pl-10 pr-9 min-h-[44px] text-base text-stone-800 bg-stone-100 border border-stone-200 rounded-xl focus:bg-white focus:border-amber-600 focus:outline-none"
              />
              {filterState.searchQuery && (
                <button
                  onClick={() =>
                    setFilterState((prev) => ({ ...prev, searchQuery: '' }))
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-500 p-1"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Quick Actions: Orders + Wishlist + Account */}
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  openOrdersModal();
                }}
                className="min-h-[44px] px-2.5 rounded-xl bg-stone-100 text-stone-800 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <PackageCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>Orders ({orders.length})</span>
              </button>
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onOpenWishlist();
                }}
                className="min-h-[44px] px-2.5 rounded-xl bg-stone-100 text-stone-800 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Heart className="w-4 h-4 text-red-600 shrink-0" />
                <span>Saved ({wishlist.length})</span>
              </button>
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  openAuthModal(activeRole);
                }}
                className="min-h-[44px] px-2.5 rounded-xl bg-stone-100 text-stone-800 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <User className="w-4 h-4 text-amber-700 shrink-0" />
                <span>{portalSession ? 'Account' : 'Sign In'}</span>
              </button>
            </div>

            {/* Mobile Category & State Selectors */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-stone-200 pt-3">
              <div>
                <label className="block text-[11px] font-bold text-stone-400 uppercase mb-1">
                  Furniture Category
                </label>
                <select
                  value={filterState.selectedCategory}
                  onChange={(e) => {
                    selectCategory(e.target.value as ProductCategory | 'All');
                    setActiveRole('customer');
                  }}
                  className="w-full min-h-[44px] px-3 rounded-xl bg-stone-100 border border-stone-200 text-base sm:text-xs font-semibold text-stone-800"
                >
                  <option value="All">All 15 Categories</option>
                  {PRODUCT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-stone-400 uppercase mb-1">
                  Nigerian State
                </label>
                <select
                  value={filterState.selectedState}
                  onChange={(e) => {
                    selectState(e.target.value as NigerianState | 'All');
                    setActiveRole('customer');
                  }}
                  className="w-full min-h-[44px] px-3 rounded-xl bg-stone-100 border border-stone-200 text-base sm:text-xs font-semibold text-stone-800"
                >
                  <option value="All">All States (Nationwide)</option>
                  {NIGERIAN_STATES.map((state) => (
                    <option key={state} value={state}>
                      {state} State
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Switch Portal Role */}
            <div className="border-t border-stone-200 pt-3">
              <div className="font-bold text-[11px] text-stone-400 uppercase mb-2">
                Switch Portal Role
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    setActiveRole('customer');
                    setIsMobileMenuOpen(false);
                  }}
                  className={`min-h-[44px] px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 ${
                    activeRole === 'customer'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-stone-100 text-stone-800'
                  }`}
                >
                  <User className="w-3.5 h-3.5" />
                  <span>Customer</span>
                </button>
                <button
                  onClick={() => {
                    setActiveRole('vendor');
                    setIsMobileMenuOpen(false);
                  }}
                  className={`min-h-[44px] px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 ${
                    activeRole === 'vendor'
                      ? 'bg-amber-600 text-white'
                      : 'bg-stone-100 text-stone-800'
                  }`}
                >
                  {portalSession?.role === 'vendor' ? (
                    <Store className="w-3.5 h-3.5" />
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-amber-700" />
                  )}
                  <span>Vendor HQ</span>
                </button>
                <button
                  onClick={() => {
                    setActiveRole('admin');
                    setIsMobileMenuOpen(false);
                  }}
                  className={`min-h-[44px] px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 ${
                    activeRole === 'admin'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-stone-100 text-stone-800'
                  }`}
                >
                  {portalSession?.role === 'admin' ? (
                    <ShieldAlert className="w-3.5 h-3.5" />
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-indigo-700" />
                  )}
                  <span>Admin Room</span>
                </button>
                <button
                  onClick={() => {
                    setActiveRole('delivery');
                    setIsMobileMenuOpen(false);
                  }}
                  className={`min-h-[44px] px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 ${
                    activeRole === 'delivery'
                      ? 'bg-blue-600 text-white'
                      : 'bg-stone-100 text-stone-800'
                  }`}
                >
                  <Truck className="w-3.5 h-3.5" />
                  <span>Logistics</span>
                </button>
              </div>
              {portalSession && (
                <button
                  onClick={() => {
                    logoutPortal();
                    setIsMobileMenuOpen(false);
                  }}
                  className="mt-2 w-full min-h-[44px] rounded-xl bg-stone-200 text-stone-800 font-bold text-xs flex items-center justify-center gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out ({portalSession.role.toUpperCase()})</span>
                </button>
              )}
            </div>

            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                openEscrowSimulator();
              }}
              className="w-full min-h-[44px] rounded-xl bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>How HFBG Escrow Works</span>
            </button>
          </div>
        )}
      </header>
    </>
  );
};
