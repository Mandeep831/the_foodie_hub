
import { prisma } from "../prisma.js";

export const getAllReviews = () => {
  return prisma.review.findMany({
    include: {
      recipe: true,
    },
  });
};

export const getReviewById = (id: number) => {
  return prisma.review.findUnique({
    where: { id },
  });
};

export const createReview = async (
  recipeId: number,
  reviewer: string,
  rating: number,
  comment: string,
  userId: string
) => {
  await prisma.user.upsert({
    where: { id: userId },
    update: {},
    create: { id: userId },
  });

  return prisma.review.create({
    data: {
      recipeId,
      reviewer,
      rating,
      comment,
      userId,
    },
  });
};

export const updateReview = (
  id: number,
  recipeId: number,
  reviewer: string,
  rating: number,
  comment: string,
  userId: string
) => {
  return prisma.review.update({
    where: { id, userId },
    data: {
      recipeId,
      reviewer,
      rating,
      comment,
    },
  });
};

export const deleteReview = (
  id: number,
  userId: string
) => {
  return prisma.review.delete({
    where: { id, userId },
  });
};
