const crypto = require("crypto");
const Product = require("../models/Product");
const Click = require("../models/Click");
exports.track = async (req, res, next) => {
    try {
        const p = await Product.findOne({ _id: req.params.id, isActive: true });
        if (!p) return res.status(404).send("Product not found");
        const ip = (req.ip || "").split(",")[0];
        const ipHash = ip
            ? crypto
                  .createHash("sha256")
                  .update(ip + (process.env.IP_HASH_SALT || "affiliate-hub"))
                  .digest("hex")
            : "";
        await Click.create({
            product: p._id,
            referer: req.get("referer") || "",
            userAgent: req.get("user-agent") || "",
            ipHash,
        });
        res.redirect(302, p.affiliateUrl);
    } catch (e) {
        next(e);
    }
};
exports.stats = async (req, res, next) => {
    try {
        const [total, byProduct, recent] = await Promise.all([
            Click.countDocuments(),
            Click.aggregate([
                { $group: { _id: "$product", clicks: { $sum: 1 } } },
                { $sort: { clicks: -1 } },
                { $limit: 20 },
                {
                    $lookup: {
                        from: "products",
                        localField: "_id",
                        foreignField: "_id",
                        as: "product",
                    },
                },
                { $unwind: "$product" },
                {
                    $project: {
                        clicks: 1,
                        name: "$product.name",
                        slug: "$product.slug",
                    },
                },
            ]),
            Click.find()
                .populate("product", "name")
                .sort({ clickedAt: -1 })
                .limit(30)
                .select("-ipHash"),
        ]);
        res.json({ success: true, data: { total, byProduct, recent } });
    } catch (e) {
        next(e);
    }
};
