import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2, Package, X } from 'lucide-react';
import axiosClient from '../api/axiosClient';

function formatPaymentMethod(method) {
    if (method === 'MOCK_CARD') return 'Card (Mock)';
    if (method === 'CASH_ON_DELIVERY') return 'Cash on Delivery';
    return method;
}

export default function OrdersPage() {
    const location = useLocation();
    const [dismissedOrderId, setDismissedOrderId] = useState(null);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const rawConfirmedOrder = location.state?.confirmedOrder || null;
    const confirmedOrder =
        rawConfirmedOrder && dismissedOrderId !== rawConfirmedOrder.id
            ? rawConfirmedOrder
            : null;

    useEffect(() => {
        let isMounted = true;

        async function loadOrders() {
            setLoading(true);
            setError('');
            try {
                const response = await axiosClient.get('/orders');
                if (isMounted) {
                    setOrders(response.data.data.orders || []);
                }
            } catch (err) {
                if (isMounted) {
                    setError(err.response?.data?.message || 'Unable to load order history.');
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        }

        loadOrders();
        return () => {
            isMounted = false;
        };
    }, []);

    return (
        <div className="mx-auto max-w-5xl px-6 py-12 md:py-16">
            <div className="border-b border-[#E5E7EB] pb-6">
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#525252]">
                    History
                </p>
                <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#0A0A0A]">
                    Your Orders
                </h1>
                <p className="mt-1.5 text-sm text-[#525252]">
                    Review completed purchases, payment status, and itemized receipts.
                </p>
            </div>

            {confirmedOrder && (
                <div
                    role="status"
                    className="mt-6 flex items-start justify-between gap-4 rounded-lg border border-emerald-200 bg-emerald-50 px-5 py-4"
                >
                    <div className="flex items-start gap-3">
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                        <div>
                            <p className="text-sm font-semibold text-emerald-900 tabular-nums">
                                Order #{confirmedOrder.id} confirmed — Payment Status:{' '}
                                {confirmedOrder.payment_status}
                            </p>
                            <p className="mt-1 text-sm text-emerald-800 tabular-nums">
                                Total charged: ${Number(confirmedOrder.total_amount).toFixed(2)}
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        aria-label="Dismiss confirmation banner"
                        onClick={() => setDismissedOrderId(confirmedOrder.id)}
                        className="rounded p-1 text-emerald-700 transition-colors hover:bg-emerald-100"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>
            )}

            {error && (
                <div
                    role="alert"
                    className="mt-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                    {error}
                </div>
            )}

            {loading ? (
                <div className="mt-8 space-y-4">
                    {Array.from({ length: 2 }).map((_, idx) => (
                        <div
                            key={idx}
                            className="h-44 animate-pulse rounded-lg border border-[#E5E7EB] bg-[#F9FAFB]"
                        />
                    ))}
                </div>
            ) : orders.length === 0 ? (
                <div className="mx-auto mt-12 max-w-md rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] p-10 text-center">
                    <Package className="mx-auto h-8 w-8 text-[#525252]" />
                    <h2 className="mt-4 text-lg font-medium text-[#0A0A0A]">No orders yet</h2>
                    <p className="mt-1.5 text-sm text-[#525252]">
                        Once you place an order, your receipts and shipping details will appear here.
                    </p>
                    <Link
                        to="/products"
                        className="mt-6 inline-flex items-center rounded-md bg-[#111827] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0A0A0A]"
                    >
                        Browse Products
                    </Link>
                </div>
            ) : (
                <div className="mt-8 space-y-6">
                    {orders.map((order) => (
                        <article
                            key={order.id}
                            className="overflow-hidden rounded-lg border border-[#E5E7EB] bg-white"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E7EB] bg-[#F9FAFB] px-6 py-4">
                                <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                                    <div>
                                        <p className="text-xs font-medium uppercase tracking-wider text-[#525252]">
                                            Order
                                        </p>
                                        <p className="text-sm font-semibold text-[#0A0A0A] tabular-nums">
                                            #{order.id}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs font-medium uppercase tracking-wider text-[#525252]">
                                            Date
                                        </p>
                                        <p className="text-sm text-[#0A0A0A] tabular-nums">
                                            {new Date(order.created_at).toLocaleDateString('en-US', {
                                                year: 'numeric',
                                                month: 'short',
                                                day: 'numeric',
                                            })}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs font-medium uppercase tracking-wider text-[#525252]">
                                            Method
                                        </p>
                                        <p className="text-sm text-[#0A0A0A]">
                                            {formatPaymentMethod(order.payment_method)}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-4">
                                    <span className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                                        {order.payment_status}
                                    </span>
                                    <p className="text-base font-semibold text-[#0A0A0A] tabular-nums">
                                        ${Number(order.total_amount).toFixed(2)}
                                    </p>
                                </div>
                            </div>

                            <div className="border-b border-[#E5E7EB] px-6 py-3 text-xs text-[#525252]">
                                <span className="font-medium text-[#0A0A0A]">Ship to:</span>{' '}
                                {order.shipping_address}
                            </div>

                            <ul className="divide-y divide-[#E5E7EB]">
                                {(order.items || []).map((item) => (
                                    <li
                                        key={item.id}
                                        className="flex items-center justify-between gap-4 px-6 py-3.5"
                                    >
                                        <div className="flex items-center gap-3.5">
                                            <img
                                                src={item.image_url}
                                                alt={item.name}
                                                className="h-12 w-12 shrink-0 rounded-md border border-[#E5E7EB] bg-[#F9FAFB] object-cover"
                                                loading="lazy"
                                            />
                                            <div>
                                                <p className="text-sm font-medium text-[#0A0A0A]">
                                                    {item.name}
                                                </p>
                                                <p className="text-xs text-[#525252] tabular-nums">
                                                    {item.quantity} × $
                                                    {Number(item.unit_price).toFixed(2)}
                                                </p>
                                            </div>
                                        </div>

                                        <p className="text-sm font-medium text-[#0A0A0A] tabular-nums">
                                            $
                                            {(
                                                Number(item.quantity) * Number(item.unit_price)
                                            ).toFixed(2)}
                                        </p>
                                    </li>
                                ))}
                            </ul>
                        </article>
                    ))}
                </div>
            )}
        </div>
    );
}
