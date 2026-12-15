import { useEffect, useState } from "react";
import { useAuth } from "@clerk/react";
import { recipeService } from "../services/recipeService";
import type { Recipe } from "../data/recipes";

export function useRecipes() {
  const { isSignedIn, getToken } = useAuth();

  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadRecipes() {
      try {
        const data = await recipeService.getAllRecipes();
        setRecipes(data);
      } catch {
        setError("Unable to load recipes from the server.");
      } finally {
        setLoading(false);
      }
    }

    loadRecipes();
  }, []);

  async function getSessionToken(): Promise<string> {
    if (!isSignedIn) {
      throw new Error("Please sign in to manage recipes.");
    }

    const token = await getToken();

    if (!token) {
      throw new Error("Unable to authenticate your session.");
    }

    return token;
  }

  async function addRecipe(recipe: Recipe): Promise<void> {
    const token = await getSessionToken();

    const createdRecipe = await recipeService.addRecipe(
      recipe,
      token
    );

    setRecipes((current) => [...current, createdRecipe]);
  }

  async function removeRecipe(id: number): Promise<void> {
    const token = await getSessionToken();

    const deleted = await recipeService.deleteRecipe(
      id,
      token
    );

    if (!deleted) {
      throw new Error("Recipe not found.");
    }

    setRecipes((current) =>
      current.filter((recipe) => recipe.id !== id)
    );
  }

  async function updateRecipe(
    id: number,
    updatedRecipe: Recipe
  ): Promise<void> {
    const token = await getSessionToken();

    const updated = await recipeService.updateRecipe(
      id,
      updatedRecipe,
      token
    );

    setRecipes((current) =>
      current.map((recipe) =>
        recipe.id === id ? updated : recipe
      )
    );
  }

  return {
    recipes,
    loading,
    error,
    addRecipe,
    removeRecipe,
    updateRecipe,
  };
}