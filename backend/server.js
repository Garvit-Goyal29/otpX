import express from 'express'
import cors from 'cors'
import 'dotenv/config'
import apiKeyVerify from './middleware/apiKeyVerify.js'
import otp from './route/otp.js'
import stmp from './route/stmp.js'
import connetDB from './db.js'
const app = express();
const port = process.env.PORT || 5000;
app.use(cors());
app.use(express.json());
connetDB().catch(() => process.exit(1));
app.get('/', apiKeyVerify, (req, res) => {
    res.send("hello")
})
app.use('/api', stmp)
app.use('/api', apiKeyVerify, otp)
app.listen(port, () => {
    console.log(`Server started at ${port}`)
})