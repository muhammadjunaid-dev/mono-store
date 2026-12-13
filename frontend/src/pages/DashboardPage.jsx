import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ArrowRight, Package, ShoppingBag, User } from 'lucide-react';
import { fetchCurrentUser } from '../store/slices/authSlice';
import { fetchCart } from '../store/slices/cartSlice';

export default function DashboardPage() {
    const dispatch = useDispatch();
    const { token, user } = useSelector((state) => state.auth);
    const { itemCount, totalAmount } = useSelector((state) => state.cart);

    useEffect(() => {
        if (token) {
            dispatch(fetchCart());
            if (!user) {
                dispatch(fetchCurrentUser());
            }
        }
    }, [dispatch, token, user]);

    return (
        <div className="mx-auto max-w-5xl px-6 py-12 md:py-16">
            <div className="border-b border-[#E5E7EB] pb-8">
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#525252]">
                    Account
                </p>
                <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#0A0A0A]">
                    Welcome back{user?.name ? `, ${user.name}` : ''}
                </h1>
                <p className="mt-1.5 text-sm text-[#525252]">
                    Manage your MONO Store profile, saved cart, and order history.
                </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
                <div className="rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] p-6">
                    <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[#525252]">
                        <User className="h-4 w-4" />
                        <span>Profile</span>
                    </div>
                    <p className="mt-4 text-base font-medium text-[#0A0A0A]">
                        {user?.name || 'Member'}
                    </p>
                    <p className="mt-1 text-sm text-[#525252]">
                        {user?.email || 'Authenticated session'}
                    </p>
                </div>

                <div className="rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] p-6">
                    <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[#525252]">
                        <ShoppingBag className="h-4 w-4" />
                        <span>Cart Items</span>
                    </div>
                    <p className="mt-4 text-3xl font-semibold text-[#0A0A0A] tabular-nums">
                        {itemCount}
                    </p>
                    <p className="mt-1 text-sm text-[#525252]">
                        Items currently in your bag
                    </p>
                </div>

                <div className="rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] p-6">
                    <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[#525252]">
                        <Package className="h-4 w-4" />
                        <span>Cart Total</span>
                    </div>
                    <p className="mt-4 text-3xl font-semibold text-[#0A0A0A] tabular-nums">
                        ${Number(totalAmount || 0).toFixed(2)}
                    </p>
                    <p className="mt-1 text-sm text-[#525252]">
                        Subtotal before checkout
                    </p>
                </div>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Link
                    to="/products"
                    className="flex items-center justify-between rounded-lg border border-[#E5E7EB] bg-white px-5 py-4 text-sm font-medium text-[#0A0A0A] transition-colors hover:bg-[#F9FAFB]"
                >
                    <span>Browse Products</span>
                    <ArrowRight className="h-4 w-4 text-[#525252]" />
                </Link>
                <Link
                    to="/cart"
                    className="flex items-center justify-between rounded-lg border border-[#E5E7EB] bg-white px-5 py-4 text-sm font-medium text-[#0A0A0A] transition-colors hover:bg-[#F9FAFB]"
                >
                    <span>Open Cart</span>
                    <ArrowRight className="h-4 w-4 text-[#525252]" />
                </Link>
                <Link
                    to="/orders"
                    className="flex items-center justify-between rounded-lg border border-[#E5E7EB] bg-white px-5 py-4 text-sm font-medium text-[#0A0A0A] transition-colors hover:bg-[#F9FAFB]"
                >
                    <span>View Orders</span>
                    <ArrowRight className="h-4 w-4 text-[#525252]" />
                </Link>
            </div>
        </div>
    );
}
