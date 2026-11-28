const Product = require("../models/Product");
const Category = require("../models/Category");
const Click = require("../models/Click");
exports.dashboard = async (req, res, next) => {
    try {
        const [products, categories, clicks, featured] = await Promise.all([
            Product.countDocuments({ isActive: true }),
            Category.countDocuments({ isActive: true }),
            Click.countDocuments(),
            Product.countDocuments({ isActive: true, featured: true }),
        ]);
        res.json({
            success: true,
            data: { products, categories, clicks, featured },
        });
    } catch (e) {
        next(e);
    }
};
