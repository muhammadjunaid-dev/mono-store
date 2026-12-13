import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCategories, fetchProducts } from '../store/slices/productsSlice';

export default function ProductsPage() {
    const dispatch = useDispatch();
    const { items, categories, pagination, status, error } = useSelector((state) => state.products);

    useEffect(() => {
        dispatch(fetchCategories());
        dispatch(fetchProducts({ page: 1, limit: 8 }));
    }, [dispatch]);

    return (
        <div className="mx-auto max-w-6xl px-6 py-12 md:py-16">
            <div className="flex flex-col justify-between gap-4 border-b border-[#E5E7EB] pb-8 sm:flex-row sm:items-end">
                <div>
                    <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#525252]">
                        Catalog
                    </p>
                    <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#0A0A0A]">
                        MONO Essentials
                    </h1>
                    <p className="mt-1.5 text-sm text-[#525252]">
                        Showing {items.length} of {pagination.totalItems} products across {categories.length} categories.
                    </p>
                </div>
                <span className="inline-flex items-center rounded-md border border-[#E5E7EB] bg-[#F9FAFB] px-3 py-1.5 text-xs font-medium text-[#525252]">
                    Phase 4 interactive filters &amp; table shell
                </span>
            </div>

            {status === 'loading' && (
                <p className="mt-10 text-sm text-[#525252]">Loading products...</p>
            )}

            {status === 'failed' && (
                <div
                    role="alert"
                    className="mt-8 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                    {error || 'Unable to load products right now.'}
                </div>
            )}

            {status === 'succeeded' && (
                <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {items.map((product) => (
                        <article
                            key={product.id}
                            className="flex flex-col justify-between rounded-lg border border-[#E5E7EB] bg-white p-5"
                        >
                            <div>
                                <div className="aspect-square overflow-hidden rounded-md bg-[#F9FAFB]">
                                    <img
                                        src={product.image_url}
                                        alt={product.name}
                                        className="h-full w-full object-cover"
                                        loading="lazy"
                                    />
                                </div>
                                <p className="mt-4 text-xs font-medium uppercase tracking-wider text-[#525252]">
                                    {product.category_name}
                                </p>
                                <h2 className="mt-1 text-sm font-medium text-[#0A0A0A]">
                                    {product.name}
                                </h2>
                            </div>
                            <div className="mt-4 flex items-center justify-between border-t border-[#E5E7EB] pt-3">
                                <span className="text-sm font-semibold text-[#0A0A0A] tabular-nums">
                                    ${Number(product.price).toFixed(2)}
                                </span>
                                <span className="text-xs text-[#525252] tabular-nums">
                                    {product.stock} in stock
                                </span>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </div>
    );
}
