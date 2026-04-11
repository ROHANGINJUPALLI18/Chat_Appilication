import mongoose from "mongoose";

const sanitizeMongoUri = (value) => {
    if (!value) return "";
    return String(value)
        .trim()
        // Remove wrapping quotes often introduced in env dashboards.
        .replace(/^['\"]+|['\"]+$/g, "");
};

const getMongoUri = () => {
    const rawValue =
        process.env.MONGODB_URI ||
        process.env.MONGO_URI ||
        process.env.MONGODB_URL ||
        "";

    const uri = sanitizeMongoUri(rawValue);

    if (!uri) {
        throw new Error(
            "Missing MongoDB URI. Set MONGODB_URI (or MONGO_URI/MONGODB_URL) in environment variables.",
        );
    }

    if (!/^mongodb(\+srv)?:\/\//i.test(uri)) {
        throw new Error(
            "Invalid MongoDB URI format. It must start with mongodb:// or mongodb+srv://",
        );
    }

    return uri;
};

export const connectDB = async () => {
    try {
        const conn = await mongoose.connect(getMongoUri());
        console.log("MongoDb connected sucessfully "+conn.connection.host);
    } catch (error) {
        console.error("MongoDB connection error:", error.message || error);
        process.exit(1);
    }
};