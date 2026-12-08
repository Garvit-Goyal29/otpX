import mongoose from "mongoose";
import "dotenv/config";
const connectionString = process.env.MONGODB_URI;

async function connectDB() {
    try {
        await mongoose.connect(connectionString);
        console.log("MongoDB connected");
    } catch (err) {
        console.error("MongoDB connection failed:", err.message);
        throw err;
    }
}
export default connectDB;