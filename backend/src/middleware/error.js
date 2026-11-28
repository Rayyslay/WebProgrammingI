
export const notFound = (req, res, next) => {
    res.status(404).json({
        success: false,
        message: `Route not found: ${req.originalUrl}`
    });
};

export const errorHandler = (err, req, res, next) => {
    console.error(err);

    if (err.code === "ER_DUP_ENTRY") {
        return res.status(409).json({
            success: false,
            message: "This record already exists."
        });
    }

    if (
        err.code === "ER_NO_REFERENCED_ROW_2" ||
        err.code === "ER_ROW_IS_REFERENCED_2"
    ) {
        return res.status(400).json({
            success: false,
            message: "This operation conflicts with a related record."
        });
    }

    const statusCode = err.statusCode || 500;

    res.status(statusCode).json({
        success: false,
        message: statusCode === 500
            ? "Internal server error."
            : err.message
    });
};
