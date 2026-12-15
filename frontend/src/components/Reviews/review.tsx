import { useState } from "react";
import { useAuth } from "@clerk/react";
import AddReviewForm from "./AddReviewForm";
import type { Review } from "../../data/reviews";
import type { ReviewInput } from "../../repositories/reviewRepository";

interface ReviewsProps {
  reviews: Review[];

  addReview: (
    review: ReviewInput,
    recipeName: string
  ) => Promise<void>;

  removeReview: (id: number) => Promise<void>;

  updateReview: (
    id: number,
    updatedReview: ReviewInput,
    recipeName: string
  ) => Promise<void>;

  activityCount: number;
  increaseActivity: () => Promise<void>;

  recipes: {
    id: number;
    name: string;
  }[];

  loading: boolean;
  error: string;
}

function Reviews({
  reviews,
  addReview,
  removeReview,
  updateReview,
  activityCount,
  increaseActivity,
  recipes,
  loading,
  error,
}: ReviewsProps) {
  const { isLoaded, isSignedIn, userId } = useAuth();

  const [actionError, setActionError] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editedComment, setEditedComment] = useState("");
  const [editedRating, setEditedRating] = useState(5);

  const groupedReviews = recipes.map((recipe) => ({
    ...recipe,
    reviews: reviews.filter(
      (review) => review.recipeName === recipe.name
    ),
  }));

  function isOwner(review: Review): boolean {
    return Boolean(
      isSignedIn &&
      userId &&
      review.userId === userId
    );
  }

  function startEditing(review: Review) {
    setActionError("");
    setEditingId(review.id);
    setEditedComment(review.comment);
    setEditedRating(review.rating);
  }

  async function handleRemove(id: number) {
    try {
      setActionError("");
      await removeReview(id);
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Unable to remove review."
      );
    }
  }

  async function handleUpdate(
    review: Review,
    recipeId: number
  ) {
    try {
      setActionError("");

      await updateReview(
        review.id,
        {
          recipeId,
          reviewer: review.reviewer,
          rating: editedRating,
          comment: editedComment,
        },
        review.recipeName
      );

      setEditingId(null);
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Unable to update review."
      );
    }
  }

  return (
    <section className="reviews">
      <h2>Recipe Reviews</h2>

      <p>Shared Activity Count: {activityCount}</p>

      <button
        type="button"
        onClick={() => void increaseActivity()}
      >
        Increase Activity
      </button>

      {!isLoaded && <p>Checking authentication...</p>}

      {isLoaded && isSignedIn && (
        <AddReviewForm
          key={userId}
          addReview={addReview}
          recipes={recipes}
        />
      )}

      {isLoaded && !isSignedIn && (
        <p>Please sign in to add or manage your reviews.</p>
      )}

      {loading && <p>Loading reviews...</p>}

      {error && <p role="alert">{error}</p>}

      {actionError && <p role="alert">{actionError}</p>}

      {!loading && !error && (
        <div className="review-list">
          {groupedReviews.map((recipe) => (
            <article
              className="review-card"
              key={recipe.id}
            >
              <h3>{recipe.name}</h3>

              {recipe.reviews.length > 0 ? (
                recipe.reviews.map((review) => (
                  <div
                    className="review-item"
                    key={review.id}
                  >
                    <p>
                      <strong>{review.reviewer}</strong>
                      {" - "}
                      {review.rating}/5

                      {isOwner(review) && " (Your review)"}
                    </p>

                    {isOwner(review) &&
                    editingId === review.id ? (
                      <>
                        <select
                          aria-label="Edit rating"
                          value={editedRating}
                          onChange={(event) =>
                            setEditedRating(
                              Number(event.target.value)
                            )
                          }
                        >
                          <option value={1}>1</option>
                          <option value={2}>2</option>
                          <option value={3}>3</option>
                          <option value={4}>4</option>
                          <option value={5}>5</option>
                        </select>

                        <input
                          type="text"
                          aria-label="Edit review comment"
                          value={editedComment}
                          onChange={(event) =>
                            setEditedComment(event.target.value)
                          }
                        />

                        <button
                          type="button"
                          disabled={!editedComment.trim()}
                          onClick={() =>
                            void handleUpdate(review, recipe.id)
                          }
                        >
                          Save Review
                        </button>

                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <p>{review.comment}</p>

                        {isOwner(review) && (
                          <button
                            type="button"
                            onClick={() => startEditing(review)}
                          >
                            Edit Review
                          </button>
                        )}
                      </>
                    )}

                    {isOwner(review) && (
                      <button
                        type="button"
                        onClick={() =>
                          void handleRemove(review.id)
                        }
                      >
                        Remove Review
                      </button>
                    )}
                  </div>
                ))
              ) : (
                <p>No reviews available yet.</p>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default Reviews;
