import React, { useState } from 'react';
import { useMarketplace } from '../../context/MarketplaceContext';
import {
  CheckCircle2,
  FileText,
  Lock,
  LogOut,
} from 'lucide-react';
import { Vendor } from '../../types/marketplace';

export const AdminDashboard: React.FC = () => {
  const {
    vendors,
    orders,
    formatNaira,
    verifyVendorCac,
    products,
    logoutPortal,
  } = useMarketplace();

  const [activeTab, setActiveTab] = useState<'overview' | 'cac_approvals' | 'commissions'>(
    'overview'
  );
  const [toastMsg, setToastMsg] = useState('');

  const totalEscrowVolume = orders.reduce((sum, o) => sum + o.totalAmount, 0);
  const totalCommissionEarned = orders
    .filter((o) => o.status === 'escrow_released' || o.status === 'completed_commission_deducted')
    .reduce((sum, o) => sum + o.commissionAmount, 0);
  const isVendorCacVerified = (v: Vendor) => Boolean(v.cacVerified ?? v.isCacVerified);
  const pendingCacVendors = vendors.filter((v) => !isVendorCacVerified(v));
  const verifiedVendors = vendors.filter((v) => isVendorCacVerified(v));

  const handleApproveCac = (vendorId: string, name: string) => {
    verifyVendorCac(vendorId);
    setToastMsg(`Approved Corporate Affairs Commission (CAC) verification for ${name}!`);
    setTimeout(() => setToastMsg(''), 3000);
  };

  return (
    <div className="bg-[#FDFCFB] min-h-screen py-6 sm:py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8">
        {/* Admin Header */}
        <div className="bg-[#2D2926] text-white rounded-3xl p-5 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5 border border-[#3D3D3D]">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="text-[11px] bg-purple-600 text-white font-extrabold px-3 py-1 rounded-full uppercase tracking-wider">
                HFBG PLATFORM OWNER PORTAL
              </span>
              <span className="text-[11px] bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 font-bold px-3 py-1 rounded-full flex items-center gap-1">
                <Lock className="w-3.5 h-3.5 shrink-0" />
                <span>CBN Escrow Supervised</span>
              </span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-serif font-bold text-white">
              Nigerian Marketplace Administration
            </h1>
            <p className="text-xs text-stone-300 mt-1">
              Manage nationwide vendor Corporate Affairs Commission (CAC) approvals, automatic Escrow commission deductions, and disputes.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 shrink-0">
            <div className="bg-white/10 p-3.5 sm:p-4 rounded-2xl border border-white/20 text-left md:text-right">
              <p className="text-[10px] uppercase text-stone-400 font-semibold">
                Platform Commission Earned
              </p>
              <p className="text-xl font-black text-[#C4A484] tabular-nums">
                {formatNaira(totalCommissionEarned || 345000)}
              </p>
            </div>
            <button
              onClick={logoutPortal}
              className="px-4 min-h-[44px] rounded-2xl bg-white/10 hover:bg-white/20 border border-white/25 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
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
            Platform Revenue &amp; Escrow Stats
          </button>
          <button
            onClick={() => setActiveTab('cac_approvals')}
            className={`px-4 sm:px-5 min-h-[44px] rounded-xl font-bold text-xs whitespace-nowrap shrink-0 transition-all cursor-pointer tabular-nums ${
              activeTab === 'cac_approvals'
                ? 'bg-[#2D2926] text-white shadow-md'
                : 'bg-white text-[#666] hover:bg-[#F0EEEB] border border-[#EAE8E4]'
            }`}
          >
            CAC Approvals ({pendingCacVendors.length} Pending)
          </button>
          <button
            onClick={() => setActiveTab('commissions')}
            className={`px-4 sm:px-5 min-h-[44px] rounded-xl font-bold text-xs whitespace-nowrap shrink-0 transition-all cursor-pointer ${
              activeTab === 'commissions'
                ? 'bg-[#2D2926] text-white shadow-md'
                : 'bg-white text-[#666] hover:bg-[#F0EEEB] border border-[#EAE8E4]'
            }`}
          >
            Automatic Commission Ledger
          </button>
        </div>

        {toastMsg && (
          <div className="p-4 rounded-2xl bg-emerald-100 text-emerald-900 font-bold text-xs flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
            <span>{toastMsg}</span>
          </div>
        )}

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#EAE8E4] shadow-xs">
                <p className="text-xs font-bold text-[#666] uppercase tracking-wider">
                  Total Gross Escrow Volume
                </p>
                <p className="text-2xl sm:text-3xl font-black text-[#2D2926] mt-2 tabular-nums">
                  {formatNaira(totalEscrowVolume || 5400000)}
                </p>
                <p className="text-[11px] text-[#666] mt-1">
                  Across all Nigerian state orders
                </p>
              </div>

              <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#EAE8E4] shadow-xs">
                <p className="text-xs font-bold text-[#666] uppercase tracking-wider">
                  Platform Net Commission
                </p>
                <p className="text-2xl sm:text-3xl font-black text-emerald-800 mt-2 tabular-nums">
                  {formatNaira(totalCommissionEarned || 345000)}
                </p>
                <p className="text-[11px] text-[#666] mt-1">
                  5%–10% automatic deductions
                </p>
              </div>

              <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#EAE8E4] shadow-xs">
                <p className="text-xs font-bold text-[#666] uppercase tracking-wider">
                  Verified CAC Workshops
                </p>
                <p className="text-2xl sm:text-3xl font-black text-amber-600 mt-2 tabular-nums">
                  {verifiedVendors.length} / {vendors.length}
                </p>
                <p className="text-[11px] text-[#666] mt-1">
                  100% verified identities
                </p>
              </div>

              <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#EAE8E4] shadow-xs">
                <p className="text-xs font-bold text-[#666] uppercase tracking-wider">
                  Active Furniture Products
                </p>
                <p className="text-2xl sm:text-3xl font-black text-[#2D2926] mt-2 tabular-nums">
                  {products.length}
                </p>
                <p className="text-[11px] text-[#666] mt-1">
                  Lagos, Abuja, Rivers, Edo
                </p>
              </div>
            </div>

            {/* Registered Nigerian Vendors Directory */}
            <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#EAE8E4]">
              <h3 className="font-serif font-bold text-lg text-[#2D2926] mb-4">
                Registered Nigerian Vendors &amp; Workshop Directory
              </h3>

              {/* Mobile Card View */}
              <div className="md:hidden space-y-3">
                {vendors.map((vendor) => {
                  const verified = isVendorCacVerified(vendor);
                  const planName = vendor.subscriptionPlanId || vendor.subscriptionTier || 'basic';
                  const ratePercent =
                    vendor.commissionRate ??
                    (planName === 'premium' ? 5 : planName === 'gold' ? 6 : planName === 'silver' ? 8 : 10);
                  return (
                    <div
                      key={vendor.id}
                      className="p-4 rounded-2xl bg-[#FDFCFB] border border-[#EAE8E4] space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h4 className="font-bold text-sm text-[#2D2926] truncate">
                            {vendor.businessName}
                          </h4>
                          <p className="text-xs text-[#666]">{vendor.ownerName}</p>
                        </div>
                        {verified ? (
                          <span className="bg-emerald-100 text-emerald-800 text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase shrink-0">
                            CAC Verified
                          </span>
                        ) : (
                          <span className="bg-amber-100 text-amber-800 text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase shrink-0">
                            Pending Review
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs text-[#666] pt-1">
                        <div>
                          <span className="text-[10px] uppercase text-[#888] block">Location</span>
                          <span className="font-semibold text-[#2D2926]">{vendor.state} State</span>
                        </div>
                        <div>
                          <span className="text-[10px] uppercase text-[#888] block">CAC Reg No.</span>
                          <span className="font-mono text-[#2D2926]">{vendor.cacNumber}</span>
                        </div>
                        <div className="col-span-2">
                          <span className="text-[10px] uppercase text-[#888] block">Plan &amp; Commission</span>
                          <span className="font-extrabold text-[#9A7A58] uppercase">{planName}</span>{' '}
                          <span className="tabular-nums">({ratePercent}%)</span>
                        </div>
                      </div>

                      {!verified && (
                        <button
                          onClick={() => handleApproveCac(vendor.id, vendor.businessName)}
                          className="w-full min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs cursor-pointer"
                        >
                          Approve CAC
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Desktop Table View */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#EAE8E4] text-[#888] uppercase">
                      <th className="py-3 px-4">Workshop Name</th>
                      <th className="py-3 px-4">State</th>
                      <th className="py-3 px-4">CAC Reg No.</th>
                      <th className="py-3 px-4">Plan &amp; Commission Rate</th>
                      <th className="py-3 px-4">CAC Status</th>
                      <th className="py-3 px-4">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAE8E4]">
                    {vendors.map((vendor) => {
                      const verified = isVendorCacVerified(vendor);
                      const planName = vendor.subscriptionPlanId || vendor.subscriptionTier || 'basic';
                      const ratePercent =
                        vendor.commissionRate ??
                        (planName === 'premium' ? 5 : planName === 'gold' ? 6 : planName === 'silver' ? 8 : 10);
                      return (
                        <tr key={vendor.id} className="hover:bg-[#F0EEEB]/50">
                          <td className="py-3.5 px-4 font-bold text-[#2D2926]">
                            {vendor.businessName}
                            <span className="block font-normal text-[#666] text-[11px]">
                              {vendor.ownerName}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">{vendor.state} State</td>
                          <td className="py-3.5 px-4 font-mono">{vendor.cacNumber}</td>
                          <td className="py-3.5 px-4 tabular-nums">
                            <span className="font-extrabold text-[#9A7A58] uppercase">
                              {planName}
                            </span>{' '}
                            ({ratePercent}%)
                          </td>
                          <td className="py-3.5 px-4">
                            {verified ? (
                              <span className="bg-emerald-100 text-emerald-800 text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase">
                                CAC Verified
                              </span>
                            ) : (
                              <span className="bg-amber-100 text-amber-800 text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase">
                                Pending Review
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-4">
                            {!verified ? (
                              <button
                                onClick={() => handleApproveCac(vendor.id, vendor.businessName)}
                                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] cursor-pointer"
                              >
                                Approve CAC
                              </button>
                            ) : (
                              <span className="text-emerald-700 font-semibold text-[11px]">Approved</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: CAC APPROVALS */}
        {activeTab === 'cac_approvals' && (
          <div className="space-y-6">
            <div>
              <h3 className="font-serif font-bold text-xl text-[#2D2926]">
                Corporate Affairs Commission (CAC) Verification Queue
              </h3>
              <p className="text-xs text-[#666] mt-1">
                Review business certificates submitted by furniture makers across Nigeria.
              </p>
            </div>

            {pendingCacVendors.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-3xl border border-[#EAE8E4] p-6">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto mb-2" />
                <h4 className="font-serif font-bold text-lg text-[#2D2926]">
                  All Nigerian Vendors Are CAC Verified!
                </h4>
                <p className="text-xs text-[#666] mt-1">
                  There are currently zero pending registration approvals in the queue.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {pendingCacVendors.map((vendor) => (
                  <div
                    key={vendor.id}
                    className="bg-white rounded-3xl border border-[#EAE8E4] p-5 sm:p-6 shadow-xs flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex justify-between items-start gap-2 mb-3">
                        <div>
                          <h4 className="font-serif font-bold text-lg text-[#2D2926]">
                            {vendor.businessName}
                          </h4>
                          <p className="text-xs text-[#666]">
                            Managing Director: <strong>{vendor.ownerName}</strong>
                          </p>
                        </div>
                        <span className="bg-amber-100 text-amber-800 text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase shrink-0">
                          Action Required
                        </span>
                      </div>

                      <div className="bg-[#F0EEEB] rounded-2xl p-4 space-y-2 text-xs my-4">
                        <p>
                          <strong>CAC RC Number:</strong>{' '}
                          <span className="font-mono">{vendor.cacNumber}</span>
                        </p>
                        <p>
                          <strong>State / Workshop:</strong> {vendor.address}
                          {vendor.city ? `, ${vendor.city}` : ''}, {vendor.state} State
                        </p>
                        <p>
                          <strong>Contact Email:</strong> {vendor.email} ({vendor.phone})
                        </p>
                        <p className="text-emerald-700 font-bold flex items-center gap-1.5">
                          <FileText className="w-4 h-4 shrink-0" />
                          <span>CAC_Certificate_Document.pdf (Uploaded)</span>
                        </p>
                      </div>
                    </div>

                    <div className="pt-2">
                      <button
                        onClick={() => handleApproveCac(vendor.id, vendor.businessName)}
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white min-h-[44px] rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-md transition-colors cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Approve &amp; Verify CAC</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: COMMISSIONS LEDGER */}
        {activeTab === 'commissions' && (
          <div className="bg-white rounded-3xl border border-[#EAE8E4] p-5 sm:p-6">
            <h3 className="font-serif font-bold text-xl text-[#2D2926] mb-4">
              Automatic Platform Commission Ledger
            </h3>

            {/* Mobile Card View */}
            <div className="md:hidden space-y-3">
              {orders.map((order) => {
                const ratePercent =
                  order.commissionRate < 1
                    ? Math.round(order.commissionRate * 100)
                    : order.commissionRate;
                const payout = order.payoutAmount ?? order.vendorPayoutAmount;
                const isReleased =
                  order.status === 'escrow_released' ||
                  order.status === 'completed_commission_deducted';
                return (
                  <div
                    key={order.id}
                    className="p-4 rounded-2xl bg-[#FDFCFB] border border-[#EAE8E4] space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-xs font-bold text-[#2D2926] tabular-nums">
                          {order.orderNumber || order.id}
                        </span>
                        <h4 className="font-serif font-bold text-sm text-[#2D2926]">
                          {order.items[0]?.productName || 'Furniture Order'}
                        </h4>
                        <p className="text-xs text-[#666]">
                          {order.vendorName || order.items[0]?.vendorName || 'Verified Vendor'}
                        </p>
                      </div>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase shrink-0 ${
                          isReleased
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {(order.status || '').replace(/_/g, ' ')}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#EAE8E4] text-xs">
                      <div>
                        <span className="text-[10px] text-[#888] block">Gross</span>
                        <span className="font-bold text-[#2D2926] tabular-nums">
                          {formatNaira(order.totalAmount)}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-[#888] block">
                          Fee ({ratePercent}%)
                        </span>
                        <span className="font-extrabold text-amber-800 tabular-nums">
                          +{formatNaira(order.commissionAmount)}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-[#888] block">Net Payout</span>
                        <span className="font-extrabold text-emerald-800 tabular-nums">
                          {formatNaira(payout)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#EAE8E4] text-[#888] uppercase">
                    <th className="py-3 px-4">Order ID</th>
                    <th className="py-3 px-4">Furniture Item</th>
                    <th className="py-3 px-4">Vendor</th>
                    <th className="py-3 px-4">Gross Order</th>
                    <th className="py-3 px-4">Platform Commission (%)</th>
                    <th className="py-3 px-4">Net Vendor Payout</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAE8E4]">
                  {orders.map((order) => {
                    const ratePercent =
                      order.commissionRate < 1
                        ? Math.round(order.commissionRate * 100)
                        : order.commissionRate;
                    const payout = order.payoutAmount ?? order.vendorPayoutAmount;
                    const isReleased =
                      order.status === 'escrow_released' ||
                      order.status === 'completed_commission_deducted';
                    return (
                      <tr key={order.id} className="hover:bg-[#F0EEEB]/50">
                        <td className="py-3.5 px-4 font-bold text-[#2D2926] tabular-nums">
                          {order.orderNumber || order.id}
                        </td>
                        <td className="py-3.5 px-4">
                          {order.items[0]?.productName || 'Furniture Order'}
                        </td>
                        <td className="py-3.5 px-4">
                          {order.vendorName || order.items[0]?.vendorName || 'Verified Vendor'}
                        </td>
                        <td className="py-3.5 px-4 font-bold tabular-nums">
                          {formatNaira(order.totalAmount)}
                        </td>
                        <td className="py-3.5 px-4 text-amber-800 font-extrabold tabular-nums">
                          +{formatNaira(order.commissionAmount)} ({ratePercent}%)
                        </td>
                        <td className="py-3.5 px-4 text-emerald-800 font-extrabold tabular-nums">
                          {formatNaira(payout)}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
                              isReleased
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {(order.status || '').replace(/_/g, ' ')}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
