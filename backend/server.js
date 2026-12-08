import express from 'express'
import cors from 'cors'
import 'dotenv/config'
import apiKeyVerify from './middleware/apiKeyVerify.js'
import otp from './route/otp.js'
import stmp from './route/stmp.js'
import connectDB from './db.js'

const app = express();
const port = process.env.PORT || 5000;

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

app.use('/api', stmp)
app.use('/api', apiKeyVerify, otp)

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
