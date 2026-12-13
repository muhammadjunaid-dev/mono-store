const ARCHITECTURE_PILLARS = [
    {
        title: 'PostgreSQL + Parameterized SQL',
        detail: 'Relational schema with strict CHECK constraints, row-level FOR UPDATE checkout locking, and zero ORM abstraction.',
    },
    {
        title: 'Express 5 REST API',
        detail: 'Zod request validation, bcryptjs password hashing, HS256 JWT authentication, Helmet headers, and tiered rate limiting.',
    },
    {
        title: 'React + Redux Toolkit',
        detail: 'Modular slices for authentication, catalog queries, per-item quantity counters, and server-synchronized cart state.',
    },
    {
        title: 'TanStack Table + Code Splitting',
        detail: 'Lazy-loaded route bundles with React.lazy and structured tabular data views built for speed and clarity.',
    },
];

export default function AboutPage() {
    return (
        <div className="mx-auto max-w-4xl px-6 py-16 md:py-24">
            <section className="space-y-4">
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#525252]">
                    About MONO
                </p>
                <h1 className="text-3xl font-semibold tracking-tight text-[#0A0A0A] sm:text-4xl">
                    Built on restraint, durability, and transparent engineering.
                </h1>
                <p className="max-w-2xl text-base leading-relaxed text-[#525252]">
                    MONO designs quiet hardware for people who care about tactile precision and uncluttered workspaces—backed by a PERN commerce stack engineered from first principles.
                </p>
            </section>

            <section className="mt-12 border-t border-[#E5E7EB] pt-12">
                <h2 className="text-lg font-medium text-[#0A0A0A]">System Architecture</h2>
                <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
                    {ARCHITECTURE_PILLARS.map((pillar) => (
                        <div
                            key={pillar.title}
                            className="rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] p-6"
                        >
                            <h3 className="text-sm font-semibold text-[#0A0A0A]">{pillar.title}</h3>
                            <p className="mt-2 text-sm leading-relaxed text-[#525252]">
                                {pillar.detail}
                            </p>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}
