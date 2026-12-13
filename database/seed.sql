-- MONO Store — Phase 1 Seed Data (4 Categories, 24 Products)

INSERT INTO categories (name, slug) VALUES
    ('Keyboards', 'keyboards'),
    ('Audio', 'audio'),
    ('Desk Accessories', 'desk-accessories'),
    ('Lighting', 'lighting');

INSERT INTO products (name, description, price, stock, image_url, category_id) VALUES
    -- Keyboards (6)
    (
        'MONO K1 Aluminum 65%',
        'CNC-machined anodized aluminum 65% mechanical keyboard with gasket mount and hot-swap PCB.',
        249.00,
        18,
        'https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=900&q=80',
        (SELECT id FROM categories WHERE slug = 'keyboards')
    ),
    (
        'MONO K2 Compact 75% Wireless',
        'Tri-mode wireless mechanical keyboard with low-profile PBT keycaps and tactile switches.',
        189.00,
        25,
        'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80',
        (SELECT id FROM categories WHERE slug = 'keyboards')
    ),
    (
        'MONO TKL Studio Edition',
        'Tenkeyless acoustic-dampened chassis finished in matte obsidian with factory-lubed linear switches.',
        279.00,
        12,
        'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=900&q=80',
        (SELECT id FROM categories WHERE slug = 'keyboards')
    ),
    (
        'MONO Numpad Pro',
        'Dedicated machined aluminum mechanical numpad with programmable rotary encoder.',
        89.00,
        30,
        'https://images.unsplash.com/photo-1541140532154-b024d705b90a?auto=format&fit=crop&w=900&q=80',
        (SELECT id FROM categories WHERE slug = 'keyboards')
    ),
    (
        'MONO Monochrome PBT Keycap Set',
        '142-key dye-sublimated matte PBT keycap set in slate gray and chalk white.',
        69.00,
        42,
        'https://images.unsplash.com/photo-1601445638532-3c6f6c3aa1d6?auto=format&fit=crop&w=900&q=80',
        (SELECT id FROM categories WHERE slug = 'keyboards')
    ),
    (
        'MONO Coiled Aviator Cable',
        'Double-sleeved paracord USB-C keyboard cable with matte black detachable push-pull connector.',
        49.00,
        45,
        'https://images.unsplash.com/photo-1527814050087-3793815479db?auto=format&fit=crop&w=900&q=80',
        (SELECT id FROM categories WHERE slug = 'keyboards')
    ),

    -- Audio (6)
    (
        'MONO Studio Reference Headphones',
        'Open-back planar magnetic studio headphones tuned for neutral detail and long listening sessions.',
        349.00,
        9,
        'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
        (SELECT id FROM categories WHERE slug = 'audio')
    ),
    (
        'MONO ANC Wireless Over-Ear',
        'Minimalist adaptive noise-canceling headphones with 40-hour battery life and USB-C lossless audio.',
        299.00,
        16,
        'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=900&q=80',
        (SELECT id FROM categories WHERE slug = 'audio')
    ),
    (
        'MONO Nearfield Desktop Monitors',
        'Matched pair of compact active studio monitors with woven Kevlar woofers and matte enclosures.',
        329.00,
        8,
        'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=900&q=80',
        (SELECT id FROM categories WHERE slug = 'audio')
    ),
    (
        'MONO Desktop DAC & Amp',
        'Balanced solid-state headphone amplifier and 32-bit DAC housed in brushed gunmetal aluminum.',
        199.00,
        14,
        'https://images.unsplash.com/photo-1558089687-f282ffcbc126?auto=format&fit=crop&w=900&q=80',
        (SELECT id FROM categories WHERE slug = 'audio')
    ),
    (
        'MONO Condenser Desk Mic',
        'Cardioid USB-C studio microphone with integrated shock mount and zero-latency monitoring.',
        149.00,
        22,
        'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=900&q=80',
        (SELECT id FROM categories WHERE slug = 'audio')
    ),
    (
        'MONO Aluminum Headphone Stand',
        'Weighted anodized aluminum headphone rest with recessed cable channel and silicone pad.',
        59.00,
        36,
        'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=900&q=80',
        (SELECT id FROM categories WHERE slug = 'audio')
    ),

    -- Desk Accessories (6)
    (
        'MONO Merino Wool Desk Mat',
        'Architectural 900x400mm charcoal merino felt desk pad with stitched perimeter and non-slip base.',
        54.00,
        48,
        'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?auto=format&fit=crop&w=900&q=80',
        (SELECT id FROM categories WHERE slug = 'desk-accessories')
    ),
    (
        'MONO Dual-Level Monitor Riser',
        'Walnut and powder-coated steel monitor shelf creating hidden storage for laptops and notebooks.',
        159.00,
        15,
        'https://images.unsplash.com/photo-1593062096033-9a26b09da705?auto=format&fit=crop&w=900&q=80',
        (SELECT id FROM categories WHERE slug = 'desk-accessories')
    ),
    (
        'MONO Machined Catchall Tray',
        'Solid billet aluminum valet tray with cork lining for pens, SD cards, and everyday carry.',
        45.00,
        40,
        'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=900&q=80',
        (SELECT id FROM categories WHERE slug = 'desk-accessories')
    ),
    (
        'MONO Vertical Laptop Dock',
        'Precision-milled vertical stand with micro-suede inserts for clean single-cable desk setups.',
        69.00,
        28,
        'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=900&q=80',
        (SELECT id FROM categories WHERE slug = 'desk-accessories')
    ),
    (
        'MONO Magnetic Cable Anchor Set',
        'Set of three weighted steel cable anchors with interchangeable magnetic routing collars.',
        29.00,
        50,
        'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80',
        (SELECT id FROM categories WHERE slug = 'desk-accessories')
    ),
    (
        'MONO Leather Wrist Rest',
        'Full-grain matte black vegetable-tanned leather wrist rest sized for 65% and 75% keyboards.',
        44.00,
        34,
        'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=900&q=80',
        (SELECT id FROM categories WHERE slug = 'desk-accessories')
    ),

    -- Lighting (6)
    (
        'MONO Halo Monitor Light Bar',
        'Asymmetric optical monitor bar that illuminates the desk surface with zero screen glare.',
        119.00,
        24,
        'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80',
        (SELECT id FROM categories WHERE slug = 'lighting')
    ),
    (
        'MONO Cantilever Architect Lamp',
        'Counterbalanced matte black aluminum task lamp with stepless dimming and 95+ CRI LED array.',
        219.00,
        11,
        'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=900&q=80',
        (SELECT id FROM categories WHERE slug = 'lighting')
    ),
    (
        'MONO Frosted Glass Ambient Orb',
        'Hand-blown opal glass sphere on a machined steel base delivering warm 2700K indirect glow.',
        95.00,
        20,
        'https://images.unsplash.com/photo-1540932239986-30128078f3c5?auto=format&fit=crop&w=900&q=80',
        (SELECT id FROM categories WHERE slug = 'lighting')
    ),
    (
        'MONO Linear Wall Sconce',
        'Minimalist aluminum linear wall light with magnetic mount and rechargeable USB-C battery.',
        85.00,
        27,
        'https://images.unsplash.com/photo-1565814329452-e1efa11c5b89?auto=format&fit=crop&w=900&q=80',
        (SELECT id FROM categories WHERE slug = 'lighting')
    ),
    (
        'MONO Cordless Task Lantern',
        'Portable anodized desk and shelf lantern with three-stage touch dimming and 24-hour runtime.',
        129.00,
        19,
        'https://images.unsplash.com/photo-1534105615256-13940a56ff44?auto=format&fit=crop&w=900&q=80',
        (SELECT id FROM categories WHERE slug = 'lighting')
    ),
    (
        'MONO Bias Light Strip',
        'D65 true-white 6500K monitor backlight strip designed to reduce eye strain in dark studios.',
        39.00,
        46,
        'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=900&q=80',
        (SELECT id FROM categories WHERE slug = 'lighting')
    );
