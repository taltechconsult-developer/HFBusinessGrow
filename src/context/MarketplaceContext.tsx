import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import {
  FurnitureProduct,
  Order,
  OrderItem,
  ProductCategory,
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
  addNotification: (
    title: string,
    message: string,
    type: NotificationItem['type'],
    channel?: NotificationItem['channel']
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

export const MarketplaceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeRole, setActiveRole] = useState<UserRole>('customer');
  const [products, setProducts] = useState<FurnitureProduct[]>(MOCK_PRODUCTS);
  const [vendors, setVendors] = useState<VendorProfile[]>(MOCK_VENDORS);
  const [orders, setOrders] = useState<Order[]>(MOCK_ORDERS);
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>(['prod-101', 'prod-103']);
  const [currentVendorId, setCurrentVendorId] = useState<string>('v1');
  const [notifications, setNotifications] = useState<NotificationItem[]>(MOCK_NOTIFICATIONS);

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
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [portalSession, setPortalSession] = useState<PortalSession | null>(null);
  const [authStatus, setAuthStatus] = useState<PortalAuthStatus>({
    adminConfigured: false,
    vendorConfigured: false,
    loading: true,
  });
  const [currentUser, setCurrentUser] = useState<any>({
    id: 'cust-001',
    name: 'Chinedu Okafor',
    email: 'chinedu.o@example.com',
    phone: '+234 803 000 2026',
    role: 'customer',
  });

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
  }, []);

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
      id: `notif-${Date.now()}`,
      title,
      message,
      time: 'Just now',
      read: false,
      type,
      channel,
    };
    setNotifications((prev) => [newNotif, ...prev]);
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
    setWishlist((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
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
  };

  const updateProduct = (id: string, updated: Partial<FurnitureProduct>) => {
    setProducts((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updated } : item))
    );
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((item) => item.id !== id));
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
      customerId: currentUser?.id || 'cust-1',
      customerName: customerInfo?.name || currentUser?.name || 'Chinedu Okafor',
      customerEmail: customerInfo?.email || currentUser?.email || 'chinedu.o@example.com',
      customerPhone: customerInfo?.phone || currentUser?.phone || '0803 000 2026',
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
        addNotification,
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
