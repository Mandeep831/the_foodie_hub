
import { Router, type Request, type Response } from "express";
import { getAuth } from "@clerk/express";
import { prisma } from "../prisma.js";

const router = Router();

async function ensureUser(userId: string) {
  await prisma.user.upsert({
    where: { id: userId },
    update: {},
    create: { id: userId },
  });
}

async function recordActivity(
  userId: string,
  action: string,
  recipeId?: number,
  details?: string
) {
  await prisma.activity.create({
    data: {
      userId,
      action,
      recipeId: recipeId ?? null,
      details: details ?? null,
    },
  });

  await prisma.user.update({
    where: { id: userId },
    data: { activityCount: { increment: 1 } },
  });
}

function getRecipeId(req: Request, res: Response): number | null {
  const recipeId = Number(req.params.recipeId);

  if (!Number.isInteger(recipeId) || recipeId <= 0) {
    res.status(400).json({ message: "Invalid recipe ID" });
    return null;
  }

  return recipeId;
}

// GET: All contributions made by the signed-in user
router.get("/contributions", async (req, res) => {
  try {
    const { userId } = getAuth(req);

    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    await ensureUser(userId);

    const recipes = await prisma.recipe.findMany({
      where: { createdById: userId },
      include: {
        ingredients: {
          include: { ingredient: true },
        },
        activities: {
          where: {
            userId,
            action: {
              in: ["UPDATED_RECIPE", "UPDATED_INGREDIENTS"],
            },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    const reviews = await prisma.review.findMany({
      where: { userId },
      include: { recipe: true },
    });

    const recipeContributions = recipes.map((recipe) => {
      const latestUpdate = recipe.activities.find(
        (activity) => activity.action === "UPDATED_RECIPE"
      );

      return {
        id: `recipe-${recipe.id}`,
        type: "Recipe" as const,
        name: recipe.name,
        description: recipe.description,
        wasUpdated: Boolean(latestUpdate),
        lastUpdatedAt: latestUpdate?.createdAt.toISOString() ?? null,
      };
    });

    const ingredientContributions = recipes.flatMap((recipe) => {
      const latestUpdate = recipe.activities.find(
        (activity) => activity.action === "UPDATED_INGREDIENTS"
      );

      return recipe.ingredients.map(({ ingredient }) => ({
        id: `ingredient-${recipe.id}-${ingredient.id}`,
        type: "Ingredient" as const,
        name: ingredient.name,
        description: `${ingredient.description} (Recipe: ${recipe.name})`,
        wasUpdated: Boolean(latestUpdate),
        lastUpdatedAt: latestUpdate?.createdAt.toISOString() ?? null,
      }));
    });

    const reviewContributions = reviews.map((review) => ({
      id: `review-${review.id}`,
      type: "Review" as const,
      name: `Review for ${review.recipe.name}`,
      description: review.comment,
      wasUpdated: false,
      lastUpdatedAt: null,
    }));

    res.json([
      ...recipeContributions,
      ...ingredientContributions,
      ...reviewContributions,
    ]);
  } catch (error) {
    console.error("Error fetching contributions:", error);
    res.status(500).json({ message: "Failed to fetch contributions" });
  }
});

// GET: Favourite recipes
router.get("/favourites", async (req, res) => {
  try {
    const { userId } = getAuth(req);

    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    await ensureUser(userId);

    const favourites = await prisma.favorite.findMany({
      where: { userId },
      include: { recipe: true },
      orderBy: { createdAt: "desc" },
    });

    res.json(favourites);
  } catch (error) {
    console.error("Error fetching favourites:", error);
    res.status(500).json({ message: "Failed to fetch favourites" });
  }
});

// POST: Add a favourite recipe
router.post("/favourites", async (req, res) => {
  try {
    const { userId } = getAuth(req);

    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const recipeId = Number(req.body.recipeId);

    if (!Number.isInteger(recipeId) || recipeId <= 0) {
      res.status(400).json({ message: "Invalid recipe ID" });
      return;
    }

    await ensureUser(userId);

    const favourite = await prisma.favorite.upsert({
      where: {
        userId_recipeId: { userId, recipeId },
      },
      update: {},
      create: { userId, recipeId },
      include: { recipe: true },
    });

    await recordActivity(userId, "ADDED_FAVOURITE", recipeId);

    res.status(201).json(favourite);
  } catch (error) {
    console.error("Error adding favourite:", error);
    res.status(500).json({ message: "Failed to add favourite" });
  }
});

// DELETE: Remove a favourite recipe
router.delete("/favourites/:recipeId", async (req, res) => {
  try {
    const { userId } = getAuth(req);

    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const recipeId = getRecipeId(req, res);
    if (recipeId === null) return;

    const existing = await prisma.favorite.findUnique({
      where: { userId_recipeId: { userId, recipeId } },
    });

    if (!existing) {
      res.status(404).json({ message: "Favourite not found" });
      return;
    }

    await prisma.favorite.delete({
      where: { userId_recipeId: { userId, recipeId } },
    });

    await recordActivity(userId, "REMOVED_FAVOURITE", recipeId);

    res.status(204).send();
  } catch (error) {
    console.error("Error removing favourite:", error);
    res.status(500).json({ message: "Failed to remove favourite" });
  }
});

// GET: Saved recipes
router.get("/saved", async (req, res) => {
  try {
    const { userId } = getAuth(req);

    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    await ensureUser(userId);

    const saved = await prisma.savedRecipe.findMany({
      where: { userId },
      include: { recipe: true },
      orderBy: { createdAt: "desc" },
    });

    res.json(saved);
  } catch (error) {
    console.error("Error fetching saved recipes:", error);
    res.status(500).json({ message: "Failed to fetch saved recipes" });
  }
});

// POST: Save a recipe
router.post("/saved", async (req, res) => {
  try {
    const { userId } = getAuth(req);

    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const recipeId = Number(req.body.recipeId);

    if (!Number.isInteger(recipeId) || recipeId <= 0) {
      res.status(400).json({ message: "Invalid recipe ID" });
      return;
    }

    await ensureUser(userId);

    const saved = await prisma.savedRecipe.upsert({
      where: {
        userId_recipeId: { userId, recipeId },
      },
      update: {},
      create: { userId, recipeId },
      include: { recipe: true },
    });

    await recordActivity(userId, "SAVED_RECIPE", recipeId);

    res.status(201).json(saved);
  } catch (error) {
    console.error("Error saving recipe:", error);
    res.status(500).json({ message: "Failed to save recipe" });
  }
});

// DELETE: Remove a saved recipe
router.delete("/saved/:recipeId", async (req, res) => {
  try {
    const { userId } = getAuth(req);

    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const recipeId = getRecipeId(req, res);
    if (recipeId === null) return;

    const existing = await prisma.savedRecipe.findUnique({
      where: { userId_recipeId: { userId, recipeId } },
    });

    if (!existing) {
      res.status(404).json({ message: "Saved recipe not found" });
      return;
    }

    await prisma.savedRecipe.delete({
      where: { userId_recipeId: { userId, recipeId } },
    });

    await recordActivity(userId, "REMOVED_SAVED_RECIPE", recipeId);

    res.status(204).send();
  } catch (error) {
    console.error("Error removing saved recipe:", error);
    res.status(500).json({ message: "Failed to remove saved recipe" });
  }
});

// GET: User activity
router.get("/activity", async (req, res) => {
  try {
    const { userId } = getAuth(req);

    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    await ensureUser(userId);

    const activities = await prisma.activity.findMany({
      where: { userId },
      include: { recipe: true },
      orderBy: { createdAt: "desc" },
    });

    res.json(activities);
  } catch (error) {
    console.error("Error fetching activity:", error);
    res.status(500).json({ message: "Failed to fetch activity" });
  }
});

export default router;
