import React from 'react';
import { useMarketplace } from '../../context/MarketplaceContext';
import {
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';

export const DeliveryDashboard: React.FC = () => {
  const { orders, simulateEscrowAdvance, formatNaira } = useMarketplace();

  const activeDeliveries = orders.filter(
    (o) =>
      o.status === 'escrow_locked' ||
      o.status === 'payment_held_in_escrow' ||
      o.status === 'vendor_processing' ||
      o.status === 'in_transit' ||
      o.status === 'dispatched_in_transit' ||
      o.status === 'delivered_pending_inspection' ||
      o.status === 'delivered_pending_confirmation'
  );

  return (
    <div className="bg-[#FDFCFB] min-h-screen py-6 sm:py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8">
        {/* Logistics Header */}
        <div className="bg-[#2D2926] text-white rounded-3xl p-5 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5 border border-[#3D3D3D]">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="text-[11px] bg-blue-600 text-white font-extrabold px-3 py-1 rounded-full uppercase tracking-wider">
                HFBG LOGISTICS &amp; DELIVERY PORTAL
              </span>
              <span className="text-[11px] bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 font-bold px-3 py-1 rounded-full flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span>Interstate Escrow Waybill</span>
              </span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-serif font-bold text-white">
              Nationwide Delivery &amp; Waybill Tracker
            </h1>
            <p className="text-xs text-stone-300 mt-1">
              Dispatch furniture from verified Nigerian workshops across 36 States and confirm delivery to release Escrow vendor payouts.
            </p>
          </div>

          <div className="bg-white/10 p-4 rounded-2xl border border-white/20 text-left md:text-right shrink-0">
            <p className="text-[10px] uppercase text-stone-400 font-semibold">
              Active Nigeria Routes
            </p>
            <p className="text-2xl font-black text-[#C4A484] tabular-nums">
              {activeDeliveries.length} Shipments
            </p>
          </div>
        </div>

        {/* Deliveries Grid */}
        <div className="space-y-4">
          <h3 className="font-serif font-bold text-xl text-[#2D2926]">
            Active Interstate &amp; Local Deliveries
          </h3>

          {activeDeliveries.length === 0 ? (
            <div className="bg-white rounded-3xl border border-[#EAE8E4] p-10 sm:p-12 text-center">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-2" />
              <p className="font-serif font-bold text-lg text-[#2D2926]">
                All Shipments Delivered &amp; Confirmed
              </p>
              <p className="text-xs text-[#666] mt-1">
                New escrow-protected orders will appear here automatically for dispatch.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
              {activeDeliveries.map((order) => {
                const isInTransit =
                  order.status === 'in_transit' || order.status === 'dispatched_in_transit';
                const isInspection =
                  order.status === 'delivered_pending_inspection' ||
                  order.status === 'delivered_pending_confirmation';
                const addressText = order.deliveryAddress
                  ? `${order.deliveryAddress.street}, ${order.deliveryAddress.city}`
                  : typeof order.shippingAddress === 'string'
                  ? order.shippingAddress
                  : order.shippingAddress
                  ? `${order.shippingAddress.street}, ${order.shippingAddress.city}`
                  : 'Customer Delivery Address';
                const destState =
                  order.destinationState || order.deliveryAddress?.state || 'Lagos';
                const vendorName =
                  order.vendorName || order.items[0]?.vendorName || 'Verified Workshop';

                return (
                  <div
                    key={order.id}
                    className="bg-white rounded-3xl border border-[#EAE8E4] p-5 sm:p-6 shadow-xs flex flex-col justify-between"
                  >
                    <div className="space-y-4">
                      <div className="flex flex-wrap justify-between items-start gap-2">
                        <div className="min-w-0">
                          <span className="text-xs font-bold text-[#666] tabular-nums">
                            WAYBILL ID: {order.orderNumber || order.id}
                          </span>
                          <h4 className="font-serif font-bold text-lg text-[#2D2926] mt-0.5">
                            {order.items[0]?.productName || 'Furniture Order'} ({order.items[0]?.quantity || 1} Unit)
                          </h4>
                        </div>
                        <span
                          className={`text-[10px] px-3 py-1 rounded-full font-extrabold uppercase shrink-0 ${
                            isInTransit
                              ? 'bg-blue-100 text-blue-800'
                              : isInspection
                              ? 'bg-purple-100 text-purple-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {(order.status || '').replace(/_/g, ' ')}
                        </span>
                      </div>

                      <div className="bg-[#F0EEEB] rounded-2xl p-4 space-y-3 text-xs">
                        <div className="flex items-start gap-2.5">
                          <div className="w-6 h-6 rounded-full bg-[#2D2926] text-white flex items-center justify-center text-[10px] font-bold shrink-0">
                            A
                          </div>
                          <div>
                            <p className="text-[10px] text-[#666] uppercase font-bold">
                              Pickup Workshop
                            </p>
                            <p className="font-bold text-[#2D2926]">{vendorName}</p>
                            <p className="text-[#666]">Verified Nigerian Craft Workshop</p>
                          </div>
                        </div>

                        <div className="h-4 w-px bg-stone-300 ml-3" />

                        <div className="flex items-start gap-2.5">
                          <div className="w-6 h-6 rounded-full bg-[#9A7A58] text-white flex items-center justify-center text-[10px] font-bold shrink-0">
                            B
                          </div>
                          <div>
                            <p className="text-[10px] text-[#666] uppercase font-bold">
                              Customer Destination
                            </p>
                            <p className="font-bold text-[#2D2926]">
                              {order.customerName} ({order.customerPhone})
                            </p>
                            <p className="text-[#666]">
                              {addressText}, {destState} State
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#666]">
                        <span className="tabular-nums">Order Value: {formatNaira(order.totalAmount)}</span>
                        <span className="text-emerald-700 font-bold flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>Escrow Protected</span>
                        </span>
                      </div>
                    </div>

                    <div className="pt-4 mt-4 border-t border-[#EAE8E4]">
                      <button
                        onClick={() => simulateEscrowAdvance(order.id)}
                        className="w-full bg-[#2D2926] hover:bg-[#1A1A1A] text-white min-h-[44px] px-4 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
                      >
                        <span>
                          {isInspection
                            ? 'Simulate Customer Confirmation & Payout →'
                            : isInTransit
                            ? 'Mark Delivered at Destination State →'
                            : 'Dispatch Waybill Across Nigeria →'}
                        </span>
                        <ArrowRight className="w-4 h-4 text-[#C4A484] shrink-0" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
