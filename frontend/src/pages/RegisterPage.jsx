import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { clearAuthError, registerUser } from '../store/slices/authSlice';

export default function RegisterPage() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const { token, status, error } = useSelector((state) => state.auth);

    const [name, setName] = useState('');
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

        const trimmedName = name.trim();
        const trimmedEmail = email.trim();

        if (trimmedName.length < 2) {
            setValidationError('Name must be at least 2 characters.');
            return;
        }
        if (!trimmedEmail || !trimmedEmail.includes('@')) {
            setValidationError('Please enter a valid email address.');
            return;
        }
        if (password.length < 8) {
            setValidationError('Password must be at least 8 characters.');
            return;
        }

        const result = await dispatch(
            registerUser({ name: trimmedName, email: trimmedEmail, password })
        );
        if (registerUser.fulfilled.match(result)) {
            navigate(redirectTo, { replace: true });
        }
    };

    const activeError = validationError || error;

    return (
        <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md items-center px-6 py-12">
            <div className="w-full rounded-lg border border-[#E5E7EB] bg-white p-8">
                <h1 className="text-2xl font-semibold tracking-tight text-[#0A0A0A]">
                    Create your account
                </h1>
                <p className="mt-1.5 text-sm text-[#525252]">
                    Register to save your cart and track your MONO orders.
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
                        <label htmlFor="register-name" className="block text-sm font-medium text-[#0A0A0A]">
                            Full name
                        </label>
                        <input
                            id="register-name"
                            type="text"
                            autoComplete="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Ada Lovelace"
                            className="mt-1.5 w-full rounded-md border border-[#E5E7EB] bg-white px-3.5 py-2 text-sm text-[#0A0A0A] outline-none transition-colors focus:border-[#0A0A0A]"
                        />
                    </div>

                    <div>
                        <label htmlFor="register-email" className="block text-sm font-medium text-[#0A0A0A]">
                            Email
                        </label>
                        <input
                            id="register-email"
                            type="email"
                            autoComplete="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@example.com"
                            className="mt-1.5 w-full rounded-md border border-[#E5E7EB] bg-white px-3.5 py-2 text-sm text-[#0A0A0A] outline-none transition-colors focus:border-[#0A0A0A]"
                        />
                    </div>

                    <div>
                        <label htmlFor="register-password" className="block text-sm font-medium text-[#0A0A0A]">
                            Password
                        </label>
                        <input
                            id="register-password"
                            type="password"
                            autoComplete="new-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Minimum 8 characters"
                            className="mt-1.5 w-full rounded-md border border-[#E5E7EB] bg-white px-3.5 py-2 text-sm text-[#0A0A0A] outline-none transition-colors focus:border-[#0A0A0A]"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={status === 'loading'}
                        className="w-full rounded-md bg-[#111827] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0A0A0A] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {status === 'loading' ? 'Creating account...' : 'Create account'}
                    </button>
                </form>

                <p className="mt-6 text-center text-sm text-[#525252]">
                    Already have an account?{' '}
                    <Link to="/login" className="font-medium text-[#0A0A0A] underline underline-offset-4">
                        Sign in
                    </Link>
                </p>
            </div>
        </div>
    );
}
