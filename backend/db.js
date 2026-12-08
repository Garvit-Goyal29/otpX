import mongoose from "mongoose";
import "dotenv/config";

let connectPromise = null;

async function connectDB() {
    if (mongoose.connection.readyState === 1) {
        return;
    }

    if (!connectPromise) {
        const connectionString = process.env.MONGODB_URI;
        connectPromise = mongoose
            .connect(connectionString)
            .then(() => {
                console.log("MongoDB connected");
            })
            .catch((err) => {
                connectPromise = null;
                console.error("MongoDB connection failed:", err.message);
                throw err;
            });
    }

    await connectPromise;
}

export default connectDB;
