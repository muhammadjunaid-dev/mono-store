import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { CreditCard, Minus, Plus, ShoppingBag, Trash2, Truck } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import {
    clearCartLocal,
    fetchCart,
    removeFromCart,
    updateCartQuantity,
} from '../store/slices/cartSlice';

export default function CartPage() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { items, itemCount, totalAmount, status, error } = useSelector((state) => state.cart);

    const [shippingAddress, setShippingAddress] = useState('');
    const [paymentMethod, setPaymentMethod] = useState('MOCK_CARD');
    const [cardName, setCardName] = useState('');
    const [cardNumber, setCardNumber] = useState('');
    const [cardExpiry, setCardExpiry] = useState('');
    const [cardCvc, setCardCvc] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [checkoutError, setCheckoutError] = useState('');

    useEffect(() => {
        dispatch(fetchCart());
    }, [dispatch]);

    const handleQuantityChange = (productId, nextQuantity) => {
        setCheckoutError('');
        dispatch(updateCartQuantity({ productId, quantity: nextQuantity }));
    };

    const handleRemoveItem = (productId) => {
        setCheckoutError('');
        dispatch(removeFromCart(productId));
    };

    const handlePlaceOrder = async (e) => {
        e.preventDefault();
        setCheckoutError('');

        const trimmedAddress = shippingAddress.trim();
        if (trimmedAddress.length < 10) {
            setCheckoutError('Shipping address must be at least 10 characters.');
            return;
        }

        setSubmitting(true);
        try {
            const response = await axiosClient.post('/orders/checkout', {
                shippingAddress: trimmedAddress,
                paymentMethod,
            });
            const confirmedOrder = response.data.data.order;
            dispatch(clearCartLocal());
            navigate('/orders', { state: { confirmedOrder } });
        } catch (err) {
            const data = err.response?.data;
            if (Array.isArray(data?.errors) && data.errors.length > 0) {
                setCheckoutError(data.errors.map((item) => item.message).join(' '));
            } else {
                setCheckoutError(data?.message || 'Unable to place order. Please try again.');
            }
        } finally {
            setSubmitting(false);
        }
    };

    const isInitialLoading = status === 'loading' && items.length === 0;

    return (
        <div className="mx-auto max-w-6xl px-6 py-12 md:py-16">
            <div className="border-b border-[#E5E7EB] pb-6">
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#525252]">
                    Shopping Bag
                </p>
                <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#0A0A0A]">
                    Your Cart
                </h1>
                <p className="mt-1.5 text-sm text-[#525252] tabular-nums">
                    {itemCount} {itemCount === 1 ? 'item' : 'items'} ready for checkout.
                </p>
            </div>

            {(error || checkoutError) && (
                <div
                    role="alert"
                    className="mt-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                    {checkoutError || error}
                </div>
            )}

            {isInitialLoading ? (
                <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
                    <div className="space-y-4 lg:col-span-7">
                        {Array.from({ length: 3 }).map((_, idx) => (
                            <div
                                key={idx}
                                className="flex items-center justify-between rounded-lg border border-[#E5E7EB] p-5"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="h-16 w-16 animate-pulse rounded-md bg-neutral-100" />
                                    <div className="space-y-2">
                                        <div className="h-4 w-40 animate-pulse rounded bg-neutral-100" />
                                        <div className="h-3 w-24 animate-pulse rounded bg-neutral-100" />
                                    </div>
                                </div>
                                <div className="h-8 w-24 animate-pulse rounded bg-neutral-100" />
                            </div>
                        ))}
                    </div>
                    <div className="h-80 animate-pulse rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] lg:col-span-5" />
                </div>
            ) : items.length === 0 ? (
                <div className="mx-auto mt-12 max-w-md rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] p-10 text-center">
                    <ShoppingBag className="mx-auto h-8 w-8 text-[#525252]" />
                    <h2 className="mt-4 text-lg font-medium text-[#0A0A0A]">Your cart is empty</h2>
                    <p className="mt-1.5 text-sm text-[#525252]">
                        Explore the MONO catalog to add keyboards, audio gear, or lighting.
                    </p>
                    <Link
                        to="/products"
                        className="mt-6 inline-flex items-center rounded-md bg-[#111827] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0A0A0A]"
                    >
                        Browse Products
                    </Link>
                </div>
            ) : (
                <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
                    <div className="space-y-4 lg:col-span-7">
                        {items.map((item) => (
                            <div
                                key={item.id}
                                className="flex flex-col justify-between gap-4 rounded-lg border border-[#E5E7EB] bg-white p-5 sm:flex-row sm:items-center"
                            >
                                <div className="flex items-center gap-4">
                                    <img
                                        src={item.image_url}
                                        alt={item.name}
                                        className="h-16 w-16 shrink-0 rounded-md border border-[#E5E7EB] bg-[#F9FAFB] object-cover"
                                    />
                                    <div>
                                        <p className="text-xs font-medium uppercase tracking-wider text-[#525252]">
                                            {item.category_name}
                                        </p>
                                        <h2 className="mt-0.5 text-sm font-semibold text-[#0A0A0A]">
                                            {item.name}
                                        </h2>
                                        <p className="mt-1 text-xs text-[#525252] tabular-nums">
                                            ${Number(item.price).toFixed(2)} each
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between gap-4 sm:justify-end">
                                    <div className="inline-flex items-center rounded-md border border-[#E5E7EB] bg-white">
                                        <button
                                            type="button"
                                            aria-label={`Decrease quantity of ${item.name}`}
                                            onClick={() =>
                                                handleQuantityChange(item.product_id, item.quantity - 1)
                                            }
                                            disabled={item.quantity <= 1 || status === 'loading'}
                                            className="px-2 py-1.5 text-[#525252] transition-colors hover:bg-[#F9FAFB] hover:text-[#0A0A0A] disabled:cursor-not-allowed disabled:opacity-40"
                                        >
                                            <Minus className="h-3.5 w-3.5" />
                                        </button>
                                        <span className="min-w-8 px-2 text-center text-xs font-medium text-[#0A0A0A] tabular-nums">
                                            {item.quantity}
                                        </span>
                                        <button
                                            type="button"
                                            aria-label={`Increase quantity of ${item.name}`}
                                            onClick={() =>
                                                handleQuantityChange(item.product_id, item.quantity + 1)
                                            }
                                            disabled={
                                                item.quantity >= item.stock ||
                                                item.quantity >= 99 ||
                                                status === 'loading'
                                            }
                                            className="px-2 py-1.5 text-[#525252] transition-colors hover:bg-[#F9FAFB] hover:text-[#0A0A0A] disabled:cursor-not-allowed disabled:opacity-40"
                                        >
                                            <Plus className="h-3.5 w-3.5" />
                                        </button>
                                    </div>

                                    <p className="min-w-20 text-right text-sm font-semibold text-[#0A0A0A] tabular-nums">
                                        ${Number(item.line_total).toFixed(2)}
                                    </p>

                                    <button
                                        type="button"
                                        aria-label={`Remove ${item.name} from cart`}
                                        onClick={() => handleRemoveItem(item.product_id)}
                                        disabled={status === 'loading'}
                                        className="rounded-md p-1.5 text-[#525252] transition-colors hover:bg-[#F9FAFB] hover:text-red-600 disabled:opacity-40"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>

                    <form
                        onSubmit={handlePlaceOrder}
                        className="h-fit rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] p-6 lg:col-span-5"
                    >
                        <h2 className="text-lg font-medium text-[#0A0A0A]">Order Summary</h2>

                        <dl className="mt-5 space-y-3 border-b border-[#E5E7EB] pb-5 text-sm">
                            <div className="flex justify-between">
                                <dt className="text-[#525252]">Subtotal</dt>
                                <dd className="font-medium text-[#0A0A0A] tabular-nums">
                                    ${Number(totalAmount || 0).toFixed(2)}
                                </dd>
                            </div>
                            <div className="flex justify-between">
                                <dt className="text-[#525252]">Shipping</dt>
                                <dd className="font-medium text-[#0A0A0A]">Free</dd>
                            </div>
                            <div className="flex justify-between pt-2 text-base font-semibold text-[#0A0A0A]">
                                <dt>Total</dt>
                                <dd className="tabular-nums">
                                    ${Number(totalAmount || 0).toFixed(2)}
                                </dd>
                            </div>
                        </dl>

                        <div className="mt-5">
                            <label
                                htmlFor="shipping-address"
                                className="block text-sm font-medium text-[#0A0A0A]"
                            >
                                Shipping Address
                            </label>
                            <textarea
                                id="shipping-address"
                                rows={3}
                                required
                                minLength={10}
                                maxLength={300}
                                value={shippingAddress}
                                onChange={(e) => setShippingAddress(e.target.value)}
                                placeholder="123 Monochrome Ave, Suite 4B, San Francisco, CA 94107"
                                className="mt-1.5 w-full rounded-md border border-[#E5E7EB] bg-white px-3.5 py-2 text-sm text-[#0A0A0A] outline-none transition-colors focus:border-[#0A0A0A]"
                            />
                        </div>

                        <div className="mt-5">
                            <span className="block text-sm font-medium text-[#0A0A0A]">
                                Payment Method
                            </span>

                            <div className="mt-2 grid grid-cols-1 gap-2.5">
                                <label
                                    className={`flex cursor-pointer items-center gap-3 rounded-md border p-3.5 text-sm transition-colors ${
                                        paymentMethod === 'MOCK_CARD'
                                            ? 'border-[#0A0A0A] bg-white'
                                            : 'border-[#E5E7EB] bg-white/60 hover:bg-white'
                                    }`}
                                >
                                    <input
                                        type="radio"
                                        name="paymentMethod"
                                        value="MOCK_CARD"
                                        checked={paymentMethod === 'MOCK_CARD'}
                                        onChange={(e) => setPaymentMethod(e.target.value)}
                                        className="accent-[#111827]"
                                    />
                                    <CreditCard className="h-4 w-4 text-[#525252]" />
                                    <span className="font-medium text-[#0A0A0A]">
                                        Credit / Debit Card (Mock)
                                    </span>
                                </label>

                                <label
                                    className={`flex cursor-pointer items-center gap-3 rounded-md border p-3.5 text-sm transition-colors ${
                                        paymentMethod === 'CASH_ON_DELIVERY'
                                            ? 'border-[#0A0A0A] bg-white'
                                            : 'border-[#E5E7EB] bg-white/60 hover:bg-white'
                                    }`}
                                >
                                    <input
                                        type="radio"
                                        name="paymentMethod"
                                        value="CASH_ON_DELIVERY"
                                        checked={paymentMethod === 'CASH_ON_DELIVERY'}
                                        onChange={(e) => setPaymentMethod(e.target.value)}
                                        className="accent-[#111827]"
                                    />
                                    <Truck className="h-4 w-4 text-[#525252]" />
                                    <span className="font-medium text-[#0A0A0A]">
                                        Cash on Delivery
                                    </span>
                                </label>
                            </div>
                        </div>

                        {paymentMethod === 'MOCK_CARD' && (
                            <div className="mt-4 space-y-3 rounded-md border border-[#E5E7EB] bg-white p-4">
                                <div>
                                    <label
                                        htmlFor="mock-card-name"
                                        className="block text-xs font-medium text-[#525252]"
                                    >
                                        Cardholder Name
                                    </label>
                                    <input
                                        id="mock-card-name"
                                        type="text"
                                        value={cardName}
                                        onChange={(e) => setCardName(e.target.value)}
                                        placeholder="Ada Lovelace"
                                        className="mt-1 w-full rounded-md border border-[#E5E7EB] px-3 py-1.5 text-sm text-[#0A0A0A] outline-none focus:border-[#0A0A0A]"
                                    />
                                </div>
                                <div>
                                    <label
                                        htmlFor="mock-card-number"
                                        className="block text-xs font-medium text-[#525252]"
                                    >
                                        Card Number
                                    </label>
                                    <input
                                        id="mock-card-number"
                                        type="text"
                                        inputMode="numeric"
                                        value={cardNumber}
                                        onChange={(e) => setCardNumber(e.target.value)}
                                        placeholder="4242 •••• •••• 4242"
                                        className="mt-1 w-full rounded-md border border-[#E5E7EB] px-3 py-1.5 text-sm text-[#0A0A0A] outline-none focus:border-[#0A0A0A] tabular-nums"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label
                                            htmlFor="mock-card-expiry"
                                            className="block text-xs font-medium text-[#525252]"
                                        >
                                            Expiry
                                        </label>
                                        <input
                                            id="mock-card-expiry"
                                            type="text"
                                            value={cardExpiry}
                                            onChange={(e) => setCardExpiry(e.target.value)}
                                            placeholder="12/28"
                                            className="mt-1 w-full rounded-md border border-[#E5E7EB] px-3 py-1.5 text-sm text-[#0A0A0A] outline-none focus:border-[#0A0A0A] tabular-nums"
                                        />
                                    </div>
                                    <div>
                                        <label
                                            htmlFor="mock-card-cvc"
                                            className="block text-xs font-medium text-[#525252]"
                                        >
                                            CVC
                                        </label>
                                        <input
                                            id="mock-card-cvc"
                                            type="text"
                                            inputMode="numeric"
                                            value={cardCvc}
                                            onChange={(e) => setCardCvc(e.target.value)}
                                            placeholder="424"
                                            className="mt-1 w-full rounded-md border border-[#E5E7EB] px-3 py-1.5 text-sm text-[#0A0A0A] outline-none focus:border-[#0A0A0A] tabular-nums"
                                        />
                                    </div>
                                </div>
                                <p className="text-xs text-[#525252]">
                                    Demo mode — no real charge will be made.
                                </p>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={submitting || status === 'loading'}
                            className="mt-6 w-full rounded-md bg-[#111827] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0A0A0A] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {submitting ? 'Placing order...' : 'Place Order'}
                        </button>
                    </form>
                </div>
            )}
        </div>
    );
}
