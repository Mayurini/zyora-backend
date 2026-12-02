import Review from "../models/review.js";
import { isAdmin } from "./userController.js";

export async function getProductReviews(req, res) {
  try {
    const { productId } = req.params;

    const reviews = await Review.find({ productId }).sort({ createdAt: -1 });

    const totalReviews = reviews.length;
    const sum = reviews.reduce((acc, item) => acc + item.rating, 0);
    const averageRating =
      totalReviews > 0 ? Number((sum / totalReviews).toFixed(1)) : 0;

    const breakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    for (const r of reviews) {
      if (breakdown[r.rating] !== undefined) {
        breakdown[r.rating] += 1;
      }
    }

    res.status(200).json({
      reviews,
      averageRating,
      totalReviews,
      breakdown,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch reviews",
      error: error.message,
    });
  }
}

export async function upsertProductReview(req, res) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Please login first" });
    }

    const { productId } = req.params;
    const rating = Number(req.body.rating);
    const comment = (req.body.comment || "").trim();

    if (!rating || rating < 1 || rating > 5) {
      return res
        .status(400)
        .json({ message: "Rating must be between 1 and 5" });
    }

    if (!comment) {
      return res.status(400).json({ message: "Please write a review comment" });
    }

    // Token payload එකේ _id/id නැති නිසා unique email එක fallback එකක් විදිහට ගන්නවා
    const userId = String(req.user._id || req.user.id || req.user.email);
    const userName =
      req.user.name ||
      `${req.user.firstName || ""} ${req.user.lastName || ""}`.trim() ||
      req.user.email ||
      "Customer";

    const review = await Review.findOneAndUpdate(
      { productId, userId },
      {
        productId,
        userId,
        userName,
        rating,
        comment,
      },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );

    res.status(201).json({
      message: "Review saved successfully",
      review,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to save review",
      error: error.message,
    });
  }
}

export async function deleteReview(req, res) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Please login first" });
    }

    const { reviewId } = req.params;
    const review = await Review.findById(reviewId);

    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }

    const currentUserId = String(req.user._id || req.user.id || req.user.email);
    const isOwner = String(review.userId) === currentUserId;

    if (!isOwner && !isAdmin(req)) {
      return res
        .status(403)
        .json({ message: "Not authorized to delete this review" });
    }

    await Review.findByIdAndDelete(reviewId);
    res.status(200).json({ message: "Review deleted successfully" });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete review",
      error: error.message,
    });
  }
}

export async function getAllReviewsForAdmin(req, res) {
  if (!isAdmin(req)) {
    return res.status(403).json({
      message: "Access denied. Admin only.",
    });
  }

  try {
    const reviews = await Review.find()
      .populate("productId", "name")
      .sort({ createdAt: -1 });

    res.status(200).json({ reviews });
  } catch (err) {
    res.status(500).json({
      message: "Failed to load reviews",
      error: err.message,
    });
  }
}