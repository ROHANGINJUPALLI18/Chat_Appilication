import mongoose from "mongoose";

const extractMongoUri = () => {
  let value = String(process.env.MONGODB_URI || "").trim();

  // Handle accidental paste of full assignment into Render value field.
  if (/^MONGODB_URI\s*=\s*/i.test(value)) {
    value = value.replace(/^MONGODB_URI\s*=\s*/i, "").trim();
  }

  // Remove wrapping quotes if present.
  value = value.replace(/^['\"]|['\"]$/g, "").trim();

  return value;
};

export const connectDB = async () => {
  try {
    const mongoUri = extractMongoUri();
    if (!/^mongodb(\+srv)?:\/\//i.test(mongoUri)) {
      throw new Error(
        "Invalid MongoDB URI format. It must start with mongodb:// or mongodb+srv://",
      );
    }

    const conn = await mongoose.connect(mongoUri);
    console.log("MongoDb connected sucessfully " + conn.connection.host);
  } catch (error) {
    console.error("MongoDB connection error:", error.message || error);
    process.exit(1);
  }
};
