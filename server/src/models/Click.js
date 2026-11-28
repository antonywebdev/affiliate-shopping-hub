const mongoose = require("mongoose");
module.exports = mongoose.model(
    "Click",
    new mongoose.Schema(
        {
            product: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Product",
                required: true,
                index: true,
            },
            referer: String,
            userAgent: String,
            ipHash: String,
            clickedAt: { type: Date, default: Date.now, index: true },
        },
        { timestamps: true },
    ),
);
