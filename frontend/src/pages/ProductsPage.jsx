import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { flexRender } from '@tanstack/react-table';
import { getCoreRowModel, useLegacyTable as useReactTable } from '@tanstack/react-table/legacy';
import { ArrowDown, ArrowUp, ArrowUpDown, Check, Minus, Plus, Search } from 'lucide-react';
import { fetchCategories, fetchProducts } from '../store/slices/productsSlice';
import {
    decrementQuantity,
    incrementQuantity,
    resetQuantity,
} from '../store/slices/counterSlice';
import { addToCart } from '../store/slices/cartSlice';

const EMPTY_ROWS = [];

function SortIndicator({ sorted }) {
    if (sorted === 'asc') {
        return <ArrowUp className="h-3.5 w-3.5 text-[#0A0A0A]" />;
    }
    if (sorted === 'desc') {
        return <ArrowDown className="h-3.5 w-3.5 text-[#0A0A0A]" />;
    }
    return <ArrowUpDown className="h-3.5 w-3.5 text-[#525252]" />;
}

export default function ProductsPage() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams, setSearchParams] = useSearchParams();

    const { items, categories, pagination, status, error } = useSelector((state) => state.products);
    const quantities = useSelector((state) => state.counter.quantities);
    const token = useSelector((state) => state.auth.token);

    const initialCategory = searchParams.get('category') || '';
    const [searchInput, setSearchInput] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [category, setCategory] = useState(initialCategory);
    const [sorting, setSorting] = useState([{ id: 'created_at', desc: true }]);
    const [paginationState, setPaginationState] = useState({ pageIndex: 0, pageSize: 8 });
    const [addingId, setAddingId] = useState(null);
    const [addedIds, setAddedIds] = useState({});
    const [actionError, setActionError] = useState('');
    const addedTimersRef = useRef({});

    useEffect(() => {
        dispatch(fetchCategories());
    }, [dispatch]);

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchInput.trim());
            setPaginationState((prev) =>
                prev.pageIndex === 0 ? prev : { ...prev, pageIndex: 0 }
            );
        }, 350);

        return () => clearTimeout(timer);
    }, [searchInput]);

    useEffect(() => {
        const activeSort = sorting[0];
        const sortBy = activeSort?.id || 'created_at';
        const sortOrder = activeSort ? (activeSort.desc ? 'desc' : 'asc') : 'desc';

        dispatch(
            fetchProducts({
                search: debouncedSearch,
                category,
                sortBy,
                sortOrder,
                page: paginationState.pageIndex + 1,
                limit: paginationState.pageSize,
            })
        );
    }, [
        dispatch,
        debouncedSearch,
        category,
        sorting,
        paginationState.pageIndex,
        paginationState.pageSize,
    ]);

    useEffect(() => {
        const timers = addedTimersRef.current;
        return () => {
            Object.values(timers).forEach((timerId) => clearTimeout(timerId));
        };
    }, []);

    const handleCategoryChange = (nextCategory) => {
        setCategory(nextCategory);
        setPaginationState((prev) => ({ ...prev, pageIndex: 0 }));
        if (nextCategory) {
            setSearchParams({ category: nextCategory }, { replace: true });
        } else {
            setSearchParams({}, { replace: true });
        }
    };

    const handlePageSizeChange = (nextLimit) => {
        setPaginationState({ pageIndex: 0, pageSize: Number(nextLimit) });
    };

    const handleResetFilters = () => {
        setSearchInput('');
        setDebouncedSearch('');
        setCategory('');
        setSearchParams({}, { replace: true });
        setSorting([{ id: 'created_at', desc: true }]);
        setPaginationState((prev) => ({ ...prev, pageIndex: 0 }));
    };

    const handleAddToCart = useCallback(async (product) => {
        setActionError('');

        if (!token) {
            navigate('/login', { state: { from: location } });
            return;
        }

        const quantity = Math.min(quantities[product.id] ?? 1, product.stock);
        setAddingId(product.id);

        const result = await dispatch(addToCart({ productId: product.id, quantity }));
        setAddingId(null);

        if (addToCart.fulfilled.match(result)) {
            dispatch(resetQuantity(product.id));
            setAddedIds((prev) => ({ ...prev, [product.id]: true }));
            if (addedTimersRef.current[product.id]) {
                clearTimeout(addedTimersRef.current[product.id]);
            }
            addedTimersRef.current[product.id] = setTimeout(() => {
                setAddedIds((prev) => {
                    const next = { ...prev };
                    delete next[product.id];
                    return next;
                });
            }, 1500);
        } else {
            setActionError(result.payload || 'Unable to add item to cart.');
        }
    }, [token, navigate, location, quantities, dispatch]);

    const columns = useMemo(
        () => [
            {
                id: 'product',
                header: 'Product',
                enableSorting: false,
                cell: ({ row }) => {
                    const product = row.original;
                    return (
                        <div className="flex items-center gap-3.5">
                            <img
                                src={product.image_url}
                                alt={product.name}
                                className="h-12 w-12 shrink-0 rounded-md border border-[#E5E7EB] bg-[#F9FAFB] object-cover"
                                loading="lazy"
                            />
                            <div className="min-w-0 max-w-xs">
                                <p className="truncate text-sm font-semibold text-[#0A0A0A]">
                                    {product.name}
                                </p>
                                <p className="mt-0.5 truncate text-xs text-[#525252]">
                                    {product.description}
                                </p>
                            </div>
                        </div>
                    );
                },
            },
            {
                accessorKey: 'category_name',
                header: 'Category',
                enableSorting: false,
                cell: ({ row }) => (
                    <span className="inline-flex rounded-full border border-[#E5E7EB] bg-[#F9FAFB] px-2.5 py-0.5 text-xs font-medium text-[#525252]">
                        {row.original.category_name}
                    </span>
                ),
            },
            {
                accessorKey: 'price',
                enableSorting: true,
                header: ({ column }) => (
                    <button
                        type="button"
                        onClick={column.getToggleSortingHandler()}
                        className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-[#525252] transition-colors hover:text-[#0A0A0A]"
                    >
                        <span>Price</span>
                        <SortIndicator sorted={column.getIsSorted()} />
                    </button>
                ),
                cell: ({ row }) => (
                    <span className="text-sm font-medium text-[#0A0A0A] tabular-nums">
                        ${Number(row.original.price).toFixed(2)}
                    </span>
                ),
            },
            {
                accessorKey: 'stock',
                enableSorting: true,
                header: ({ column }) => (
                    <button
                        type="button"
                        onClick={column.getToggleSortingHandler()}
                        className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-[#525252] transition-colors hover:text-[#0A0A0A]"
                    >
                        <span>Stock</span>
                        <SortIndicator sorted={column.getIsSorted()} />
                    </button>
                ),
                cell: ({ row }) => {
                    const stock = row.original.stock;
                    if (stock <= 0) {
                        return (
                            <span className="text-xs font-medium text-red-600 tabular-nums">
                                Out of stock
                            </span>
                        );
                    }
                    return (
                        <span className="text-xs text-[#525252] tabular-nums">
                            {stock} in stock
                        </span>
                    );
                },
            },
            {
                id: 'quantity',
                header: 'Quantity',
                enableSorting: false,
                cell: ({ row }) => {
                    const product = row.original;
                    const qty = quantities[product.id] ?? 1;
                    const outOfStock = product.stock <= 0;

                    return (
                        <div className="inline-flex items-center rounded-md border border-[#E5E7EB] bg-white">
                            <button
                                type="button"
                                aria-label={`Decrease quantity for ${product.name}`}
                                onClick={() => dispatch(decrementQuantity(product.id))}
                                disabled={outOfStock || qty <= 1}
                                className="px-2 py-1.5 text-[#525252] transition-colors hover:bg-[#F9FAFB] hover:text-[#0A0A0A] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="min-w-8 px-2 text-center text-xs font-medium text-[#0A0A0A] tabular-nums">
                                {outOfStock ? 0 : qty}
                            </span>
                            <button
                                type="button"
                                aria-label={`Increase quantity for ${product.name}`}
                                onClick={() => dispatch(incrementQuantity(product.id))}
                                disabled={outOfStock || qty >= product.stock || qty >= 99}
                                className="px-2 py-1.5 text-[#525252] transition-colors hover:bg-[#F9FAFB] hover:text-[#0A0A0A] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <Plus className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    );
                },
            },
            {
                id: 'action',
                header: '',
                enableSorting: false,
                cell: ({ row }) => {
                    const product = row.original;
                    const isAdding = addingId === product.id;
                    const isAdded = Boolean(addedIds[product.id]);
                    const outOfStock = product.stock <= 0;

                    return (
                        <div className="flex justify-end">
                            <button
                                type="button"
                                onClick={() => handleAddToCart(product)}
                                disabled={outOfStock || isAdding}
                                className={`inline-flex min-w-28 items-center justify-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                                    isAdded
                                        ? 'border border-emerald-200 bg-emerald-50 text-emerald-700'
                                        : 'bg-[#111827] text-white hover:bg-[#0A0A0A]'
                                }`}
                            >
                                {isAdded ? (
                                    <>
                                        <Check className="h-3.5 w-3.5" />
                                        <span>Added</span>
                                    </>
                                ) : isAdding ? (
                                    <span>Adding...</span>
                                ) : (
                                    <span>Add to Cart</span>
                                )}
                            </button>
                        </div>
                    );
                },
            },
        ],
        [quantities, addingId, addedIds, dispatch, handleAddToCart]
    );

    const table = useReactTable({
        data: items ?? EMPTY_ROWS,
        columns,
        pageCount: pagination.totalPages || 0,
        state: {
            sorting,
            pagination: paginationState,
        },
        onSortingChange: (updater) => {
            setSorting(updater);
            setPaginationState((prev) => ({ ...prev, pageIndex: 0 }));
        },
        onPaginationChange: setPaginationState,
        getCoreRowModel: getCoreRowModel(),
        manualPagination: true,
        manualSorting: true,
        manualFiltering: true,
    });

    const totalPages = pagination.totalPages || 0;
    const currentPage = totalPages === 0 ? 0 : pagination.page;
    const isInitialLoading = status === 'loading' && items.length === 0;

    return (
        <div className="mx-auto max-w-6xl px-6 py-12 md:py-16">
            <div className="border-b border-[#E5E7EB] pb-6">
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#525252]">
                    Catalog
                </p>
                <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#0A0A0A]">
                    MONO Essentials
                </h1>
                <p className="mt-1.5 text-sm text-[#525252]">
                    Search, filter, and sort hardware across all studio categories.
                </p>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex-1 sm:max-w-sm">
                    <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#525252]" />
                    <input
                        type="search"
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        placeholder="Search keyboards, audio, lighting..."
                        aria-label="Search products"
                        className="w-full rounded-md border border-[#E5E7EB] bg-white py-2 pr-3 pl-9 text-sm text-[#0A0A0A] outline-none transition-colors focus:border-[#0A0A0A]"
                    />
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <select
                        value={category}
                        onChange={(e) => handleCategoryChange(e.target.value)}
                        aria-label="Filter by category"
                        className="rounded-md border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#0A0A0A] outline-none transition-colors focus:border-[#0A0A0A]"
                    >
                        <option value="">All Categories</option>
                        {categories.map((cat) => (
                            <option key={cat.id} value={cat.slug}>
                                {cat.name}
                            </option>
                        ))}
                    </select>

                    <select
                        value={paginationState.pageSize}
                        onChange={(e) => handlePageSizeChange(e.target.value)}
                        aria-label="Items per page"
                        className="rounded-md border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#0A0A0A] outline-none transition-colors focus:border-[#0A0A0A] tabular-nums"
                    >
                        <option value={8}>8 per page</option>
                        <option value={12}>12 per page</option>
                        <option value={24}>24 per page</option>
                    </select>
                </div>
            </div>

            {(error || actionError) && (
                <div
                    role="alert"
                    className="mt-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                    {actionError || error}
                </div>
            )}

            <div className="mt-6 overflow-hidden rounded-lg border border-[#E5E7EB] bg-white">
                {isInitialLoading ? (
                    <div className="divide-y divide-[#E5E7EB]">
                        {Array.from({ length: 5 }).map((_, idx) => (
                            <div key={idx} className="flex items-center justify-between gap-4 px-6 py-4">
                                <div className="flex items-center gap-3.5">
                                    <div className="h-12 w-12 animate-pulse rounded-md bg-neutral-100" />
                                    <div className="space-y-2">
                                        <div className="h-4 w-44 animate-pulse rounded bg-neutral-100" />
                                        <div className="h-3 w-64 animate-pulse rounded bg-neutral-100" />
                                    </div>
                                </div>
                                <div className="h-8 w-24 animate-pulse rounded bg-neutral-100" />
                            </div>
                        ))}
                    </div>
                ) : items.length === 0 ? (
                    <div className="px-6 py-16 text-center">
                        <p className="text-sm font-medium text-[#0A0A0A]">No products found</p>
                        <p className="mt-1 text-sm text-[#525252]">
                            Try clearing your search or selecting a different category.
                        </p>
                        <button
                            type="button"
                            onClick={handleResetFilters}
                            className="mt-5 rounded-md border border-[#E5E7EB] bg-white px-4 py-2 text-sm font-medium text-[#0A0A0A] transition-colors hover:bg-[#F9FAFB]"
                        >
                            Reset filters
                        </button>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-left">
                            <thead className="border-b border-[#E5E7EB] bg-[#F9FAFB]">
                                {table.getHeaderGroups().map((headerGroup) => (
                                    <tr key={headerGroup.id}>
                                        {headerGroup.headers.map((header) => (
                                            <th
                                                key={header.id}
                                                className="px-5 py-3 text-xs font-medium uppercase tracking-wider text-[#525252]"
                                            >
                                                {header.isPlaceholder
                                                    ? null
                                                    : flexRender(
                                                          header.column.columnDef.header,
                                                          header.getContext()
                                                      )}
                                            </th>
                                        ))}
                                    </tr>
                                ))}
                            </thead>
                            <tbody className="divide-y divide-[#E5E7EB]">
                                {table.getRowModel().rows.map((row) => (
                                    <tr
                                        key={row.id}
                                        className={`transition-colors hover:bg-[#F9FAFB] ${
                                            status === 'loading' ? 'opacity-60' : ''
                                        }`}
                                    >
                                        {row.getVisibleCells().map((cell) => (
                                            <td key={cell.id} className="px-5 py-4 align-middle">
                                                {flexRender(
                                                    cell.column.columnDef.cell,
                                                    cell.getContext()
                                                )}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <div className="mt-6 flex flex-col items-center justify-between gap-4 sm:flex-row">
                <p className="text-sm text-[#525252] tabular-nums">
                    Showing page {currentPage} of {totalPages} ({pagination.totalItems} products)
                </p>

                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() =>
                            setPaginationState((prev) => ({
                                ...prev,
                                pageIndex: Math.max(0, prev.pageIndex - 1),
                            }))
                        }
                        disabled={paginationState.pageIndex === 0 || status === 'loading'}
                        className="rounded-md border border-[#E5E7EB] bg-white px-3.5 py-1.5 text-sm font-medium text-[#0A0A0A] transition-colors hover:bg-[#F9FAFB] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        Previous
                    </button>
                    <button
                        type="button"
                        onClick={() =>
                            setPaginationState((prev) => ({
                                ...prev,
                                pageIndex: prev.pageIndex + 1,
                            }))
                        }
                        disabled={
                            totalPages === 0 ||
                            paginationState.pageIndex + 1 >= totalPages ||
                            status === 'loading'
                        }
                        className="rounded-md border border-[#E5E7EB] bg-white px-3.5 py-1.5 text-sm font-medium text-[#0A0A0A] transition-colors hover:bg-[#F9FAFB] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        Next
                    </button>
                </div>
            </div>
        </div>
    );
}
