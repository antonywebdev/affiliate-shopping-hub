
const Product = require("../models/Product");
const slugify = require("slugify");

// Normalize image URLs and preserve backward compatibility.
const getImages = (b = {}) => {
    const source =
        Array.isArray(b.images) && b.images.length
            ? b.images
            : b.image
              ? [b.image]
              : [];

    const images = [...new Set(
        source
            .map((url) => String(url || "").trim())
            .filter(Boolean)
    )];

    return {
        images,
        image: images[0] || "",
    };
};

const clean = (b = {}) => {
    const { images, image } = getImages(b);

    return {
        name: b.name,
        description: b.description,
        brand: b.brand || "",
        category: b.category,
        image,
        images,
        price: Number(b.price),
        salePrice:
            b.salePrice === "" ||
            b.salePrice === undefined ||
            b.salePrice === null
                ? null
                : Number(b.salePrice),
        affiliateUrl: b.affiliateUrl,
        featured: b.featured === true || b.featured === "true",
        isActive: b.isActive !== false,
        tags: Array.isArray(b.tags) ? b.tags : [],
    };
};

exports.list = async (req, res, next) => {
    try {
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(48, Math.max(1, parseInt(req.query.limit) || 12));

        const q = { isActive: true };

        if (req.query.category) q.category = req.query.category;
if (req.query.featured === "true") {
    q.featured = true;
}

if (req.query.featured === "false") {
    q.featured = false;
}
        if (req.query.search)
            q.$text = { $search: String(req.query.search).slice(0, 100) };

        if (req.query.minPrice || req.query.maxPrice) {
            q.price = {
                $gte: Math.max(0, Number(req.query.minPrice) || 0),
                ...(req.query.maxPrice
                    ? { $lte: Math.max(0, Number(req.query.maxPrice)) }
                    : {}),
            };
        }

        const sorts = {
            newest: { createdAt: -1 },
            price_asc: { price: 1 },
            price_desc: { price: -1 },
            name: { name: 1 },
        };

        const sort = sorts[req.query.sort] || sorts.newest;

        const [data, total] = await Promise.all([
            Product.find(q)
                .populate("category", "name slug")
                .sort(sort)
                .skip((page - 1) * limit)
                .limit(limit),

            Product.countDocuments(q),
        ]);

        res.json({
            success: true,
            data,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit),
            },
        });
    } catch (e) {
        next(e);
    }
};

exports.featured = async (req, res, next) => {
    try {
        const data = await Product.find({
            isActive: true,
            featured: true,
        })
            .populate("category", "name slug")
            .sort({ createdAt: -1 })
            .limit(8);

        res.json({ success: true, data });
    } catch (e) {
        next(e);
    }
};

exports.get = async (req, res, next) => {
    try {
        const p = await Product.findOne({
            slug: req.params.slug,
            isActive: true,
        }).populate("category");

        if (!p)
            return res.status(404).json({
                success: false,
                message: "Product not found",
            });

        res.json({ success: true, data: p });
    } catch (e) {
        next(e);
    }
};

exports.create = async (req, res, next) => {
    try {
        const data = clean(req.body);

        data.slug = slugify(req.body.slug || data.name, {
            lower: true,
            strict: true,
        });

        const p = await Product.create(data);

        res.status(201).json({
            success: true,
            data: p,
        });
    } catch (e) {
        next(e);
    }
};

exports.update = async (req, res, next) => {
    try {
        const allowed = clean(req.body);

        if (req.body.slug) {
            allowed.slug = slugify(req.body.slug, {
                lower: true,
                strict: true,
            });
        } else if (req.body.name) {
            allowed.slug = slugify(req.body.name, {
                lower: true,
                strict: true,
            });
        }

        const p = await Product.findByIdAndUpdate(
            req.params.id,
            allowed,
            {
                new: true,
                runValidators: true,
            }
        );

        if (!p)
            return res.status(404).json({
                success: false,
                message: "Product not found",
            });

        res.json({ success: true, data: p });
    } catch (e) {
        next(e);
    }
};

exports.remove = async (req, res, next) => {
    try {
        const p = await Product.findByIdAndUpdate(
            req.params.id,
            { isActive: false },
            { new: true }
        );

        if (!p)
            return res.status(404).json({
                success: false,
                message: "Product not found",
            });

        res.json({
            success: true,
            message: "Product archived",
        });
    } catch (e) {
        next(e);
    }
};
