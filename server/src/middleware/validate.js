exports.product = (req, res, next) => {
    const b = req.body || {};
    const errors = [];
    if (!b.name || String(b.name).trim().length < 2)
        errors.push("Product name must be at least 2 characters");
    if (!b.description) errors.push("Description is required");
    if (!b.category) errors.push("Category is required");
    if (!b.image || !/^https?:\/\//i.test(b.image))
        errors.push("A valid image URL is required");
    if (
        b.price === undefined ||
        !Number.isFinite(Number(b.price)) ||
        Number(b.price) < 0
    )
        errors.push("Price must be a non-negative number");
    if (!b.affiliateUrl || !/^https?:\/\//i.test(b.affiliateUrl))
        errors.push("A valid affiliate URL is required");
    if (
        b.salePrice !== undefined &&
        b.salePrice !== null &&
        (!Number.isFinite(Number(b.salePrice)) || Number(b.salePrice) < 0)
    )
        errors.push("Sale price must be non-negative");
    if (errors.length)
        return res
            .status(400)
            .json({ success: false, message: "Validation failed", errors });
    next();
};
exports.category = (req, res, next) => {
    if (!req.body.name || String(req.body.name).trim().length < 2)
        return res
            .status(400)
            .json({
                success: false,
                message: "Category name must be at least 2 characters",
            });
    next();
};
