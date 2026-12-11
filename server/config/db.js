
import mongoose from "mongoose";

let cachedConnection = null;

export default async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (cachedConnection) {
    return cachedConnection;
  }

  mongoose.set("strictQuery", true);

  cachedConnection = mongoose
    .connect(process.env.MONGO_URI)
    .then((connection) => {
      console.log("MongoDB connected successfully");
      return connection;
    })
    .catch((error) => {
      cachedConnection = null;
      console.error("MongoDB connection failed:", error.message);
      throw error;
    });

  return cachedConnection;
}
