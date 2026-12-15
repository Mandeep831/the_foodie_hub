import { Router } from "express";
import type { Request, Response, NextFunction } from "express";
import { getAuth } from "@clerk/express";
import * as reviewController from "../controllers/reviewController.js";
import { validateReview } from "../middleware/validateReview.js";
import { validateReviewId } from "../middleware/validateReviewId.js";

const router = Router();

const requireSignedIn = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { userId } = getAuth(req);

  if (!userId) {
    res.status(401).json({
      message: "You must sign in to manage reviews",
    });
    return;
  }

  next();
};

router.get("/", reviewController.getAllReviews);

router.get(
  "/:id",
  validateReviewId,
  reviewController.getReviewById
);

router.post(
  "/",
  requireSignedIn,
  validateReview,
  reviewController.createReview
);

router.put(
  "/:id",
  requireSignedIn,
  validateReviewId,
  validateReview,
  reviewController.updateReview
);

router.delete(
  "/:id",
  requireSignedIn,
  validateReviewId,
  reviewController.deleteReview
);

export default router;
