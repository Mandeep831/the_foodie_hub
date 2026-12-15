import { useState } from "react";
import { useAuth } from "@clerk/react";
import type { FormEvent } from "react";

import type { Recipe } from "../../data/recipes";
import type { RecipeIngredients } from "../ingredients/IngredientsList";

interface AddRecipeFormProps {
  addRecipe: (recipe: Recipe) => Promise<void>;
  ingredientsData: RecipeIngredients[];
  setIngredientsData: React.Dispatch<
    React.SetStateAction<RecipeIngredients[]>
  >;
}

function AddRecipeForm({
  addRecipe,
  setIngredientsData,
}: AddRecipeFormProps) {
  const { isLoaded, isSignedIn } = useAuth();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setError("");

    if (!isSignedIn) {
      setError("Please sign in to add recipes.");
      return;
    }

    const trimmedName = name.trim();
    const trimmedDescription = description.trim();

    if (!trimmedName || !trimmedDescription) {
      setError("Please enter a recipe name and description.");
      return;
    }

    const newRecipe: Recipe = {
      id: Date.now(),
      name: trimmedName,
      description: trimmedDescription,
    };

    try {
      setSubmitting(true);

      await addRecipe(newRecipe);

      setIngredientsData((previousData) =>
        previousData.some(
          (item) => item.recipeName === trimmedName
        )
          ? previousData
          : [
              ...previousData,
              {
                recipeName: trimmedName,
                ingredients: [],
              },
            ]
      );

      setName("");
      setDescription("");
      setError("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to add recipe."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!isLoaded) {
    return null;
  }

  if (!isSignedIn) {
    return <p>Please sign in to add recipes.</p>;
  }

  return (
    <form onSubmit={handleSubmit}>
      <h3>Add a Recipe</h3>

      <input
        type="text"
        placeholder="Recipe name"
        value={name}
        onChange={(event) => setName(event.target.value)}
        required
      />

      <input
        type="text"
        placeholder="Recipe description"
        value={description}
        onChange={(event) =>
          setDescription(event.target.value)
        }
        required
      />

      {error && <p role="alert">{error}</p>}

      <button type="submit" disabled={submitting}>
        {submitting ? "Adding Recipe..." : "Add Recipe"}
      </button>
    </form>
  );
}

export default AddRecipeForm;