import { Router } from "express";
import {
  getAllIngredients,
  getIngredientsByRecipe,
  updateIngredients,
} from "../controllers/ingredientController.js";
import { validateIngredient } from "../middleware/validateIngredient.js";
import { requireSignedIn } from "../middleware/requireSignedIn.js";

const router = Router();

// Get ingredients for all recipes
router.get("/", getAllIngredients);

// Get ingredients for one recipe
router.get("/:recipeName", getIngredientsByRecipe);

// Replace ingredients for one recipe (authenticated users only)
router.put(
  "/:recipeName",
  requireSignedIn,
  validateIngredient,
  updateIngredients
);

export default router;