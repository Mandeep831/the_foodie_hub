
import { useEffect, useState } from "react";
import { useUser, useAuth } from "@clerk/react";
import AddRecipeForm from "./AddRecipeForm";

import type { Recipe } from "../../data/recipes";
import type { RecipeIngredients } from "../ingredients/IngredientsList";
import type { Review } from "../../data/reviews";
import { personalService } from "../../services/personalService";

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
  const { isLoaded, isSignedIn, user } = useUser();
  const { getToken } = useAuth();

  const [selectedRecipe, setSelectedRecipe] =
    useState<number | null>(null);

  const [editingRecipe, setEditingRecipe] =
    useState<number | null>(null);

  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");

  const [favouriteIds, setFavouriteIds] = useState<number[]>([]);
  const [savedIds, setSavedIds] = useState<number[]>([]);

  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const canManageRecipes = isLoaded && isSignedIn;

  useEffect(() => {
    if (!isLoaded || !isSignedIn) {
      setFavouriteIds([]);
      setSavedIds([]);
      return;
    }

    const loadPersonalData = async () => {
      try {
        const token = await getToken();
        if (!token) return;

        const [favourites, saved] = await Promise.all([
          personalService.getFavourites(token),
          personalService.getSavedRecipes(token),
        ]);

        setFavouriteIds(
          favourites.map((item) => item.recipe.id)
        );

        setSavedIds(
          saved.map((item) => item.recipe.id)
        );
      } catch (err) {
        console.error("Could not load personal data:", err);
      }
    };

    void loadPersonalData();
  }, [isLoaded, isSignedIn, getToken]);

  const toggleFavourite = async (recipeId: number) => {
    try {
      setError("");

      const token = await getToken();
      if (!token) throw new Error("Please sign in first.");

      if (favouriteIds.includes(recipeId)) {
        await personalService.removeFavourite(recipeId, token);
        setFavouriteIds((current) =>
          current.filter((id) => id !== recipeId)
        );
      } else {
        await personalService.addFavourite(recipeId, token);
        setFavouriteIds((current) => [...current, recipeId]);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update favourite."
      );
    }
  };

  const toggleSaved = async (recipeId: number) => {
    try {
      setError("");

      const token = await getToken();
      if (!token) throw new Error("Please sign in first.");

      if (savedIds.includes(recipeId)) {
        await personalService.removeSavedRecipe(recipeId, token);
        setSavedIds((current) =>
          current.filter((id) => id !== recipeId)
        );
      } else {
        await personalService.saveRecipe(recipeId, token);
        setSavedIds((current) => [...current, recipeId]);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update saved recipe."
      );
    }
  };

  const startEditing = (recipe: Recipe) => {
    setEditingRecipe(recipe.id);
    setEditName(recipe.name);
    setEditDescription(recipe.description);
    setError("");
  };

  const cancelEditing = () => {
    setEditingRecipe(null);
    setEditName("");
    setEditDescription("");
  };

  const saveEditedRecipe = async (recipe: Recipe) => {
    const trimmedName = editName.trim();
    const trimmedDescription = editDescription.trim();

    if (!trimmedName || !trimmedDescription) {
      setError("Recipe name and description are required.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      await updateRecipe(recipe.id, {
        ...recipe,
        name: trimmedName,
        description: trimmedDescription,
      });

      setEditingRecipe(null);
      setEditName("");
      setEditDescription("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update recipe."
      );
    } finally {
      setSaving(false);
    }
  };

  const deleteRecipe = async (recipe: Recipe) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${recipe.name}?`
    );

    if (!confirmed) return;

    try {
      setError("");

      await removeRecipe(recipe.id);

      setIngredientsData((current) =>
        current.filter(
          (item) => item.recipeName !== recipe.name
        )
      );

      setSelectedRecipe(null);
      cancelEditing();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete recipe."
      );
    }
  };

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
        <p>Please sign in to add recipes.</p>
      ) : null}

      {error && <p role="alert">{error}</p>}

      <div className="recipe-cards">
        {recipes.map((recipe) => {
          const selectedIngredients = ingredientsData.find(
            (item) => item.recipeName === recipe.name
          );

          const selectedReviews = reviews.filter(
            (review) => review.recipeName === recipe.name
          );

          const isSelected = selectedRecipe === recipe.id;
          const isEditing = editingRecipe === recipe.id;

          const isOwner =
            canManageRecipes &&
            recipe.createdById === user?.id;

          return (
            <article className="recipe-card" key={recipe.id}>
              <div className="recipe-image">
                <span>🍽️</span>
              </div>

              <div className="recipe-content">
                {isEditing ? (
                  <div className="edit-recipe-form">
                    <h3>Edit My Recipe</h3>

                    <label>
                      Recipe Name
                      <input
                        type="text"
                        value={editName}
                        onChange={(event) =>
                          setEditName(event.target.value)
                        }
                        required
                      />
                    </label>

                    <label>
                      Description
                      <textarea
                        value={editDescription}
                        onChange={(event) =>
                          setEditDescription(event.target.value)
                        }
                        required
                      />
                    </label>

                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => void saveEditedRecipe(recipe)}
                    >
                      {saving ? "Saving..." : "Save Changes"}
                    </button>

                    <button
                      type="button"
                      disabled={saving}
                      onClick={cancelEditing}
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <>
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
                          onClick={() =>
                            void toggleFavourite(recipe.id)
                          }
                        >
                          {favouriteIds.includes(recipe.id)
                            ? "❤️ Remove Favourite"
                            : "🤍 Add Favourite"}
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            void toggleSaved(recipe.id)
                          }
                        >
                          {savedIds.includes(recipe.id)
                            ? "🔖 Remove Saved Recipe"
                            : "📑 Save Recipe"}
                        </button>
                      </>
                    )}

                    {isOwner && (
                      <>
                        <button
                          type="button"
                          onClick={() => startEditing(recipe)}
                        >
                          Edit My Recipe
                        </button>

                        <button
                          type="button"
                          onClick={() => void deleteRecipe(recipe)}
                        >
                          Delete My Recipe
                        </button>
                      </>
                    )}
                  </>
                )}

                {isSelected && !isEditing && (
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
