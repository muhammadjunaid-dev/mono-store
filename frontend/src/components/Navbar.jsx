import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { LogOut, ShoppingBag } from 'lucide-react';
import { logout } from '../store/slices/authSlice';
import { clearCartLocal } from '../store/slices/cartSlice';

const navLinkClass = ({ isActive }) =>
    `text-sm transition-colors ${
        isActive ? 'font-medium text-[#0A0A0A]' : 'text-[#525252] hover:text-[#0A0A0A]'
    }`;

export default function Navbar() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { token, user } = useSelector((state) => state.auth);
    const itemCount = useSelector((state) => state.cart.itemCount);

    const handleLogout = () => {
        dispatch(logout());
        dispatch(clearCartLocal());
        navigate('/');
    };

    return (
        <header className="sticky top-0 z-30 border-b border-[#E5E7EB] bg-white/90 backdrop-blur">
            <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
                <div className="flex items-center gap-8">
                    <Link
                        to="/"
                        className="text-base font-semibold tracking-[0.18em] text-[#0A0A0A]"
                    >
                        MONO
                    </Link>

                    <nav className="hidden items-center gap-6 sm:flex" aria-label="Primary navigation">
                        <NavLink to="/" end className={navLinkClass}>
                            Home
                        </NavLink>
                        <NavLink to="/products" className={navLinkClass}>
                            Products
                        </NavLink>
                        <NavLink to="/about" className={navLinkClass}>
                            About
                        </NavLink>
                        {token && (
                            <>
                                <NavLink to="/dashboard" className={navLinkClass}>
                                    Dashboard
                                </NavLink>
                                <NavLink to="/orders" className={navLinkClass}>
                                    Orders
                                </NavLink>
                            </>
                        )}
                    </nav>
                </div>

                <div className="flex items-center gap-4">
                    {token ? (
                        <>
                            <NavLink
                                to="/cart"
                                className="inline-flex items-center gap-2 rounded-md border border-[#E5E7EB] bg-[#F9FAFB] px-3 py-1.5 text-sm font-medium text-[#0A0A0A] transition-colors hover:border-neutral-300"
                            >
                                <ShoppingBag className="h-4 w-4 text-[#525252]" />
                                <span>Cart</span>
                                <span className="inline-flex min-w-5 items-center justify-center rounded bg-[#111827] px-1.5 py-0.5 text-xs font-medium text-white tabular-nums">
                                    {itemCount}
                                </span>
                            </NavLink>

                            <span className="hidden text-sm text-[#525252] md:inline">
                                {user?.name || 'Account'}
                            </span>

                            <button
                                type="button"
                                onClick={handleLogout}
                                className="inline-flex items-center gap-1.5 rounded-md border border-[#E5E7EB] px-3 py-1.5 text-sm font-medium text-[#0A0A0A] transition-colors hover:bg-[#F9FAFB]"
                            >
                                <LogOut className="h-4 w-4 text-[#525252]" />
                                <span>Logout</span>
                            </button>
                        </>
                    ) : (
                        <>
                            <Link
                                to="/login"
                                className="text-sm font-medium text-[#525252] transition-colors hover:text-[#0A0A0A]"
                            >
                                Sign in
                            </Link>
                            <Link
                                to="/register"
                                className="rounded-md bg-[#111827] px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0A0A0A]"
                            >
                                Register
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </header>
    );
}
