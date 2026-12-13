import { Link } from 'react-router-dom';
import { ArrowRight, Headphones, Keyboard, LampDesk, Layers } from 'lucide-react';

const CATEGORIES = [
    {
        name: 'Keyboards',
        slug: 'keyboards',
        description: 'CNC-machined aluminum boards, PBT keycaps, and coiled cables.',
        icon: Keyboard,
    },
    {
        name: 'Audio',
        slug: 'audio',
        description: 'Planar headphones, desktop DACs, and nearfield studio monitors.',
        icon: Headphones,
    },
    {
        name: 'Desk Accessories',
        slug: 'desk-accessories',
        description: 'Merino felt mats, dual-level risers, and billet catchalls.',
        icon: Layers,
    },
    {
        name: 'Lighting',
        slug: 'lighting',
        description: 'Asymmetric monitor bars, cantilever lamps, and ambient glass.',
        icon: LampDesk,
    },
];

export default function HomePage() {
    return (
        <div className="mx-auto max-w-6xl px-6 py-16 md:py-24">
            <section className="max-w-2xl space-y-6">
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#525252]">
                    MONO Hardware Studio
                </p>
                <h1 className="text-4xl font-semibold tracking-tight text-[#0A0A0A] sm:text-5xl">
                    Precision desk and audio essentials, stripped to what matters.
                </h1>
                <p className="text-base leading-relaxed text-[#525252] sm:text-lg">
                    Architectural tools crafted in anodized aluminum, merino felt, and matte glass for focused everyday workspaces.
                </p>
                <div className="flex flex-wrap items-center gap-4 pt-2">
                    <Link
                        to="/products"
                        className="inline-flex items-center gap-2 rounded-md bg-[#111827] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0A0A0A]"
                    >
                        <span>Browse catalog</span>
                        <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                        to="/about"
                        className="inline-flex items-center rounded-md border border-[#E5E7EB] px-5 py-2.5 text-sm font-medium text-[#0A0A0A] transition-colors hover:bg-[#F9FAFB]"
                    >
                        Our approach
                    </Link>
                </div>
            </section>

            <section className="mt-20 border-t border-[#E5E7EB] pt-12">
                <div className="mb-8 flex items-baseline justify-between">
                    <h2 className="text-lg font-medium text-[#0A0A0A]">Categories</h2>
                    <Link
                        to="/products"
                        className="text-sm font-medium text-[#525252] transition-colors hover:text-[#0A0A0A]"
                    >
                        View all 24 items
                    </Link>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {CATEGORIES.map((category) => {
                        const Icon = category.icon;
                        return (
                            <Link
                                key={category.slug}
                                to={`/products?category=${category.slug}`}
                                className="group flex flex-col justify-between rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] p-6 transition-colors hover:border-neutral-300 hover:bg-white"
                            >
                                <div>
                                    <Icon className="h-5 w-5 text-[#0A0A0A]" />
                                    <h3 className="mt-4 text-base font-medium text-[#0A0A0A]">
                                        {category.name}
                                    </h3>
                                    <p className="mt-2 text-sm leading-relaxed text-[#525252]">
                                        {category.description}
                                    </p>
                                </div>
                                <span className="mt-6 inline-flex items-center gap-1 text-xs font-medium text-[#0A0A0A]">
                                    Explore
                                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                                </span>
                            </Link>
                        );
                    })}
                </div>
            </section>
        </div>
    );
}
