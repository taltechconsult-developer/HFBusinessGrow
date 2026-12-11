import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import {
  FurnitureProduct,
  Order,
  OrderItem,
  ProductCategory,
  ProductReview,
  UserRole,
  VendorProfile,
  NigerianState,
  FilterState,
  NotificationItem,
  PortalSession,
  PortalAuthStatus,
} from '../types/marketplace';
import {
  MOCK_PRODUCTS,
  MOCK_VENDORS,
  MOCK_ORDERS,
  MOCK_NOTIFICATIONS,
  SUBSCRIPTION_PLANS,
  HFBG_HERO_IMAGE,
  HFBG_SOFA_IMAGE,
} from '../data/mockData';
import confetti from 'canvas-confetti';

interface MarketplaceContextType {
  activeRole: UserRole;
  setActiveRole: (role: UserRole) => void;
  products: FurnitureProduct[];
  vendors: VendorProfile[];
  orders: Order[];
  cart: OrderItem[];
  wishlist: string[];
  filterState: FilterState;
  setFilterState: React.Dispatch<React.SetStateAction<FilterState>>;
  notifications: NotificationItem[];
  currentVendorId: string;
  setCurrentVendorId: (id: string) => void;
  // Cart Actions
  addToCart: (product: FurnitureProduct, color?: string, quantity?: number) => void;
  removeFromCart: (productId: string, color?: string) => void;
  updateCartQuantity: (productId: string, colorOrQuantity: string | number, maybeQuantity?: number) => void;
  clearCart: () => void;
  cartSubtotal: number;
  // Wishlist Actions
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  // Product & Vendor Actions
  addProduct: (productData: Omit<FurnitureProduct, 'id' | 'createdAt'>) => void;
  updateProduct: (id: string, updated: Partial<FurnitureProduct>) => void;
  deleteProduct: (id: string) => void;
  approveVendorCac: (vendorId: string) => void;
  updateVendorSubscription: (
    vendorId: string,
    planId: 'basic' | 'silver' | 'gold' | 'premium'
  ) => void;
  // Order & Escrow Actions
  placeOrder: (
    address: Order['deliveryAddress'],
    paymentMethod: Order['paymentMethod'] | 'paystack' | 'flutterwave' | 'bank_transfer',
    notes?: string,
    customerInfo?: { name?: string; email?: string; phone?: string }
  ) => Order;
  updateOrderStatus: (orderId: string, status: Order['status'], proofUrl?: string) => void;
  confirmDeliveryAndReleaseEscrow: (orderId: string) => void;
  requestOrderRefund: (orderId: string, reason: string) => void;
  // UI & Helpers
  formatNaira: (amount?: number | null) => string;
  calculateDeliveryFee: (state: NigerianState) => number;
  filteredProducts: FurnitureProduct[];
  isAuthModalOpen: boolean;
  authModalRole: UserRole;
  openAuthModal: (role?: UserRole) => void;
  closeAuthModal: () => void;
  isEscrowSimulatorOpen: boolean;
  openEscrowSimulator: () => void;
  closeEscrowSimulator: () => void;
  isOrdersModalOpen: boolean;
  openOrdersModal: () => void;
  closeOrdersModal: () => void;
  policyModalType: 'escrow' | 'refund' | null;
  openPolicyModal: (type: 'escrow' | 'refund') => void;
  closePolicyModal: () => void;
  toasts: Array<{
    id: string;
    title: string;
    message?: string;
    variant: 'success' | 'info' | 'warning';
    actionLabel?: string;
    actionType?: 'cart' | 'orders' | 'wishlist';
  }>;
  dismissToast: (id: string) => void;
  addNotification: (
    title: string,
    message: string,
    type: NotificationItem['type'],
    channel?: NotificationItem['channel']
  ) => void;
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  addProductReview: (
    productId: string,
    review: Omit<ProductReview, 'id' | 'date' | 'verifiedPurchase'>
  ) => void;
  verifyVendorCac: (vendorId: string) => void;
  cartTotal: number;
  createOrderFromCart: (
    deliveryAddress: Order['deliveryAddress'],
    paymentMethod: Order['paymentMethod'] | 'paystack' | 'flutterwave' | 'bank_transfer',
    notes?: string,
    customerInfo?: { name?: string; email?: string; phone?: string }
  ) => Order;
  simulateEscrowAdvance: (orderId: string, targetStatus?: Order['status']) => void;
  subscriptionPlans: Array<{
    id: 'basic' | 'silver' | 'gold' | 'premium';
    name: string;
    priceNaira: number;
    commissionRate: number;
    maxProducts: number | string;
    features: string[];
  }>;
  isAuthenticated: boolean;
  setIsAuthenticated: (val: boolean) => void;
  currentUser: any;
  setCurrentUser: (user: any) => void;
  addVendor: (vendor: Partial<VendorProfile>) => VendorProfile;
  portalSession: PortalSession | null;
  authStatus: PortalAuthStatus;
  refreshAuthStatus: () => Promise<void>;
  loginPortal: (
    role: 'admin' | 'vendor',
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string }>;
  setupPortal: (
    role: 'admin' | 'vendor',
    email: string,
    password: string,
    displayName?: string
  ) => Promise<{ ok: boolean; error?: string }>;
  registerVendorAccount: (payload: {
    businessName: string;
    email: string;
    password: string;
    vendorId: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  logoutPortal: () => void;
}

const MarketplaceContext = createContext<MarketplaceContextType | undefined>(undefined);

const PORTAL_SESSION_KEY = 'hfbg_ng_portal_session';
const WISHLIST_STORAGE_KEY = 'hfbg_ng_wishlist';
const ORDERS_STORAGE_KEY = 'hfbg_ng_orders';
const READ_NOTIFS_STORAGE_KEY = 'hfbg_ng_read_notifs';

export const MarketplaceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeRole, setActiveRole] = useState<UserRole>('customer');
  const [products, setProducts] = useState<FurnitureProduct[]>(MOCK_PRODUCTS);
  const [vendors, setVendors] = useState<VendorProfile[]>(MOCK_VENDORS);
  const [orders, setOrders] = useState<Order[]>(() => {
    try {
      const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fallback to mock orders
    }
    return MOCK_ORDERS;
  });
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed.filter((id) => typeof id === 'string');
      }
    } catch {
      // fallback to defaults
    }
    return ['prod-101', 'prod-103'];
  });
  const [currentVendorId, setCurrentVendorId] = useState<string>('v1');
  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    try {
      const savedRead = localStorage.getItem(READ_NOTIFS_STORAGE_KEY);
      const readSet = new Set<string>(
        savedRead ? (JSON.parse(savedRead) as string[]) : []
      );
      return MOCK_NOTIFICATIONS.map((n) =>
        readSet.has(n.id) ? { ...n, read: true } : n
      );
    } catch {
      return MOCK_NOTIFICATIONS;
    }
  });

  const [filterState, setFilterState] = useState<FilterState>({
    searchQuery: '',
    selectedCategory: 'All',
    selectedState: 'All',
    minPrice: 0,
    maxPrice: 3000000,
    inStockOnly: false,
    verifiedVendorOnly: false,
    sortBy: 'featured',
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalRole, setAuthModalRole] = useState<UserRole>('customer');
  const [isEscrowSimulatorOpen, setIsEscrowSimulatorOpen] = useState(false);
  const [isOrdersModalOpen, setIsOrdersModalOpen] = useState(false);
  const [policyModalType, setPolicyModalType] = useState<'escrow' | 'refund' | null>(null);
  const [toasts, setToasts] = useState<MarketplaceContextType['toasts']>([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [portalSession, setPortalSession] = useState<PortalSession | null>(() => {
    try {
      const saved = localStorage.getItem(PORTAL_SESSION_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as PortalSession;
        if (parsed && parsed.token && (parsed.role === 'admin' || parsed.role === 'vendor')) {
          return parsed;
        }
      }
    } catch {
      // ignore storage errors
    }
    return null;
  });
  const [authStatus, setAuthStatus] = useState<PortalAuthStatus>({
    adminConfigured: false,
    vendorConfigured: false,
    loading: true,
  });
  const [currentUser, setCurrentUser] = useState<any>({
    id: 'cust-guest',
    name: '',
    email: '',
    phone: '',
    role: 'customer',
  });

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (
      title: string,
      message?: string,
      variant: 'success' | 'info' | 'warning' = 'success',
      actionLabel?: string,
      actionType?: 'cart' | 'orders' | 'wishlist'
    ) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, title, message, variant, actionLabel, actionType }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const refreshAuthStatus = async () => {
    try {
      const res = await fetch('/api/auth/status', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setAuthStatus({
          adminConfigured: Boolean(data.adminConfigured),
          vendorConfigured: Boolean(data.vendorConfigured),
          adminViaEnv: Boolean(data.adminViaEnv),
          vendorViaEnv: Boolean(data.vendorViaEnv),
          adminCustomEmail: Boolean(data.adminCustomEmail),
          vendorCustomEmail: Boolean(data.vendorCustomEmail),
          loading: false,
        });
        return;
      }
    } catch {
      // ignore network error in offline fallback
    }
    setAuthStatus((prev) => ({ ...prev, loading: false }));
  };

  useEffect(() => {
    refreshAuthStatus();
    // Revalidate saved portal session token with backend if present
    if (portalSession?.token) {
      fetch('/api/auth/session', {
        headers: { Authorization: `Bearer ${portalSession.token}` },
      })
        .then((res) => {
          if (res.status === 401) {
            setPortalSession(null);
            localStorage.removeItem(PORTAL_SESSION_KEY);
            return null;
          }
          return res.ok ? res.json() : null;
        })
        .then((data) => {
          if (data?.authenticated && data.user) {
            setIsAuthenticated(true);
            if (data.user.vendorId) {
              setCurrentVendorId(data.user.vendorId);
            }
          }
        })
        .catch(() => {
          // keep cached session if server temporarily unreachable
        });
    }
  }, []);

  useEffect(() => {
    try {
      if (portalSession) {
        localStorage.setItem(PORTAL_SESSION_KEY, JSON.stringify(portalSession));
      } else {
        localStorage.removeItem(PORTAL_SESSION_KEY);
      }
    } catch {
      // ignore
    }
  }, [portalSession]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist]);

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // ignore
    }
  }, [orders]);

  useEffect(() => {
    try {
      const readIds = notifications.filter((n) => n.read).map((n) => n.id);
      localStorage.setItem(READ_NOTIFS_STORAGE_KEY, JSON.stringify(readIds));
    } catch {
      // ignore
    }
  }, [notifications]);

  const setActiveRoleGuarded = (role: UserRole) => {
    if ((role === 'admin' || role === 'vendor') && portalSession?.role !== role) {
      setAuthModalRole(role);
      setIsAuthModalOpen(true);
      return;
    }
    setActiveRole(role);
  };

  const loginPortal = async (
    role: 'admin' | 'vendor',
    email: string,
    password: string
  ): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, email, password }),
      });
      const data = await res.json();
      if (!res.ok || !data.token) {
        return { ok: false, error: data.error || 'Authentication failed.' };
      }
      const nextSession: PortalSession = {
        token: data.token,
        role: data.user.role,
        email: data.user.email,
        displayName: data.user.displayName,
        vendorId: data.user.vendorId,
      };
      setPortalSession(nextSession);
      if (nextSession.vendorId) {
        setCurrentVendorId(nextSession.vendorId);
      }
      setIsAuthenticated(true);
      setActiveRole(role);
      await refreshAuthStatus();
      return { ok: true };
    } catch {
      return { ok: false, error: 'Unable to reach authentication server.' };
    }
  };

  const setupPortal = async (
    role: 'admin' | 'vendor',
    email: string,
    password: string,
    displayName?: string
  ): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/auth/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, email, password, displayName }),
      });
      const data = await res.json();
      if (!res.ok || !data.token) {
        await refreshAuthStatus();
        return { ok: false, error: data.error || 'Portal setup failed.' };
      }
      const nextSession: PortalSession = {
        token: data.token,
        role: data.user.role,
        email: data.user.email,
        displayName: data.user.displayName,
        vendorId: data.user.vendorId,
      };
      setPortalSession(nextSession);
      if (nextSession.vendorId) {
        setCurrentVendorId(nextSession.vendorId);
      }
      setIsAuthenticated(true);
      setActiveRole(role);
      await refreshAuthStatus();
      return { ok: true };
    } catch {
      return { ok: false, error: 'Unable to reach authentication server.' };
    }
  };

  const registerVendorAccount = async (payload: {
    businessName: string;
    email: string;
    password: string;
    vendorId: string;
  }): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/auth/register-vendor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.token) {
        return { ok: false, error: data.error || 'Vendor account registration failed.' };
      }
      const nextSession: PortalSession = {
        token: data.token,
        role: 'vendor',
        email: data.user.email,
        displayName: data.user.displayName,
        vendorId: data.user.vendorId,
      };
      setPortalSession(nextSession);
      if (nextSession.vendorId) {
        setCurrentVendorId(nextSession.vendorId);
      }
      setIsAuthenticated(true);
      await refreshAuthStatus();
      return { ok: true };
    } catch {
      return { ok: false, error: 'Unable to reach authentication server.' };
    }
  };

  const logoutPortal = () => {
    setPortalSession(null);
    setActiveRole('customer');
    addNotification(
      'Signed Out of Restricted Portal',
      'Returned safely to the public HFBG Customer Showroom.',
      'system',
      'in_app'
    );
  };

  // Load cart from localStorage if available
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem('hfbg_ng_cart') || localStorage.getItem('aura_ng_cart');
      if (savedCart) {
        const parsed = JSON.parse(savedCart);
        if (Array.isArray(parsed)) {
          setCart(
            parsed.filter(
              (item) =>
                item &&
                typeof item === 'object' &&
                typeof item.productId === 'string' &&
                typeof item.price === 'number' &&
                typeof item.quantity === 'number'
            )
          );
        }
      }
    } catch (e) {
      console.error('Error loading cart:', e);
    }
  }, []);

  // Save cart to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('hfbg_ng_cart', JSON.stringify(cart));
    } catch (e) {
      console.error('Error saving cart:', e);
    }
  }, [cart]);

  const formatNaira = (amount?: number | null): string => {
    const val = typeof amount === 'number' && !isNaN(amount) ? amount : Number(amount || 0);
    return `₦${(val || 0).toLocaleString('en-NG')}`;
  };

  const calculateDeliveryFee = (state: NigerianState): number => {
    if (state === 'Lagos') return 15000;
    if (state === 'Abuja FCT' || state === 'Abuja' || state === 'FCT') return 25000;
    if (state === 'Oyo' || state === 'Ogun') return 20000;
    if (state === 'Rivers' || state === 'Edo' || state === 'Delta') return 35000;
    return 45000; // Northern or far inter-state delivery
  };

  const addNotification = (
    title: string,
    message: string,
    type: NotificationItem['type'],
    channel: NotificationItem['channel'] = 'whatsapp'
  ) => {
    const newNotif: NotificationItem = {
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title,
      message,
      time: 'Just now',
      read: false,
      type,
      channel,
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id && !n.read ? { ...n, read: true } : n))
    );
  };

  const markAllNotificationsAsRead = () => {
    setNotifications((prev) =>
      prev.map((n) => (n.read ? n : { ...n, read: true }))
    );
  };

  const addToCart = (product: FurnitureProduct, color?: string, quantity = 1) => {
    const selectedColor = color || product.colours[0] || 'Default';
    const price = product.discountPrice || product.price;

    setCart((prev) => {
      const existingIdx = prev.findIndex(
        (item) => item.productId === product.id && item.selectedColor === selectedColor
      );
      if (existingIdx > -1) {
        const updated = [...prev];
        updated[existingIdx].quantity += quantity;
        return updated;
      } else {
        return [
          ...prev,
          {
            productId: product.id,
            productName: product.name,
            productImage: product.images[0],
            price,
            quantity,
            selectedColor,
            vendorId: product.vendorId,
            vendorName: product.vendorName,
          },
        ];
      }
    });

    addNotification(
      'Item Added to Cart',
      `${product.name} (${selectedColor}) was added to your HFBG showroom cart.`,
      'order',
      'in_app'
    );
    showToast(
      'Added to Escrow Cart',
      `${product.name} (${selectedColor})`,
      'success',
      'View Cart',
      'cart'
    );
  };

  const removeFromCart = (productId: string, color?: string) => {
    setCart((prev) =>
      prev.filter((item) => {
        if (color) {
          return !(item.productId === productId && item.selectedColor === color);
        }
        return item.productId !== productId;
      })
    );
  };

  const updateCartQuantity = (productId: string, colorOrQuantity: string | number, maybeQuantity?: number) => {
    const color = typeof colorOrQuantity === 'string' ? colorOrQuantity : undefined;
    const quantity = typeof colorOrQuantity === 'number' ? colorOrQuantity : (maybeQuantity ?? 1);

    if (quantity <= 0) {
      removeFromCart(productId, color);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId && (!color || item.selectedColor === color)
          ? { ...item, quantity }
          : item
      )
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  const cartSubtotal = useMemo(() => {
    return cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  }, [cart]);

  const toggleWishlist = (productId: string) => {
    const exists = wishlist.includes(productId);
    setWishlist((prev) =>
      exists ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
    const prod = products.find((p) => p.id === productId);
    showToast(
      exists ? 'Removed from Wishlist' : 'Saved to Wishlist',
      prod?.name,
      'info',
      exists ? undefined : 'View Wishlist',
      exists ? undefined : 'wishlist'
    );
  };

  const isInWishlist = (productId: string) => {
    return wishlist.includes(productId);
  };

  // Product Actions
  const addProduct = (productData: Omit<FurnitureProduct, 'id' | 'createdAt'>) => {
    const newProduct: FurnitureProduct = {
      ...productData,
      id: `prod-${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0],
    };
    setProducts((prev) => [newProduct, ...prev]);
    addNotification(
      'Product Published',
      `${newProduct.name} has been published to the HFBG Marketplace showroom.`,
      'verification',
      'in_app'
    );
    showToast('Product Published', newProduct.name, 'success');
  };

  const updateProduct = (id: string, updated: Partial<FurnitureProduct>) => {
    setProducts((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updated } : item))
    );
    showToast('Listing Updated', updated.name || 'Product details saved.', 'success');
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((item) => item.id !== id));
    showToast('Product Removed', 'Listing deleted from your workshop catalog.', 'info');
  };

  const addProductReview = (
    productId: string,
    review: Omit<ProductReview, 'id' | 'date' | 'verifiedPurchase'>
  ) => {
    const newReview: ProductReview = {
      ...review,
      id: `rev-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      verifiedPurchase: true,
    };
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        const nextReviews = [newReview, ...(p.reviews || [])];
        const nextCount = (p.reviewCount || 0) + 1;
        const avg =
          ((p.ratings || 5) * (p.reviewCount || 0) + newReview.rating) / nextCount;
        return {
          ...p,
          reviews: nextReviews,
          reviewCount: nextCount,
          ratings: Math.round(avg * 10) / 10,
        };
      })
    );
    showToast('Review Submitted', 'Thank you for sharing verified buyer feedback.', 'success');
  };

  // Vendor Actions
  const getPlanCommissionRate = (planId: 'basic' | 'silver' | 'gold' | 'premium'): number => {
    if (planId === 'premium') return 5;
    if (planId === 'gold') return 6;
    if (planId === 'silver') return 8;
    return 10;
  };

  const approveVendorCac = (vendorId: string) => {
    setVendors((prev) =>
      prev.map((v) =>
        v.id === vendorId
          ? { ...v, isCacVerified: true, cacVerified: true, isVerified: true }
          : v
      )
    );
    addNotification(
      'CAC Verification Approved',
      `Corporate Affairs Commission (CAC) verification approved for vendor #${vendorId}.`,
      'verification',
      'email'
    );
  };

  const updateVendorSubscription = (
    vendorId: string,
    planId: 'basic' | 'silver' | 'gold' | 'premium'
  ) => {
    const newRate = getPlanCommissionRate(planId);
    setVendors((prev) =>
      prev.map((v) =>
        v.id === vendorId
          ? {
              ...v,
              subscriptionTier: planId,
              subscriptionPlanId: planId,
              commissionRate: newRate,
              subscriptionExpiry: '2027-07-31',
            }
          : v
      )
    );
    addNotification(
      'Subscription Plan Upgraded',
      `Vendor #${vendorId} upgraded to ${(planId || '').toUpperCase()} Plan (${newRate}% commission rate).`,
      'subscription',
      'whatsapp'
    );
  };

  const verifyVendorCac = (vendorId: string) => {
    approveVendorCac(vendorId);
  };

  const addVendor = (newVendor: Partial<VendorProfile>): VendorProfile => {
    const plan = newVendor.subscriptionPlanId || newVendor.subscriptionTier || 'basic';
    const verified = Boolean(newVendor.cacVerified ?? newVendor.isCacVerified ?? false);
    const businessName = newVendor.businessName || newVendor.storeName || 'New Furniture Workshop';
    const v: VendorProfile = {
      id: `v-${Date.now()}`,
      businessName,
      storeName: businessName,
      ownerName: newVendor.ownerName || 'Vendor Owner',
      email: newVendor.email || 'vendor@hfbg.ng',
      phone: newVendor.phone || '+234 800 000 0000',
      address: newVendor.address || 'Lagos, Nigeria',
      city: newVendor.city || String(newVendor.state || 'Lagos'),
      state: newVendor.state || 'Lagos',
      cacNumber: newVendor.cacNumber || 'RC-000000',
      isCacVerified: verified,
      cacVerified: verified,
      isVerified: verified,
      logoUrl: newVendor.logoUrl || HFBG_SOFA_IMAGE,
      bannerUrl: newVendor.bannerUrl || HFBG_HERO_IMAGE,
      rating: 5.0,
      reviewCount: 0,
      salesCount: 0,
      subscriptionTier: plan,
      subscriptionPlanId: plan,
      commissionRate: newVendor.commissionRate ?? getPlanCommissionRate(plan),
      subscriptionExpiry: '2027-12-31',
      joinedDate: new Date().toISOString().split('T')[0],
      totalSalesCount: 0,
      totalRevenueNaira: 0,
      availableBalanceNaira: 0,
      escrowBalanceNaira: 0,
      bio: newVendor.bio || 'Quality Nigerian handcrafted furniture.',
      bankDetails: {
        bankName: 'Guaranty Trust Bank',
        accountNumber: '0123456789',
        accountName: businessName,
      },
      ...newVendor,
    };
    setVendors((prev) => [v, ...prev]);
    return v;
  };

  // Order & Escrow Flow
  const placeOrder = (
    address: Order['deliveryAddress'],
    paymentMethod: Order['paymentMethod'] | 'paystack' | 'flutterwave' | 'bank_transfer',
    notes?: string,
    customerInfo?: { name?: string; email?: string; phone?: string }
  ): Order => {
    const safeAddress: Order['deliveryAddress'] =
      typeof address === 'string'
        ? { street: address, city: 'Lagos', state: 'Lagos' }
        : address;
    const deliveryFee = calculateDeliveryFee(safeAddress.state);
    const totalAmount = cartSubtotal + deliveryFee;

    const normalizedPaymentMethod: Order['paymentMethod'] =
      paymentMethod === 'paystack'
        ? 'paystack_escrow'
        : paymentMethod === 'flutterwave'
        ? 'flutterwave_escrow'
        : paymentMethod === 'bank_transfer'
        ? 'bank_transfer_escrow'
        : paymentMethod;

    // Determine commission rate based on the first vendor's tier
    const primaryVendorId = cart[0]?.vendorId || 'v1';
    const vendorProfile = vendors.find((v) => v.id === primaryVendorId);
    let commissionRate = 0.08; // default silver
    if (vendorProfile?.subscriptionTier === 'gold') commissionRate = 0.06;
    if (vendorProfile?.subscriptionTier === 'premium') commissionRate = 0.05;
    if (vendorProfile?.subscriptionTier === 'basic') commissionRate = 0.1;

    const commissionAmount = Math.round(cartSubtotal * commissionRate);
    const vendorPayoutAmount = cartSubtotal - commissionAmount;
    const primaryVendorName =
      vendorProfile?.businessName || cart[0]?.vendorName || 'Lagos Luxury Woodworks Ltd';

    const newOrder: Order = {
      id: `ord-${Math.floor(1000 + Math.random() * 9000)}`,
      orderNumber: `HFBG-NG-${Math.floor(1000 + Math.random() * 9000)}`,
      customerId: currentUser?.id || 'cust-guest',
      customerName: customerInfo?.name || currentUser?.name || 'Valued HFBG Buyer',
      customerEmail: customerInfo?.email || currentUser?.email || 'support@hfbg.ng',
      customerPhone: customerInfo?.phone || currentUser?.phone || '09036391350',
      deliveryAddress: safeAddress,
      shippingAddress: safeAddress,
      destinationState: safeAddress.state,
      vendorId: primaryVendorId,
      vendorName: primaryVendorName,
      items: [...cart],
      subtotal: cartSubtotal,
      deliveryFee,
      totalAmount,
      commissionRate,
      commissionAmount,
      vendorPayoutAmount,
      payoutAmount: vendorPayoutAmount,
      status: 'payment_held_in_escrow',
      escrowStatus: 'held_in_escrow',
      paymentMethod: normalizedPaymentMethod,
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString(),
      estimatedDeliveryDate: new Date(Date.now() + 4 * 86400000)
        .toISOString()
        .split('T')[0],
      deliveryNotes: notes,
    };

    setOrders((prev) => [newOrder, ...prev]);

    // Update vendor escrow balance
    setVendors((prev) =>
      prev.map((v) =>
        v.id === primaryVendorId
          ? {
              ...v,
              escrowBalanceNaira: v.escrowBalanceNaira + vendorPayoutAmount,
            }
          : v
      )
    );

    clearCart();

    addNotification(
      `Order Placed (${formatNaira(totalAmount)})`,
      `Your order #${newOrder.orderNumber} is locked in HFBG Escrow until delivery confirmation in ${safeAddress.state}.`,
      'escrow',
      'whatsapp'
    );
    showToast(
      'Order Placed in Escrow',
      `Order ${newOrder.orderNumber} (${formatNaira(totalAmount)})`,
      'success',
      'Track Order',
      'orders'
    );

    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
    } catch (e) {
      // ignore if canvas not supported
    }

    return newOrder;
  };

  const updateOrderStatus = (
    orderId: string,
    status: Order['status'],
    proofUrl?: string
  ) => {
    setOrders((prev) =>
      prev.map((ord) =>
        ord.id === orderId
          ? {
              ...ord,
              status,
              escrowStatus:
                status === 'escrow_released' || status === 'completed_commission_deducted'
                  ? 'released_to_vendor'
                  : status === 'refunded'
                  ? 'refunded_to_customer'
                  : ord.escrowStatus,
              updatedAt: new Date().toISOString(),
              ...(proofUrl ? { deliveryProofUrl: proofUrl } : {}),
            }
          : ord
      )
    );
    addNotification(
      'Order Status Updated',
      `Order #${orderId} status changed to ${(status || '').replace(/_/g, ' ').toUpperCase()}.`,
      'order',
      'sms'
    );
  };

  const simulateEscrowAdvance = (orderId: string, targetStatus?: Order['status']) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;
    if (targetStatus) {
      if (targetStatus === 'escrow_released' || targetStatus === 'completed_commission_deducted') {
        confirmDeliveryAndReleaseEscrow(orderId);
      } else {
        updateOrderStatus(orderId, targetStatus);
      }
      return;
    }

    if (
      order.status === 'escrow_locked' ||
      order.status === 'payment_held_in_escrow' ||
      order.status === 'vendor_processing'
    ) {
      updateOrderStatus(orderId, 'in_transit');
    } else if (
      order.status === 'in_transit' ||
      order.status === 'dispatched_in_transit'
    ) {
      updateOrderStatus(orderId, 'delivered_pending_inspection');
    } else if (
      order.status === 'delivered_pending_inspection' ||
      order.status === 'delivered_pending_confirmation'
    ) {
      confirmDeliveryAndReleaseEscrow(orderId);
    }
  };

  const confirmDeliveryAndReleaseEscrow = (orderId: string) => {
    const targetOrder = orders.find((o) => o.id === orderId);
    if (!targetOrder) return;

    setOrders((prev) =>
      prev.map((ord) =>
        ord.id === orderId
          ? {
              ...ord,
              status: 'completed_commission_deducted',
              escrowStatus: 'released_to_vendor',
              updatedAt: new Date().toISOString(),
            }
          : ord
      )
    );

    // Release escrow balance to vendor available balance
    const primaryVendorId = targetOrder.items[0]?.vendorId;
    if (primaryVendorId) {
      setVendors((prev) =>
        prev.map((v) =>
          v.id === primaryVendorId
            ? {
                ...v,
                escrowBalanceNaira: Math.max(
                  0,
                  v.escrowBalanceNaira - targetOrder.vendorPayoutAmount
                ),
                availableBalanceNaira:
                  v.availableBalanceNaira + targetOrder.vendorPayoutAmount,
                totalSalesCount: v.totalSalesCount + 1,
                totalRevenueNaira:
                  v.totalRevenueNaira + targetOrder.vendorPayoutAmount,
              }
            : v
        )
      );
    }

    addNotification(
      'Escrow Released & Commission Deducted',
      `Delivery confirmed for ${targetOrder.orderNumber}. Platform Commission (${formatNaira(
        targetOrder.commissionAmount
      )}) deducted automatically. Vendor available balance credited with ${formatNaira(
        targetOrder.vendorPayoutAmount
      )}.`,
      'escrow',
      'email'
    );
    showToast(
      'Delivery Confirmed & Escrow Released',
      `${targetOrder.orderNumber} completed cleanly.`,
      'success'
    );

    try {
      confetti({
        particleCount: 120,
        spread: 90,
        origin: { y: 0.5 },
      });
    } catch (e) {
      // ignore
    }
  };

  const requestOrderRefund = (orderId: string, reason: string) => {
    setOrders((prev) =>
      prev.map((ord) =>
        ord.id === orderId
          ? {
              ...ord,
              status: 'refund_requested',
              deliveryNotes: `Refund Requested: ${reason}`,
            }
          : ord
      )
    );
    addNotification(
      'Escrow Dispute / Refund Requested',
      `Customer opened refund dispute for order #${orderId}: "${reason}". HFBG Admin notified for mediation.`,
      'escrow',
      'email'
    );
    showToast(
      'Escrow Dispute Submitted',
      'Funds remain frozen pending HFBG Admin review.',
      'warning'
    );
  };

  const openAuthModal = (role: UserRole = 'customer') => {
    setAuthModalRole(role);
    setIsAuthModalOpen(true);
    void refreshAuthStatus();
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  const openEscrowSimulator = () => setIsEscrowSimulatorOpen(true);
  const closeEscrowSimulator = () => setIsEscrowSimulatorOpen(false);
  const openOrdersModal = () => setIsOrdersModalOpen(true);
  const closeOrdersModal = () => setIsOrdersModalOpen(false);
  const openPolicyModal = (type: 'escrow' | 'refund') => setPolicyModalType(type);
  const closePolicyModal = () => setPolicyModalType(null);

  // Filtering Products
  const filteredProducts = useMemo(() => {
    return products
      .filter((prod) => {
        // search query
        if (filterState.searchQuery.trim()) {
          const q = filterState.searchQuery.toLowerCase();
          const matchName = (prod.name || '').toLowerCase().includes(q);
          const matchDesc = (prod.description || '').toLowerCase().includes(q);
          const matchVendor = (prod.vendorName || '').toLowerCase().includes(q);
          const matchState = (prod.specifications?.originState || '').toLowerCase().includes(q);
          if (!matchName && !matchDesc && !matchVendor && !matchState) return false;
        }
        // category
        if (
          filterState.selectedCategory !== 'All' &&
          prod.category !== filterState.selectedCategory
        ) {
          return false;
        }
        // state
        if (
          filterState.selectedState !== 'All' &&
          prod.specifications?.originState !== filterState.selectedState
        ) {
          return false;
        }
        // price
        const price = prod.discountPrice || prod.price;
        if (price < filterState.minPrice || price > filterState.maxPrice) {
          return false;
        }
        // stock
        if (
          filterState.inStockOnly &&
          prod.stockStatus === 'out_of_stock'
        ) {
          return false;
        }
        // verified vendor
        if (filterState.verifiedVendorOnly && !prod.vendorCacVerified) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        const pA = a.discountPrice || a.price;
        const pB = b.discountPrice || b.price;
        if (filterState.sortBy === 'price_asc') return pA - pB;
        if (filterState.sortBy === 'price_desc') return pB - pA;
        if (filterState.sortBy === 'rating_desc') return b.ratings - a.ratings;
        if (filterState.sortBy === 'newest') {
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
        // default featured
        return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
      });
  }, [products, filterState]);

  const subscriptionPlans = SUBSCRIPTION_PLANS.map((plan) => ({
    id: plan.id,
    name: plan.name,
    priceNaira: plan.monthlyPrice,
    commissionRate: plan.commissionRatePercent,
    maxProducts: plan.productLimit,
    features: plan.features,
  }));

  return (
    <MarketplaceContext.Provider
      value={{
        activeRole,
        setActiveRole: setActiveRoleGuarded,
        products,
        vendors,
        orders,
        cart,
        wishlist,
        filterState,
        setFilterState,
        notifications,
        currentVendorId,
        setCurrentVendorId,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        cartSubtotal,
        cartTotal: cartSubtotal,
        createOrderFromCart: placeOrder,
        simulateEscrowAdvance,
        subscriptionPlans,
        isAuthenticated,
        setIsAuthenticated,
        currentUser,
        setCurrentUser,
        addVendor,
        portalSession,
        authStatus,
        refreshAuthStatus,
        loginPortal,
        setupPortal,
        registerVendorAccount,
        logoutPortal,
        verifyVendorCac,
        toggleWishlist,
        isInWishlist,
        addProduct,
        updateProduct,
        deleteProduct,
        approveVendorCac,
        updateVendorSubscription,
        placeOrder,
        updateOrderStatus,
        confirmDeliveryAndReleaseEscrow,
        requestOrderRefund,
        formatNaira,
        calculateDeliveryFee,
        filteredProducts,
        isAuthModalOpen,
        authModalRole,
        openAuthModal,
        closeAuthModal,
        isEscrowSimulatorOpen,
        openEscrowSimulator,
        closeEscrowSimulator,
        isOrdersModalOpen,
        openOrdersModal,
        closeOrdersModal,
        policyModalType,
        openPolicyModal,
        closePolicyModal,
        toasts,
        dismissToast,
        addNotification,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        addProductReview,
      }}
    >
      {children}
    </MarketplaceContext.Provider>
  );
};

export const useMarketplace = (): MarketplaceContextType => {
  const context = useContext(MarketplaceContext);
  if (!context) {
    throw new Error('useMarketplace must be used within a MarketplaceProvider');
  }
  return context;
};
