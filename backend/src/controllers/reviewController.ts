import type { Request, Response } from "express";
import { getAuth } from "@clerk/express";
import * as reviewService from "../services/reviewService.js";

export const getAllReviews = async (
  req: Request,
  res: Response
) => {
  try {
    const reviews = await reviewService.getAllReviews();
    res.status(200).json(reviews);
  } catch (error) {
    console.error("Review fetch error:", error);

    res.status(500).json({
      message: "Failed to fetch reviews",
    });
  }
};

export const getReviewById = async (
  req: Request,
  res: Response
) => {
  try {
    const id = Number(req.params.id);
    const review = await reviewService.getReviewById(id);

    if (!review) {
      res.status(404).json({
        message: "Review not found",
      });
      return;
    }

    res.status(200).json(review);
  } catch (error) {
    console.error("Review fetch by ID error:", error);

    res.status(500).json({
      message: "Failed to fetch review",
    });
  }
};

export const createReview = async (
  req: Request,
  res: Response
) => {
  try {
    const { userId } = getAuth(req);

    if (!userId) {
      res.status(401).json({
        message: "You must sign in to add a review",
      });
      return;
    }

    const { recipeId, reviewer, rating, comment } = req.body;

    const review = await reviewService.createReview(
      recipeId,
      reviewer,
      rating,
      comment,
      userId
    );

    res.status(201).json(review);
  } catch (error) {
    console.error("Review creation error:", error);

    res.status(500).json({
      message: "Failed to create review",
    });
  }
};

export const updateReview = async (
  req: Request,
  res: Response
) => {
  try {
    const { userId } = getAuth(req);

    if (!userId) {
      res.status(401).json({
        message: "You must sign in to edit a review",
      });
      return;
    }

    const id = Number(req.params.id);
    const { recipeId, reviewer, rating, comment } = req.body;

    const existingReview = await reviewService.getReviewById(id);

    if (!existingReview) {
      res.status(404).json({
        message: "Review not found",
      });
      return;
    }

    if (existingReview.userId !== userId) {
      res.status(403).json({
        message: "You can only edit your own reviews",
      });
      return;
    }

    const review = await reviewService.updateReview(
      id,
      recipeId,
      reviewer,
      rating,
      comment,
      userId
    );

    res.status(200).json(review);
  } catch (error) {
    console.error("Review update error:", error);

    res.status(500).json({
      message: "Failed to update review",
    });
  }
};

export const deleteReview = async (
  req: Request,
  res: Response
) => {
  try {
    const { userId } = getAuth(req);

    if (!userId) {
      res.status(401).json({
        message: "You must sign in to delete a review",
      });
      return;
    }

    const reviewId = Number(req.params.id);
    const review = await reviewService.getReviewById(reviewId);

    if (!review) {
      res.status(404).json({
        message: "Review not found",
      });
      return;
    }

    if (review.userId !== userId) {
      res.status(403).json({
        message: "You can only delete your own reviews",
      });
      return;
    }

    await reviewService.deleteReview(reviewId, userId);

    res.status(204).send();
  } catch (error) {
    console.error("Review deletion error:", error);

    res.status(500).json({
      message: "Failed to delete review",
    });
  }
};
