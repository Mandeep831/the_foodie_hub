import { ingredientRepository } from "../repositories/ingredientRepository";

import type { RecipeIngredients } from "../data/ingredients";

class IngredientService {
  async getAllIngredients(): Promise<RecipeIngredients[]> {
    return ingredientRepository.getAll();
  }

  async getIngredientsByRecipe(
    recipeName: string
  ): Promise<RecipeIngredients | undefined> {
    return ingredientRepository.getByRecipeName(recipeName);
  }

  async addIngredients(
    recipe: RecipeIngredients,
    token: string
  ): Promise<RecipeIngredients> {
    return ingredientRepository.create(recipe, token);
  }

  async updateIngredients(
    recipeName: string,
    recipe: RecipeIngredients,
    token: string
  ): Promise<RecipeIngredients> {
    return ingredientRepository.update(recipeName, recipe, token);
  }

  async removeIngredients(
    recipeName: string,
    token: string
  ): Promise<boolean> {
    return ingredientRepository.delete(recipeName, token);
  }
}

export const ingredientService = new IngredientService();