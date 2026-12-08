import mongoose from "mongoose";

const devSchema = new mongoose.Schema({
    smtpProvider: {
        type: String,
        required: true
    },
    smtpHost: {
        type: String,
        required: true,
    },
    port: {
        type: String,
        required: true,
    },
    devEmail: {
        type: String,
        required: true,
        trim: true,
        unique: true
    },
    appPass: {
        type: String,
        required: true,
        select: false
    },
    apiKey: {
        type: String,
        required: true,
        unique: true,
        select: false
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

const Developer = mongoose.model("Developer", devSchema);

export default Developer;