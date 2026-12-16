
import type { Request, Response } from "express";
import { getAuth } from "@clerk/express";
import { prisma } from "../prisma.js";
import * as ingredientService from "../services/ingredientService.js";

export const getAllIngredients = async (
  _req: Request,
  res: Response
) => {
  try {
    const ingredients = await ingredientService.getAllIngredients();

    return res.status(200).json(ingredients);
  } catch (error) {
    console.error("Error fetching ingredients:", error);

    return res.status(500).json({
      message: "Failed to fetch ingredients.",
    });
  }
};

export const getIngredientsByRecipe = async (
  req: Request,
  res: Response
) => {
  try {
    const recipeName = decodeURIComponent(
      String(req.params.recipeName ?? "")
    );

    const ingredients =
      await ingredientService.getIngredientsByRecipe(recipeName);

    if (!ingredients) {
      return res.status(404).json({
        message: "Recipe ingredients not found.",
      });
    }

    return res.status(200).json(ingredients);
  } catch (error) {
    console.error("Error fetching recipe ingredients:", error);

    return res.status(500).json({
      message: "Failed to fetch recipe ingredients.",
    });
  }
};

export const updateIngredients = async (
  req: Request,
  res: Response
) => {
  try {
    const { userId } = getAuth(req);

    if (!userId) {
      return res.status(401).json({
        message: "You must sign in to update ingredients.",
      });
    }

    const recipeName = decodeURIComponent(
      String(req.params.recipeName ?? "")
    );

    const { ingredients } = req.body;

    // Find the recipe and verify ownership.
    const recipe = await prisma.recipe.findFirst({
      where: {
        name: recipeName,
      },
    });

    if (!recipe) {
      return res.status(404).json({
        message: "Recipe not found.",
      });
    }

    if (recipe.createdById !== userId) {
      return res.status(403).json({
        message: "You can only manage ingredients for your own recipes.",
      });
    }

    // Update the recipe's ingredients.
    const updatedIngredients =
      await ingredientService.updateIngredients(
        recipeName,
        ingredients
      );

    // Record the ingredient update in the user's activity.
    await prisma.activity.create({
      data: {
        userId,
        recipeId: recipe.id,
        action: "UPDATED_INGREDIENTS",
        details: `Updated ingredients for recipe: ${recipe.name}`,
      },
    });

    return res.status(200).json(updatedIngredients);
  } catch (error) {
    console.error("Error updating ingredients:", error);

    if (
      error instanceof Error &&
      error.message === "Recipe not found."
    ) {
      return res.status(404).json({
        message: error.message,
      });
    }

    return res.status(400).json({
      message:
        error instanceof Error
          ? error.message
          : "Failed to update ingredients.",
    });
  }
};
