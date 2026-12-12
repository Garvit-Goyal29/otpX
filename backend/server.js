import express from 'express'
import cors from 'cors'
import 'dotenv/config'
import apiKeyVerify from './middleware/apiKeyVerify.js'
import otp from './route/otp.js'
import stmp from './route/stmp.js'
import auth from './route/auth.js'
import dashboard from './route/dashboard.js'
import connectDB from './db.js'

const app = express();
const port = process.env.PORT || 5000;

app.set("trust proxy", 1);
app.use(cors());
app.use(express.json());

app.get('/', apiKeyVerify, (req, res) => {
    res.send("hello")
})

app.use('/api', async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (err) {
        res.status(500).json({
            success: false,
            message: "Database connection failed"
        });
    }
})

app.use('/api', auth)
app.use('/api', dashboard)
app.use('/api', stmp)
app.use('/api', apiKeyVerify, otp)

app.use('/api', (req, res) => {
    res.status(404).json({
        success: false,
        message: `API route not found: ${req.method} ${req.originalUrl}`
    });
});

if (!process.env.VERCEL) {
    connectDB()
        .then(() => {
            app.listen(port, () => {
                console.log(`Server started at ${port}`)
            })
        })
        .catch(() => process.exit(1));
}

export default app;