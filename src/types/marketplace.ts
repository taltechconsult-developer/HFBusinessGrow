export type UserRole = 'customer' | 'vendor' | 'admin' | 'delivery';

export type NigerianState =
  | 'Lagos'
  | 'Abuja FCT'
  | 'Abuja'
  | 'FCT'
  | 'Rivers'
  | 'Oyo'
  | 'Kano'
  | 'Enugu'
  | 'Ogun'
  | 'Edo'
  | 'Kaduna'
  | 'Anambra'
  | 'Delta'
  | 'Akwa Ibom';

export type ProductCategory =
  | 'Sofas'
  | 'Beds'
  | 'Dining Sets'
  | 'Chairs'
  | 'Tables'
  | 'Office Furniture'
  | 'Kitchen Cabinets'
  | 'Wardrobes'
  | "Children's Furniture"
  | 'Television Stands'
  | 'Shelves'
  | 'Outdoor Furniture'
  | 'Customized Furniture'
  | 'Home Decorations'
  | 'Other Categories';

export interface VendorProfile {
  id: string;
  businessName: string;
  ownerName: string;
  email: string;
  phone: string;
  address: string;
  state: NigerianState;
  cacNumber: string;
  isCacVerified: boolean;
  cacVerified?: boolean;
  cacCertificateUrl?: string;
  isVerified: boolean;
  storeName?: string;
  bio?: string;
  city?: string;
  commissionRate?: number;
  subscriptionPlanId?: 'basic' | 'silver' | 'gold' | 'premium';
  logoUrl: string;
  bannerUrl: string;
  rating: number;
  reviewCount: number;
  salesCount?: number;
  subscriptionTier: 'basic' | 'silver' | 'gold' | 'premium';
  subscriptionExpiry: string;
  createdAt?: string;
  joinedDate: string;
  totalSalesCount: number;
  totalRevenueNaira: number;
  totalSalesNaira?: number;
  availableBalanceNaira: number;
  escrowBalanceNaira: number;
  bankDetails: {
    bankName: string;
    accountNumber: string;
    accountName: string;
  };
}

export interface ProductDimensions {
  lengthCm: number;
  widthCm: number;
  heightCm: number;
  weightKg?: number;
}

export interface ProductReview {
  id: string;
  customerId: string;
  customerName: string;
  customerState: NigerianState;
  rating: number; // 1 - 5
  comment: string;
  date: string;
  verifiedPurchase: boolean;
}

export interface FurnitureProduct {
  id: string;
  name: string;
  description: string;
  price: number; // in Naira
  discountPrice?: number; // in Naira
  category: ProductCategory;
  images: string[];
  videoUrl?: string;
  colours: string[];
  dimensions: ProductDimensions;
  warrantyInfo: string;
  deliveryInfo: string;
  specifications: {
    woodType?: string;
    upholsteryMaterial?: string;
    finish?: string;
    assemblyRequired: boolean;
    originState: NigerianState;
    customizable: boolean;
    dimensions?: string;
    warranty?: string;
  };
  ratings: number;
  reviewCount: number;
  reviews: ProductReview[];
  vendorId: string;
  vendorName: string;
  vendorCacVerified: boolean;
  availableQuantity: number;
  stockStatus: 'in_stock' | 'low_stock' | 'made_to_order' | 'out_of_stock';
  isFeatured?: boolean;
  isSponsored?: boolean;
  createdAt: string;
}

export type OrderStatus =
  | 'payment_held_in_escrow'
  | 'vendor_processing'
  | 'dispatched_in_transit'
  | 'delivered_pending_confirmation'
  | 'completed_commission_deducted'
  | 'refund_requested'
  | 'refunded'
  | 'escrow_locked'
  | 'in_transit'
  | 'delivered_pending_inspection'
  | 'escrow_released'
  | 'disputed';

export interface OrderItem {
  productId: string;
  productName: string;
  productImage: string;
  price: number;
  quantity: number;
  selectedColor: string;
  selectedColour?: string;
  vendorId: string;
  vendorName: string;
  product?: FurnitureProduct;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryAddress: {
    street: string;
    city: string;
    state: NigerianState;
    nearestLandmark?: string;
  };
  shippingAddress?: {
    street: string;
    city: string;
    state: NigerianState;
    nearestLandmark?: string;
  };
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
  commissionRate: number; // e.g. 0.08 for 8%
  commissionAmount: number;
  vendorPayoutAmount: number;
  status: OrderStatus;
  escrowStatus: 'held_in_escrow' | 'released_to_vendor' | 'refunded_to_customer';
  paymentMethod: 'paystack_escrow' | 'flutterwave_escrow' | 'bank_transfer_escrow';
  createdAt: string;
  updatedAt: string;
  estimatedDeliveryDate: string;
  deliveryProofUrl?: string;
  deliveryNotes?: string;
  destinationState?: NigerianState;
  vendorId?: string;
  vendorName?: string;
  payoutAmount?: number;
}

export interface SubscriptionPlan {
  id: 'basic' | 'silver' | 'gold' | 'premium';
  name: string;
  badge: string;
  monthlyPrice: number; // 0 for Basic
  yearlyPrice: number;
  commissionRatePercent: number; // 10%, 8%, 6%, 5%
  productLimit: number | 'Unlimited';
  features: string[];
  isPopular?: boolean;
}

export interface DeliveryRoute {
  id: string;
  orderId: string;
  orderNumber: string;
  vendorName: string;
  pickupState: NigerianState;
  destinationState: NigerianState;
  destinationCity: string;
  customerName: string;
  customerPhone: string;
  itemsSummary: string;
  status: 'assigned' | 'picked_up' | 'in_transit' | 'delivered';
  estimatedArrival: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: 'order' | 'escrow' | 'verification' | 'subscription' | 'system';
  channel: 'in_app' | 'sms' | 'whatsapp' | 'email';
}

export interface FilterState {
  searchQuery: string;
  selectedCategory: ProductCategory | 'All';
  selectedState: NigerianState | 'All';
  minPrice: number;
  maxPrice: number;
  inStockOnly: boolean;
  verifiedVendorOnly: boolean;
  sortBy: 'featured' | 'price_asc' | 'price_desc' | 'rating_desc' | 'newest';
}

export type Vendor = VendorProfile;

export interface PortalSession {
  token: string;
  role: 'admin' | 'vendor';
  email: string;
  displayName: string;
  vendorId?: string;
}

export interface PortalAuthStatus {
  adminConfigured: boolean;
  vendorConfigured: boolean;
  adminViaEnv?: boolean;
  vendorViaEnv?: boolean;
  adminCustomEmail?: boolean;
  vendorCustomEmail?: boolean;
  loading: boolean;
}

