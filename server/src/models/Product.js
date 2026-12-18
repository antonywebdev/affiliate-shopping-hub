
const mongoose = require("mongoose");
const schema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 140,
        },

        slug: {
            type: String,
            required: true,
            unique: true,
            index: true,
        },

        description: {
            type: String,
            required: true,
            maxlength: 5000,
        },

        brand: {
            type: String,
            trim: true,
            default: "",
        },

        category: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Category",
            required: true,
        },

        // Main image - backward compatibility
        image: {
            type: String,
            required: true,
        },

        // Multiple product images
        images: {
            type: [String],
            default: [],
            validate: {
                validator: (urls) =>
                    urls.every((url) =>
                        /^https?:\/\//i.test(url)
                    ),
                message: "All images must be valid HTTP/HTTPS URLs",
            },
        },

        price: {
            type: Number,
            required: true,
            min: 0,
        },

        salePrice: {
            type: Number,
            min: 0,
            default: null,
        },

        affiliateUrl: {
            type: String,
            required: true,
            validate: {
                validator: (v) => /^https?:\/\//i.test(v),
                message: "Affiliate URL must be http(s)",
            },
        },

        featured: {
            type: Boolean,
            default: false,
        },

        isActive: {
            type: Boolean,
            default: true,
        },

        tags: [
            {
                type: String,
                trim: true,
                lowercase: true,
            },
        ],
    },
    { timestamps: true }
);

// Support old records that only have image.
schema.pre("validate", function (next) {
    if ((!this.images || this.images.length === 0) && this.image) {
        this.images = [this.image];
    }

    if (this.images && this.images.length > 0) {
        this.image = this.images[0];
    }

    next();
});

schema.index({
    name: "text",
    description: "text",
    brand: "text",
    tags: "text",
});

schema.index({
    category: 1,
    isActive: 1,
    featured: 1,
});

module.exports = mongoose.model("Product", schema);
