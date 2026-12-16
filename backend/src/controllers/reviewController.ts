
import type { Request, Response } from "express";
import { getAuth } from "@clerk/express";
import { prisma } from "../prisma.js";
import * as reviewService from "../services/reviewService.js";

export const getAllReviews = async (
  _req: Request,
  res: Response
) => {
  try {
    const reviews = await reviewService.getAllReviews();

    return res.status(200).json(reviews);
  } catch (error) {
    console.error("Review fetch error:", error);

    return res.status(500).json({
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
      return res.status(404).json({
        message: "Review not found",
      });
    }

    return res.status(200).json(review);
  } catch (error) {
    console.error("Review fetch by ID error:", error);

    return res.status(500).json({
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
      return res.status(401).json({
        message: "You must sign in to add a review",
      });
    }

    const { recipeId, reviewer, rating, comment } = req.body;

    const review = await reviewService.createReview(
      recipeId,
      reviewer,
      rating,
      comment,
      userId
    );

    await prisma.activity.create({
      data: {
        userId,
        recipeId,
        action: "CREATED_REVIEW",
        details: `Added a review for ${reviewer}`,
      },
    });

    return res.status(201).json(review);
  } catch (error) {
    console.error("Review creation error:", error);

    return res.status(500).json({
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
      return res.status(401).json({
        message: "You must sign in to edit a review",
      });
    }

    const id = Number(req.params.id);
    const { recipeId, reviewer, rating, comment } = req.body;

    const existingReview = await reviewService.getReviewById(id);

    if (!existingReview) {
      return res.status(404).json({
        message: "Review not found",
      });
    }

    if (existingReview.userId !== userId) {
      return res.status(403).json({
        message: "You can only edit your own reviews",
      });
    }

    const review = await reviewService.updateReview(
      id,
      recipeId,
      reviewer,
      rating,
      comment,
      userId
    );

    await prisma.activity.create({
      data: {
        userId,
        recipeId,
        action: "UPDATED_REVIEW",
        details: `Updated review for ${reviewer}`,
      },
    });

    return res.status(200).json(review);
  } catch (error) {
    console.error("Review update error:", error);

    return res.status(500).json({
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
      return res.status(401).json({
        message: "You must sign in to delete a review",
      });
    }

    const reviewId = Number(req.params.id);
    const review = await reviewService.getReviewById(reviewId);

    if (!review) {
      return res.status(404).json({
        message: "Review not found",
      });
    }

    if (review.userId !== userId) {
      return res.status(403).json({
        message: "You can only delete your own reviews",
      });
    }

    await reviewService.deleteReview(reviewId, userId);

    await prisma.activity.create({
      data: {
        userId,
        recipeId: review.recipeId,
        action: "DELETED_REVIEW",
        details: `Deleted review for ${review.reviewer}`,
      },
    });

    return res.status(204).send();
  } catch (error) {
    console.error("Review deletion error:", error);

    return res.status(500).json({
      message: "Failed to delete review",
    });
  }
};
