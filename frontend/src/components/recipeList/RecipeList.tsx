import { useState } from "react";
import { useUser } from "@clerk/react";
import AddRecipeForm from "./AddRecipeForm";

import type { Recipe } from "../../data/recipes";
import type { RecipeIngredients } from "../ingredients/IngredientsList";
import type { Review } from "../../data/reviews";

interface RecipeListProps {
  recipes: Recipe[];
  addRecipe: (recipe: Recipe) => Promise<void>;
  removeRecipe: (id: number) => Promise<void>;
  updateRecipe: (
    id: number,
    updatedRecipe: Recipe
  ) => Promise<void>;
  ingredientsData: RecipeIngredients[];
  setIngredientsData: React.Dispatch<
    React.SetStateAction<RecipeIngredients[]>
  >;
  reviews: Review[];
  activityCount: number;
  increaseActivity: () => Promise<void>;
}

function RecipeList({
  recipes,
  addRecipe,
  removeRecipe,
  updateRecipe,
  ingredientsData,
  setIngredientsData,
  reviews,
  activityCount,
  increaseActivity,
}: RecipeListProps) {
  const { isLoaded, isSignedIn } = useUser();

  const [selectedRecipe, setSelectedRecipe] =
    useState<number | null>(null);

  const [error, setError] = useState("");

  const canManageRecipes = isLoaded && isSignedIn;

  return (
    <section className="recipe-list">
      <h2>Popular Recipes</h2>

      <p>Shared Activity Count: {activityCount}</p>

      <button
        type="button"
        onClick={() => void increaseActivity()}
      >
        Increase Activity
      </button>

      {canManageRecipes ? (
        <AddRecipeForm
          addRecipe={addRecipe}
          ingredientsData={ingredientsData}
          setIngredientsData={setIngredientsData}
        />
      ) : isLoaded ? (
        <p>Please sign in to add or manage recipes.</p>
      ) : null}

      {error && <p role="alert">{error}</p>}

      <div className="recipe-cards">
        {recipes.map((recipe) => {
          const selectedIngredients =
            ingredientsData.find(
              (item) => item.recipeName === recipe.name
            );

          const selectedReviews = reviews.filter(
            (review) => review.recipeName === recipe.name
          );

          const isSelected = selectedRecipe === recipe.id;

          return (
            <article
              className="recipe-card"
              key={recipe.id}
            >
              <div className="recipe-image">
                <span>🍽️</span>
              </div>

              <div className="recipe-content">
                <h3>{recipe.name}</h3>
                <p>{recipe.description}</p>

                <button
                  type="button"
                  onClick={() =>
                    setSelectedRecipe(
                      isSelected ? null : recipe.id
                    )
                  }
                >
                  {isSelected
                    ? "Hide Ingredients and Reviews"
                    : "View Ingredients"}
                </button>

                {canManageRecipes && (
                  <>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          setError("");

                          await removeRecipe(recipe.id);

                          setIngredientsData((current) =>
                            current.filter(
                              (item) =>
                                item.recipeName !== recipe.name
                            )
                          );

                          setSelectedRecipe(null);
                        } catch (error) {
                          setError(
                            error instanceof Error
                              ? error.message
                              : "Unable to remove recipe."
                          );
                        }
                      }}
                    >
                      Remove Recipe
                    </button>

                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          setError("");

                          await updateRecipe(recipe.id, {
                            ...recipe,
                            description: recipe.description,
                          });
                        } catch (error) {
                          setError(
                            error instanceof Error
                              ? error.message
                              : "Unable to save recipe."
                          );
                        }
                      }}
                    >
                      Save Recipe
                    </button>
                  </>
                )}

                {isSelected && (
                  <div className="recipe-details">
                    <h4>Ingredients</h4>

                    {selectedIngredients &&
                    selectedIngredients.ingredients.length > 0 ? (
                      <ul>
                        {selectedIngredients.ingredients.map(
                          (ingredient) => (
                            <li key={ingredient.name}>
                              <strong>{ingredient.name}</strong>
                              <p>{ingredient.description}</p>
                            </li>
                          )
                        )}
                      </ul>
                    ) : (
                      <p>No ingredients available yet.</p>
                    )}

                    <h4>Reviews</h4>

                    {selectedReviews.length > 0 ? (
                      <div className="recipe-reviews">
                        {selectedReviews.map((review) => (
                          <div
                            className="recipe-review"
                            key={review.id}
                          >
                            <p>
                              <strong>{review.reviewer}</strong>
                              {" — "}
                              {review.rating}/5
                            </p>
                            <p>{review.comment}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p>No reviews available yet.</p>
                    )}
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default RecipeList;