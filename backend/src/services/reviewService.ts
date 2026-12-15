
import * as reviewRepository from "../repositories/reviewRepository.js";

export const getAllReviews = async () => {
  return reviewRepository.getAllReviews();
};

export const getReviewById = async (id: number) => {
  return reviewRepository.getReviewById(id);
};

export const createReview = async (
  recipeId: number,
  reviewer: string,
  rating: number,
  comment: string,
  userId: string
) => {
  return reviewRepository.createReview(
    recipeId,
    reviewer,
    rating,
    comment,
    userId
  );
};

export const updateReview = async (
  id: number,
  recipeId: number,
  reviewer: string,
  rating: number,
  comment: string,
  userId: string
) => {
  return reviewRepository.updateReview(
    id,
    recipeId,
    reviewer,
    rating,
    comment,
    userId
  );
};

export const deleteReview = async (
  id: number,
  userId: string
) => {
  return reviewRepository.deleteReview(id, userId);
};
