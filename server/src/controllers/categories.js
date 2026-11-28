const Category = require("../models/Category");
const slugify = require("slugify");
exports.list = async (req, res, next) => {
    try {
        const data = await Category.find({ isActive: true }).sort({ name: 1 });
        res.json({ success: true, data });
    } catch (e) {
        next(e);
    }
};
exports.create = async (req, res, next) => {
    try {
        const data = await Category.create({
            name: req.body.name,
            slug: slugify(req.body.name, { lower: true, strict: true }),
            description: req.body.description || "",
            image: req.body.image || "",
        });
        res.status(201).json({ success: true, data });
    } catch (e) {
        next(e);
    }
};
exports.update = async (req, res, next) => {
    try {
        const update = {
            name: req.body.name,
            slug: slugify(req.body.name, { lower: true, strict: true }),
            description: req.body.description || "",
            image: req.body.image || "",
        };
        const data = await Category.findByIdAndUpdate(req.params.id, update, {
            new: true,
            runValidators: true,
        });
        if (!data)
            return res
                .status(404)
                .json({ success: false, message: "Category not found" });
        res.json({ success: true, data });
    } catch (e) {
        next(e);
    }
};
exports.remove = async (req, res, next) => {
    try {
        const data = await Category.findByIdAndUpdate(
            req.params.id,
            { isActive: false },
            { new: true },
        );
        if (!data)
            return res
                .status(404)
                .json({ success: false, message: "Category not found" });
        res.json({ success: true, message: "Category archived" });
    } catch (e) {
        next(e);
    }
};
