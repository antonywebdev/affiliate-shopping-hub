module.exports = (err, req, res, next) => {
    console.error(err);
    if (err.code === 11000)
        return res
            .status(409)
            .json({
                success: false,
                message: "A record with that value already exists",
            });
    if (err.name === "ValidationError" || err.name === "CastError")
        return res.status(400).json({ success: false, message: err.message });
    res.status(err.status || 500).json({
        success: false,
        message:
            process.env.NODE_ENV === "development"
                ? err.message
                : "Internal server error",
    });
};
