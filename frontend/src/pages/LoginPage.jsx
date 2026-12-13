import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { clearAuthError, loginUser } from '../store/slices/authSlice';

export default function LoginPage() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const { token, status, error } = useSelector((state) => state.auth);

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [validationError, setValidationError] = useState('');

    const redirectTo = location.state?.from?.pathname || '/dashboard';

    useEffect(() => {
        dispatch(clearAuthError());
        return () => {
            dispatch(clearAuthError());
        };
    }, [dispatch]);

    if (token) {
        return <Navigate to={redirectTo} replace />;
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setValidationError('');

        const trimmedEmail = email.trim();
        if (!trimmedEmail || !trimmedEmail.includes('@')) {
            setValidationError('Please enter a valid email address.');
            return;
        }
        if (!password) {
            setValidationError('Please enter your password.');
            return;
        }

        const result = await dispatch(loginUser({ email: trimmedEmail, password }));
        if (loginUser.fulfilled.match(result)) {
            navigate(redirectTo, { replace: true });
        }
    };

    const activeError = validationError || error;

    return (
        <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md items-center px-6 py-12">
            <div className="w-full rounded-lg border border-[#E5E7EB] bg-white p-8">
                <h1 className="text-2xl font-semibold tracking-tight text-[#0A0A0A]">
                    Sign in to MONO
                </h1>
                <p className="mt-1.5 text-sm text-[#525252]">
                    Enter your credentials to access your cart and orders.
                </p>

                {activeError && (
                    <div
                        role="alert"
                        className="mt-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                    >
                        {activeError}
                    </div>
                )}

                <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
                    <div>
                        <label htmlFor="login-email" className="block text-sm font-medium text-[#0A0A0A]">
                            Email
                        </label>
                        <input
                            id="login-email"
                            type="email"
                            autoComplete="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@example.com"
                            className="mt-1.5 w-full rounded-md border border-[#E5E7EB] bg-white px-3.5 py-2 text-sm text-[#0A0A0A] outline-none transition-colors focus:border-[#0A0A0A]"
                        />
                    </div>

                    <div>
                        <label htmlFor="login-password" className="block text-sm font-medium text-[#0A0A0A]">
                            Password
                        </label>
                        <input
                            id="login-password"
                            type="password"
                            autoComplete="current-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            className="mt-1.5 w-full rounded-md border border-[#E5E7EB] bg-white px-3.5 py-2 text-sm text-[#0A0A0A] outline-none transition-colors focus:border-[#0A0A0A]"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={status === 'loading'}
                        className="w-full rounded-md bg-[#111827] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0A0A0A] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {status === 'loading' ? 'Signing in...' : 'Sign in'}
                    </button>
                </form>

                <p className="mt-6 text-center text-sm text-[#525252]">
                    New to MONO?{' '}
                    <Link to="/register" className="font-medium text-[#0A0A0A] underline underline-offset-4">
                        Create an account
                    </Link>
                </p>
            </div>
        </div>
    );
}
