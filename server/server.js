import express from "express";
import cors from 'cors'
import 'dotenv/config'

import connectDB from "./config/monogdb.js";
import userRouter from "./routes/userRoutes.js";

import videoSummaryRouter from "./routes/videoSummaryRoutes.js";

const PORT = process.env.PORT || 4000
const app = express()

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors())

await connectDB()

app.use('/api/user', userRouter)
//-> localhost:4000/api/user/register -> it will hit the registerUser controller function 

app.use("/api/video", videoSummaryRouter);

app.get('/', (req, res) => {
    res.send("API working")
})

app.listen(PORT, () => console.log('Server running on port ' + PORT));