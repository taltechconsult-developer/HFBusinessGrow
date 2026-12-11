import React, { useState, useEffect } from 'react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { SafeImage } from '../common/SafeImage';
import {
  Plus,
  Award,
  Trash2,
  CheckCircle2,
  LogOut,
  Pencil,
  Upload,
  X,
} from 'lucide-react';
import {
  ProductCategory,
  NigerianState,
  FurnitureProduct,
} from '../../types/marketplace';
import {
  PRODUCT_CATEGORIES,
  NIGERIAN_STATES,
  HFBG_HERO_IMAGE,
} from '../../data/mockData';

export const VendorDashboard: React.FC = () => {
  const {
    products,
    vendors,
    orders,
    addProduct,
    updateProduct,
    deleteProduct,
    formatNaira,
    subscriptionPlans,
    currentVendorId,
    updateVendorSubscription,
    logoutPortal,
  } = useMarketplace();

  const [activeTab, setActiveTab] = useState<'overview' | 'my_products' | 'add_product' | 'subscription'>(
    'overview'
  );

  // New Product Form State
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ProductCategory>('Sofas');
  const [price, setPrice] = useState('1200000');
  const [discountPrice, setDiscountPrice] = useState('');
  const [originState, setOriginState] = useState<NigerianState>('Lagos');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState(HFBG_HERO_IMAGE);
  const [woodType, setWoodType] = useState('Solid Mahogany & Teak');
  const [upholstery] = useState('Luxury Velvet');
  const [colourInput, setColourInput] = useState('Royal Blue, Emerald Green, Warm Sand');
  const [successMsg, setSuccessMsg] = useState('');
  const [uploadError, setUploadError] = useState('');

  // Edit Listing Modal State
  const [editingProduct, setEditingProduct] = useState<FurnitureProduct | null>(null);
  const [editName, setEditName] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editDiscountPrice, setEditDiscountPrice] = useState('');
  const [editStockStatus, setEditStockStatus] = useState<'in_stock' | 'made_to_order' | 'out_of_stock'>('in_stock');
  const [editDescription, setEditDescription] = useState('');
  const [editImageUrl, setEditImageUrl] = useState('');
  const [editError, setEditError] = useState('');

  useEffect(() => {
    if (!editingProduct) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setEditingProduct(null);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [editingProduct]);

  const handleImageFileSelect = (
    file: File | undefined,
    onLoaded: (dataUrl: string) => void,
    onError: (msg: string) => void
  ) => {
    if (!file) return;
    onError('');
    if (!file.type.startsWith('image/')) {
      onError('Please choose a valid JPG, PNG, or WebP image file.');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      onError('Image must be 4MB or smaller.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onLoaded(reader.result);
      }
    };
    reader.onerror = () => onError('Unable to read the selected image file.');
    reader.readAsDataURL(file);
  };

  const openEditModal = (prod: FurnitureProduct) => {
    setEditingProduct(prod);
    setEditName(prod.name);
    setEditPrice(String(prod.price));
    setEditDiscountPrice(prod.discountPrice ? String(prod.discountPrice) : '');
    setEditStockStatus(prod.stockStatus);
    setEditDescription(prod.description);
    setEditImageUrl(prod.images[0] || HFBG_HERO_IMAGE);
    setEditError('');
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    const parsedPrice = parseInt(editPrice, 10);
    const parsedDiscount = editDiscountPrice ? parseInt(editDiscountPrice, 10) : undefined;
    if (!editName.trim() || !parsedPrice || parsedPrice <= 0) {
      setEditError('Please enter a valid product title and price.');
      return;
    }
    if (parsedDiscount !== undefined && parsedDiscount >= parsedPrice) {
      setEditError('Promo price must be lower than the standard price.');
      return;
    }
    updateProduct(editingProduct.id, {
      name: editName.trim(),
      price: parsedPrice,
      discountPrice: parsedDiscount,
      stockStatus: editStockStatus,
      description: editDescription.trim() || editingProduct.description,
      images: [
        editImageUrl.trim() || editingProduct.images[0] || HFBG_HERO_IMAGE,
        ...editingProduct.images.slice(1),
      ],
    });
    setEditingProduct(null);
  };

  const vendorProducts = products.filter((p) => p.vendorId === (currentVendorId || 'v1'));
  const myVendor = vendors.find((v) => v.id === (currentVendorId || 'v1')) || vendors[0];
  const vendorPlanId = myVendor?.subscriptionPlanId || myVendor?.subscriptionTier || 'gold';
  const isCacVerified = Boolean(myVendor?.cacVerified ?? myVendor?.isCacVerified);

  const vendorOrders = orders.filter(
    (o) => o.vendorId === myVendor?.id || o.items.some((i) => i.vendorId === myVendor?.id)
  );
  const totalLockedInEscrow = vendorOrders
    .filter(
      (o) =>
        o.status === 'escrow_locked' ||
        o.status === 'payment_held_in_escrow' ||
        o.status === 'vendor_processing' ||
        o.status === 'in_transit' ||
        o.status === 'dispatched_in_transit' ||
        o.status === 'delivered_pending_inspection' ||
        o.status === 'delivered_pending_confirmation'
    )
    .reduce((sum, o) => sum + (o.payoutAmount ?? o.vendorPayoutAmount ?? 0), 0);
  const totalReleasedPayout = vendorOrders
    .filter(
      (o) => o.status === 'escrow_released' || o.status === 'completed_commission_deducted'
    )
    .reduce((sum, o) => sum + (o.payoutAmount ?? o.vendorPayoutAmount ?? 0), 0);

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !price) return;

    const newProd: FurnitureProduct = {
      id: `p-${Date.now()}`,
      name,
      category,
      price: parseInt(price, 10),
      discountPrice: discountPrice ? parseInt(discountPrice, 10) : undefined,
      description: description || 'Handcrafted Nigerian furniture with premium finish.',
      vendorId: myVendor.id,
      vendorName: myVendor.businessName,
      vendorCacVerified: isCacVerified,
      images: [imageUrl || HFBG_HERO_IMAGE],
      specifications: {
        woodType,
        upholsteryMaterial: upholstery,
        dimensions: '200cm x 90cm x 80cm',
        originState,
        warranty: '3 Years Structural Warranty',
        assemblyRequired: false,
        customizable: true,
      },
      colours: colourInput.split(',').map((c) => c.trim()).filter(Boolean),
      dimensions: { lengthCm: 200, widthCm: 90, heightCm: 80, weightKg: 45 },
      warrantyInfo: '3 Years Structural Warranty',
      deliveryInfo: 'Nationwide delivery across 36 Nigerian states & FCT',
      availableQuantity: 10,
      stockStatus: 'in_stock',
      ratings: 5.0,
      reviewCount: 1,
      reviews: [],
      createdAt: new Date().toISOString().split('T')[0],
      isFeatured: false,
      isSponsored: false,
    };

    addProduct(newProd);
    setSuccessMsg('Product successfully published to HFBG Nigeria Marketplace!');
    setName('');
    setDescription('');
    setTimeout(() => {
      setSuccessMsg('');
      setActiveTab('my_products');
    }, 1500);
  };

  return (
    <div className="bg-[#FDFCFB] min-h-screen py-6 sm:py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8">
        {/* Vendor Header Strip */}
        <div className="bg-[#2D2926] text-white rounded-3xl p-5 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5 border border-[#3D3D3D]">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="text-[11px] bg-[#C4A484] text-[#1A1A1A] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider">
                HFBG Vendor Portal
              </span>
              {isCacVerified && (
                <span className="text-[11px] bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 font-bold px-3 py-1 rounded-full flex items-center gap-1">
                  <Award className="w-3.5 h-3.5 shrink-0" />
                  <span>CAC Verified ({myVendor.cacNumber})</span>
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-4xl font-serif font-bold text-white">
              {myVendor.businessName || myVendor.storeName || 'Vendor Workshop'}
            </h1>
            <p className="text-xs text-stone-300 mt-1">
              Workshop Location: {myVendor.city || 'Lagos'}, {myVendor.state || 'Lagos'} State · Commission Tier:{' '}
              <strong className="text-[#C4A484] tabular-nums">{myVendor.commissionRate ?? 6}%</strong> (
              {vendorPlanId.toUpperCase()} PLAN)
            </p>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap gap-2.5 shrink-0">
            <button
              onClick={() => setActiveTab('add_product')}
              className="bg-[#C4A484] hover:bg-[#B38F6F] text-[#1A1A1A] px-5 min-h-[44px] rounded-2xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Upload New Product</span>
            </button>
            <button
              onClick={() => setActiveTab('subscription')}
              className="bg-white/10 hover:bg-white/20 border border-white/25 text-white px-5 min-h-[44px] rounded-2xl font-bold text-xs transition-colors cursor-pointer"
            >
              Upgrade Subscription Plan
            </button>
            <button
              onClick={logoutPortal}
              className="bg-white/10 hover:bg-white/20 border border-white/25 text-white px-4 min-h-[44px] rounded-2xl font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-[#EAE8E4] pb-3 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 sm:px-5 min-h-[44px] rounded-xl font-bold text-xs whitespace-nowrap shrink-0 transition-all cursor-pointer ${
              activeTab === 'overview'
                ? 'bg-[#2D2926] text-white shadow-md'
                : 'bg-white text-[#666] hover:bg-[#F0EEEB] border border-[#EAE8E4]'
            }`}
          >
            Escrow &amp; Revenue Overview
          </button>
          <button
            onClick={() => setActiveTab('my_products')}
            className={`px-4 sm:px-5 min-h-[44px] rounded-xl font-bold text-xs whitespace-nowrap shrink-0 transition-all cursor-pointer tabular-nums ${
              activeTab === 'my_products'
                ? 'bg-[#2D2926] text-white shadow-md'
                : 'bg-white text-[#666] hover:bg-[#F0EEEB] border border-[#EAE8E4]'
            }`}
          >
            My Products ({vendorProducts.length})
          </button>
          <button
            onClick={() => setActiveTab('add_product')}
            className={`px-4 sm:px-5 min-h-[44px] rounded-xl font-bold text-xs whitespace-nowrap shrink-0 transition-all cursor-pointer ${
              activeTab === 'add_product'
                ? 'bg-[#2D2926] text-white shadow-md'
                : 'bg-white text-[#666] hover:bg-[#F0EEEB] border border-[#EAE8E4]'
            }`}
          >
            Upload New Furniture Item
          </button>
          <button
            onClick={() => setActiveTab('subscription')}
            className={`px-4 sm:px-5 min-h-[44px] rounded-xl font-bold text-xs whitespace-nowrap shrink-0 transition-all cursor-pointer ${
              activeTab === 'subscription'
                ? 'bg-[#2D2926] text-white shadow-md'
                : 'bg-white text-[#666] hover:bg-[#F0EEEB] border border-[#EAE8E4]'
            }`}
          >
            Commission &amp; Subscription Plans
          </button>
        </div>

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#EAE8E4] shadow-xs">
                <p className="text-xs font-bold text-[#666] uppercase tracking-wider">
                  Released Payouts
                </p>
                <p className="text-2xl sm:text-3xl font-black text-emerald-800 mt-2 tabular-nums">
                  {formatNaira(totalReleasedPayout)}
                </p>
                <p className="text-[11px] text-[#666] mt-1">
                  Commission already deducted
                </p>
              </div>

              <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#EAE8E4] shadow-xs">
                <p className="text-xs font-bold text-[#666] uppercase tracking-wider">
                  Locked in CBN Escrow
                </p>
                <p className="text-2xl sm:text-3xl font-black text-amber-600 mt-2 tabular-nums">
                  {formatNaira(totalLockedInEscrow)}
                </p>
                <p className="text-[11px] text-[#666] mt-1">
                  Releases automatically on delivery confirmation
                </p>
              </div>

              <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#EAE8E4] shadow-xs">
                <p className="text-xs font-bold text-[#666] uppercase tracking-wider">
                  Active Nigerian Listings
                </p>
                <p className="text-2xl sm:text-3xl font-black text-[#2D2926] mt-2 tabular-nums">
                  {vendorProducts.length}
                </p>
                <p className="text-[11px] text-[#666] mt-1">
                  Across 15 categories
                </p>
              </div>

              <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#EAE8E4] shadow-xs">
                <p className="text-xs font-bold text-[#666] uppercase tracking-wider">
                  Workshop Rating &amp; Reviews
                </p>
                <p className="text-2xl sm:text-3xl font-black text-amber-600 mt-2 tabular-nums">
                  {myVendor.rating} ★
                </p>
                <p className="text-[11px] text-[#666] mt-1">
                  100% verified buyer reviews
                </p>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#EAE8E4]">
              <h3 className="font-serif font-bold text-lg text-[#2D2926] mb-4">
                Recent Escrow Orders for {myVendor.businessName}
              </h3>
              <div className="divide-y divide-[#EAE8E4]">
                {vendorOrders.length === 0 ? (
                  <p className="text-xs text-[#666] py-4">No orders currently assigned to this vendor ID.</p>
                ) : (
                  vendorOrders.map((order) => {
                    const isReleased =
                      order.status === 'escrow_released' ||
                      order.status === 'completed_commission_deducted';
                    const isInTransit =
                      order.status === 'in_transit' ||
                      order.status === 'dispatched_in_transit';
                    const payout = order.payoutAmount ?? order.vendorPayoutAmount;
                    const destState =
                      order.destinationState || order.deliveryAddress?.state || 'Lagos';
                    return (
                      <div
                        key={order.id}
                        className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-bold text-[#2D2926] tabular-nums">
                              {order.orderNumber || order.id}
                            </span>
                            <span
                              className={`text-[10px] px-2 py-0.5 rounded font-extrabold uppercase ${
                                isReleased
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : isInTransit
                                  ? 'bg-blue-100 text-blue-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {(order.status || '').replace(/_/g, ' ')}
                            </span>
                          </div>
                          <p className="text-xs font-bold text-[#2D2926] mt-1">
                            {order.items[0]?.productName || 'Furniture Order'} ({order.items[0]?.quantity || 1} unit)
                          </p>
                          <p className="text-xs text-[#666]">
                            Customer: {order.customerName} · Destination: {destState} State
                          </p>
                        </div>

                        <div className="text-left sm:text-right shrink-0">
                          <p className="text-sm font-black text-emerald-800 tabular-nums">
                            Net Payout: {formatNaira(payout)}
                          </p>
                          <p className="text-[11px] text-[#666] tabular-nums">
                            Order Total: {formatNaira(order.totalAmount)} (Commission: -{formatNaira(order.commissionAmount)})
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: MY PRODUCTS */}
        {activeTab === 'my_products' && (
          <div className="space-y-6">
            <div className="flex flex-wrap justify-between items-center gap-3">
              <h3 className="font-serif font-bold text-xl text-[#2D2926]">
                Your Workshop Product Catalog
              </h3>
              <button
                onClick={() => setActiveTab('add_product')}
                className="bg-[#2D2926] hover:bg-[#1A1A1A] text-white px-4 min-h-[44px] rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Product</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {vendorProducts.map((prod) => (
                <div
                  key={prod.id}
                  className="bg-white rounded-3xl border border-[#EAE8E4] p-5 flex flex-col justify-between shadow-xs"
                >
                  <div>
                    <div className="aspect-4/3 rounded-2xl overflow-hidden bg-[#F0EEEB] mb-4 relative">
                      <SafeImage
                        src={prod.images[0]}
                        alt={prod.name}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-2.5 left-2.5 bg-stone-900/85 text-white text-[10px] font-bold px-2.5 py-1 rounded-full">
                        {prod.category}
                      </span>
                    </div>

                    <h4 className="font-serif font-bold text-base text-[#2D2926] line-clamp-1">
                      {prod.name}
                    </h4>
                    <p className="text-xs font-extrabold text-[#9A7A58] mt-1 tabular-nums">
                      {formatNaira(prod.discountPrice || prod.price)}
                    </p>
                    <p className="text-xs text-[#666] mt-2 line-clamp-2">
                      {prod.description}
                    </p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-[#EAE8E4] flex items-center justify-between gap-2">
                    <span
                      className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                        prod.stockStatus === 'out_of_stock'
                          ? 'bg-red-100 text-red-700'
                          : prod.stockStatus === 'made_to_order'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {prod.stockStatus === 'in_stock'
                        ? 'In Stock'
                        : prod.stockStatus === 'made_to_order'
                        ? 'Made to Order'
                        : 'Out of Stock'}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEditModal(prod)}
                        className="w-11 h-11 rounded-xl text-stone-600 hover:text-[#2D2926] hover:bg-[#F0EEEB] flex items-center justify-center transition-colors cursor-pointer"
                        title="Edit Listing"
                        aria-label="Edit Listing"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => deleteProduct(prod.id)}
                        className="w-11 h-11 rounded-xl text-stone-500 hover:text-red-600 hover:bg-red-50 flex items-center justify-center transition-colors cursor-pointer"
                        title="Delete Product"
                        aria-label="Delete Product"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: UPLOAD NEW PRODUCT FORM */}
        {activeTab === 'add_product' && (
          <div className="bg-white rounded-3xl border border-[#EAE8E4] p-5 sm:p-8 max-w-3xl mx-auto shadow-xs">
            <h3 className="font-serif font-bold text-xl sm:text-2xl text-[#2D2926] mb-2">
              Publish New Nigerian Furniture Product
            </h3>
            <p className="text-xs text-[#666] mb-6">
              Fill in your workshop specifications. Upon publication, your product is instantly searchable by Nigerian buyers on HFBG.
            </p>

            {successMsg && (
              <div className="mb-6 p-4 rounded-2xl bg-emerald-100 text-emerald-900 font-bold text-xs flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            <form onSubmit={handleAddProduct} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#2D2926] mb-1">
                    Furniture Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Executive Lekki L-Shape Velvet Sofa"
                    className="w-full px-4 min-h-[44px] rounded-xl bg-[#F0EEEB] border border-[#EAE8E4] text-base sm:text-xs font-bold text-[#2D2926]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#2D2926] mb-1">
                    Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ProductCategory)}
                    className="w-full px-4 min-h-[44px] rounded-xl bg-[#F0EEEB] border border-[#EAE8E4] text-base sm:text-xs font-bold text-[#2D2926]"
                  >
                    {PRODUCT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#2D2926] mb-1">
                    Price (in Naira ₦) *
                  </label>
                  <input
                    type="number"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="1200000"
                    className="w-full px-4 min-h-[44px] rounded-xl bg-[#F0EEEB] border border-[#EAE8E4] text-base sm:text-xs font-bold text-[#2D2926]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#2D2926] mb-1">
                    Discounted Promo Price (Optional)
                  </label>
                  <input
                    type="number"
                    value={discountPrice}
                    onChange={(e) => setDiscountPrice(e.target.value)}
                    placeholder="1050000"
                    className="w-full px-4 min-h-[44px] rounded-xl bg-[#F0EEEB] border border-[#EAE8E4] text-base sm:text-xs font-bold text-[#2D2926]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#2D2926] mb-1">
                    Workshop Origin State *
                  </label>
                  <select
                    value={originState}
                    onChange={(e) => setOriginState(e.target.value as NigerianState)}
                    className="w-full px-4 min-h-[44px] rounded-xl bg-[#F0EEEB] border border-[#EAE8E4] text-base sm:text-xs font-bold text-[#2D2926]"
                  >
                    {NIGERIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st} State
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#2D2926] mb-1">
                    Wood &amp; Craftsmanship Specification
                  </label>
                  <input
                    type="text"
                    value={woodType}
                    onChange={(e) => setWoodType(e.target.value)}
                    placeholder="Solid Mahogany & Teak Wood"
                    className="w-full px-4 min-h-[44px] rounded-xl bg-[#F0EEEB] border border-[#EAE8E4] text-base sm:text-xs font-bold text-[#2D2926]"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold text-[#2D2926]">
                  Product Photo (Upload File or Paste URL) *
                </label>
                <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-[#F0EEEB] border border-[#EAE8E4] shrink-0">
                    <SafeImage
                      src={imageUrl}
                      alt="Product preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      required
                      value={imageUrl}
                      onChange={(e) => {
                        setImageUrl(e.target.value);
                        setUploadError('');
                      }}
                      placeholder="https://... or upload from device"
                      className="flex-1 px-4 min-h-[44px] rounded-xl bg-[#F0EEEB] border border-[#EAE8E4] text-base sm:text-xs font-bold text-[#2D2926]"
                    />
                    <label className="px-4 min-h-[44px] rounded-xl bg-[#2D2926] hover:bg-[#1A1A1A] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shrink-0 transition-colors">
                      <Upload className="w-4 h-4" />
                      <span>Upload Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={(e) => {
                          handleImageFileSelect(
                            e.target.files?.[0],
                            setImageUrl,
                            setUploadError
                          );
                          e.target.value = '';
                        }}
                      />
                    </label>
                  </div>
                </div>
                {uploadError && (
                  <p className="text-[11px] font-semibold text-red-600">{uploadError}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-[#2D2926] mb-1">
                  Available Colours / Finishes (comma separated)
                </label>
                <input
                  type="text"
                  value={colourInput}
                  onChange={(e) => setColourInput(e.target.value)}
                  className="w-full px-4 min-h-[44px] rounded-xl bg-[#F0EEEB] border border-[#EAE8E4] text-base sm:text-xs font-bold text-[#2D2926]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#2D2926] mb-1">
                  Craftsmanship Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the luxury upholstery, wood treatment, and durability..."
                  className="w-full px-4 py-3 rounded-xl bg-[#F0EEEB] border border-[#EAE8E4] text-base sm:text-xs font-bold text-[#2D2926]"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#2D2926] hover:bg-[#1A1A1A] text-white min-h-[48px] rounded-2xl font-bold text-sm shadow-xl transition-all cursor-pointer"
              >
                Publish Product to HFBG Showrooms
              </button>
            </form>
          </div>
        )}

        {/* TAB 4: SUBSCRIPTION & COMMISSION TIERS */}
        {activeTab === 'subscription' && (
          <div className="space-y-6">
            <div>
              <h3 className="font-serif font-bold text-2xl text-[#2D2926]">
                Vendor Subscription &amp; Commission Plans
              </h3>
              <p className="text-xs text-[#666] mt-1">
                Lower your platform commission rate and unlock featured placement across Nigeria.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
              {subscriptionPlans.map((plan) => (
                <div
                  key={plan.id}
                  className={`rounded-3xl p-5 sm:p-6 flex flex-col justify-between border-2 transition-all ${
                    vendorPlanId === plan.id
                      ? 'border-[#C4A484] bg-white shadow-lg'
                      : 'border-[#EAE8E4] bg-[#F9F8F6]'
                  }`}
                >
                  <div>
                    <div className="flex justify-between items-center mb-2 gap-2">
                      <span className="text-xs font-extrabold uppercase tracking-widest text-[#9A7A58]">
                        {plan.name}
                      </span>
                      {vendorPlanId === plan.id && (
                        <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                          ACTIVE PLAN
                        </span>
                      )}
                    </div>

                    <p className="text-3xl font-serif font-black text-[#2D2926] tabular-nums">
                      {plan.priceNaira === 0
                        ? 'Free'
                        : formatNaira(plan.priceNaira)}
                      <span className="text-xs font-normal text-[#666]">
                        {plan.priceNaira > 0 ? '/mo' : ''}
                      </span>
                    </p>

                    <div className="my-4 py-2 border-y border-[#EAE8E4]">
                      <p className="text-xs font-bold text-[#2D2926] tabular-nums">
                        {plan.commissionRate}% Commission Rate
                      </p>
                      <p className="text-[11px] text-[#666]">
                        Platform deduction per successful sale
                      </p>
                    </div>

                    <ul className="space-y-2 text-xs text-[#666]">
                      {plan.features.map((feat, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    disabled={vendorPlanId === plan.id}
                    onClick={() => updateVendorSubscription(myVendor.id, plan.id)}
                    className={`w-full mt-6 min-h-[44px] rounded-2xl font-bold text-xs transition-colors ${
                      vendorPlanId === plan.id
                        ? 'bg-[#EAE8E4] text-[#666] cursor-not-allowed'
                        : 'bg-[#2D2926] hover:bg-[#1A1A1A] text-white shadow-md cursor-pointer'
                    }`}
                  >
                    {vendorPlanId === plan.id
                      ? 'Current Active Plan'
                      : 'Upgrade to ' + plan.name}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Edit Listing Modal */}
      {editingProduct && (
        <div
          onClick={() => setEditingProduct(null)}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4 overflow-y-auto"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-listing-title"
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FDFCFB] w-full max-w-xl rounded-t-3xl sm:rounded-3xl border border-[#EAE8E4] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
          >
            <div className="flex items-center justify-between px-5 py-4 bg-white border-b border-[#EAE8E4] shrink-0">
              <h3 id="edit-listing-title" className="font-serif font-bold text-lg text-[#2D2926]">
                Edit Furniture Listing
              </h3>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                aria-label="Close edit listing modal"
                className="w-11 h-11 rounded-full hover:bg-stone-100 text-[#2D2926] flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="overflow-y-auto p-5 space-y-4">
              {editError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                  {editError}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-[#2D2926] mb-1">
                  Product Title *
                </label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-4 min-h-[44px] rounded-xl bg-[#F0EEEB] border border-[#EAE8E4] text-base sm:text-xs font-bold text-[#2D2926]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#2D2926] mb-1">
                    Price (₦) *
                  </label>
                  <input
                    type="number"
                    required
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                    className="w-full px-4 min-h-[44px] rounded-xl bg-[#F0EEEB] border border-[#EAE8E4] text-base sm:text-xs font-bold text-[#2D2926] tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#2D2926] mb-1">
                    Promo Price (₦)
                  </label>
                  <input
                    type="number"
                    value={editDiscountPrice}
                    onChange={(e) => setEditDiscountPrice(e.target.value)}
                    placeholder="Optional"
                    className="w-full px-4 min-h-[44px] rounded-xl bg-[#F0EEEB] border border-[#EAE8E4] text-base sm:text-xs font-bold text-[#2D2926] tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#2D2926] mb-1">
                    Stock Status
                  </label>
                  <select
                    value={editStockStatus}
                    onChange={(e) =>
                      setEditStockStatus(
                        e.target.value as 'in_stock' | 'made_to_order' | 'out_of_stock'
                      )
                    }
                    className="w-full px-3 min-h-[44px] rounded-xl bg-[#F0EEEB] border border-[#EAE8E4] text-base sm:text-xs font-bold text-[#2D2926]"
                  >
                    <option value="in_stock">In Stock</option>
                    <option value="made_to_order">Made to Order</option>
                    <option value="out_of_stock">Out of Stock</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold text-[#2D2926]">
                  Primary Photo (Upload or URL)
                </label>
                <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-[#F0EEEB] border border-[#EAE8E4] shrink-0">
                    <SafeImage
                      src={editImageUrl}
                      alt={editName || 'Listing photo'}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={editImageUrl}
                      onChange={(e) => setEditImageUrl(e.target.value)}
                      className="flex-1 px-4 min-h-[44px] rounded-xl bg-[#F0EEEB] border border-[#EAE8E4] text-base sm:text-xs font-bold text-[#2D2926]"
                    />
                    <label className="px-4 min-h-[44px] rounded-xl bg-[#F0EEEB] hover:bg-[#EAE8E4] text-[#2D2926] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shrink-0 border border-[#EAE8E4]">
                      <Upload className="w-4 h-4" />
                      <span>Upload</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={(e) => {
                          handleImageFileSelect(
                            e.target.files?.[0],
                            setEditImageUrl,
                            setEditError
                          );
                          e.target.value = '';
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#2D2926] mb-1">
                  Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-[#F0EEEB] border border-[#EAE8E4] text-base sm:text-xs font-bold text-[#2D2926]"
                />
              </div>

              <div className="flex flex-col-reverse sm:flex-row justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="px-5 min-h-[44px] rounded-xl bg-[#F0EEEB] text-[#2D2926] text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 min-h-[44px] rounded-xl bg-[#2D2926] hover:bg-[#1A1A1A] text-white text-xs font-bold cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
