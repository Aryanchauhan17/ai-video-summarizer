import express from "express";
import userAuth from "../middlewares/userAuth.js";
import { videoSummaryController } from "../controllers/videoSummaryController.js";

const videoSummaryRouter = express.Router();

videoSummaryRouter.post("/generate-video-summary", userAuth, videoSummaryController);

export default videoSummaryRouter;
