import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';
import HomePage from './pages/HomePage';
import ProductsPage from './pages/ProductsPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import CartPage from './pages/CartPage';
import OrdersPage from './pages/OrdersPage';
import { fetchCart } from './store/slices/cartSlice';

const AboutPage = lazy(() => import('./pages/AboutPage'));

export default function App() {
    const dispatch = useDispatch();
    const token = useSelector((state) => state.auth.token);

    useEffect(() => {
        if (token) {
            dispatch(fetchCart());
        }
    }, [dispatch, token]);

    return (
        <BrowserRouter>
            <Navbar />
            <main className="min-h-[calc(100vh-4rem)] bg-white text-[#0A0A0A]">
                <Suspense
                    fallback={
                        <div className="mx-auto max-w-6xl px-6 py-16 text-sm text-[#525252]">
                            Loading...
                        </div>
                    }
                >
                    <Routes>
                        <Route path="/" element={<HomePage />} />
                        <Route path="/about" element={<AboutPage />} />
                        <Route path="/products" element={<ProductsPage />} />
                        <Route path="/login" element={<LoginPage />} />
                        <Route path="/register" element={<RegisterPage />} />

                        <Route element={<PrivateRoute />}>
                            <Route path="/dashboard" element={<DashboardPage />} />
                            <Route path="/cart" element={<CartPage />} />
                            <Route path="/orders" element={<OrdersPage />} />
                        </Route>
                    </Routes>
                </Suspense>
            </main>
        </BrowserRouter>
    );
}
