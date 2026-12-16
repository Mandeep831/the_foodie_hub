
import type { Request, Response } from "express";
import { getAuth } from "@clerk/express";
import { prisma } from "../prisma.js";
import * as recipeService from "../services/recipeService.js";

export const getRecipes = async (_req: Request, res: Response) => {
  try {
    const recipes = await recipeService.getAllRecipes();
    return res.status(200).json(recipes);
  } catch {
    return res.status(500).json({ message: "Failed to fetch recipes." });
  }
};

export const getRecipe = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "Invalid recipe ID." });
    }

    const recipe = await recipeService.getRecipeById(id);

    if (!recipe) {
      return res.status(404).json({ message: "Recipe not found." });
    }

    return res.status(200).json(recipe);
  } catch {
    return res.status(500).json({ message: "Failed to fetch recipe." });
  }
};

// Create a recipe and associate it with the signed-in user
export const addRecipe = async (req: Request, res: Response) => {
  try {
    const { userId } = getAuth(req);
    const { name, description } = req.body;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized." });
    }

    if (
      typeof name !== "string" ||
      typeof description !== "string" ||
      !name.trim() ||
      !description.trim()
    ) {
      return res.status(400).json({
        message: "Name and description are required.",
      });
    }

    const recipe = await prisma.$transaction(async (tx) => {
      await tx.user.upsert({
        where: { id: userId },
        update: {},
        create: { id: userId },
      });

      const newRecipe = await tx.recipe.create({
        data: {
          name: name.trim(),
          description: description.trim(),
          createdById: userId,
        },
      });

      await tx.activity.create({
        data: {
          userId,
          recipeId: newRecipe.id,
          action: "CREATED_RECIPE",
          details: `Created recipe: ${newRecipe.name}`,
        },
      });

      return newRecipe;
    });

    return res.status(201).json(recipe);
  } catch {
    return res.status(500).json({ message: "Failed to create recipe." });
  }
};

// Only the recipe creator can edit their recipe
export const editRecipe = async (req: Request, res: Response) => {
  try {
    const { userId } = getAuth(req);
    const id = Number(req.params.id);
    const { name, description } = req.body;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized." });
    }

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "Invalid recipe ID." });
    }

    if (
      typeof name !== "string" ||
      typeof description !== "string" ||
      !name.trim() ||
      !description.trim()
    ) {
      return res.status(400).json({
        message: "Name and description are required.",
      });
    }

    const existingRecipe = await prisma.recipe.findUnique({
      where: { id },
    });

    if (!existingRecipe) {
      return res.status(404).json({ message: "Recipe not found." });
    }

    if (existingRecipe.createdById !== userId) {
      return res.status(403).json({
        message: "You can only edit recipes you created.",
      });
    }

    const updatedRecipe = await prisma.$transaction(async (tx) => {
      const recipe = await tx.recipe.update({
        where: { id },
        data: {
          name: name.trim(),
          description: description.trim(),
        },
      });

      await tx.activity.create({
        data: {
          userId,
          recipeId: id,
          action: "UPDATED_RECIPE",
          details: `Updated recipe: ${recipe.name}`,
        },
      });

      return recipe;
    });

    return res.status(200).json(updatedRecipe);
  } catch {
    return res.status(500).json({ message: "Failed to update recipe." });
  }
};

// Only the recipe creator can delete their recipe
export const removeRecipe = async (req: Request, res: Response) => {
  try {
    const { userId } = getAuth(req);
    const id = Number(req.params.id);

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized." });
    }

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "Invalid recipe ID." });
    }

    const existingRecipe = await prisma.recipe.findUnique({
      where: { id },
    });

    if (!existingRecipe) {
      return res.status(404).json({ message: "Recipe not found." });
    }

    if (existingRecipe.createdById !== userId) {
      return res.status(403).json({
        message: "You can only delete recipes you created.",
      });
    }

    await prisma.$transaction(async (tx) => {
      await tx.activity.create({
        data: {
          userId,
          action: "DELETED_RECIPE",
          details: `Deleted recipe: ${existingRecipe.name}`,
        },
      });

      await tx.recipe.delete({
        where: { id },
      });
    });

    return res.status(200).json({
      message: "Recipe deleted successfully.",
    });
  } catch {
    return res.status(500).json({ message: "Failed to delete recipe." });
  }
};
