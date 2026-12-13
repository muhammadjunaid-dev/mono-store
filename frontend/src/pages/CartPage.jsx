import { Link } from 'react-router-dom';

export default function CartPage() {
    return (
        <div className="mx-auto max-w-4xl px-6 py-12 md:py-16">
            <div className="rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] p-8">
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#525252]">
                    Shopping Bag
                </p>
                <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#0A0A0A]">
                    Your Cart
                </h1>
                <p className="mt-2 text-sm text-[#525252]">
                    Full cart quantity controls and transactional checkout will be connected here in Phase 4.
                </p>
                <div className="mt-6 flex items-center gap-3">
                    <Link
                        to="/products"
                        className="rounded-md bg-[#111827] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0A0A0A]"
                    >
                        Browse Products
                    </Link>
                    <Link
                        to="/dashboard"
                        className="rounded-md border border-[#E5E7EB] bg-white px-4 py-2 text-sm font-medium text-[#0A0A0A] transition-colors hover:bg-[#F9FAFB]"
                    >
                        Back to Dashboard
                    </Link>
                </div>
            </div>
        </div>
    );
}
