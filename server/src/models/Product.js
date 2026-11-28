const mongoose = require("mongoose");
const schema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true, maxlength: 140 },
        slug: { type: String, required: true, unique: true, index: true },
        description: { type: String, required: true, maxlength: 5000 },
        brand: { type: String, trim: true, default: "" },
        category: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Category",
            required: true,
        },
        image: { type: String, required: true },
        price: { type: Number, required: true, min: 0 },
        salePrice: { type: Number, min: 0, default: null },
        affiliateUrl: {
            type: String,
            required: true,
            validate: {
                validator: (v) => /^https?:\/\//i.test(v),
                message: "Affiliate URL must be http(s)",
            },
        },
        featured: { type: Boolean, default: false },
        isActive: { type: Boolean, default: true },
        tags: [{ type: String, trim: true, lowercase: true }],
    },
    { timestamps: true },
);
schema.index({
    name: "text",
    description: "text",
    brand: "text",
    tags: "text",
});
schema.index({ category: 1, isActive: 1, featured: 1 });
module.exports = mongoose.model("Product", schema);
