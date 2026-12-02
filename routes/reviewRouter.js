// backend/routers/reviewRouter.js
import express from "express";
import {
  getProductReviews,
  upsertProductReview,
  deleteReview,
  getAllReviewsForAdmin
} from "../controller/reviewController.js";
// import { verifyToken } from "../middleware/auth.js"; // oyaage auth middleware path eka danna





const reviewRouter = express.Router();

reviewRouter.get("/:productId", getProductReviews);
reviewRouter.post("/:productId", /* verifyToken, */ upsertProductReview);
reviewRouter.delete("/:reviewId", /* verifyToken, */ deleteReview);
// routes/reviewRoutes.js
reviewRouter.get("/", getAllReviewsForAdmin);
export default reviewRouter;