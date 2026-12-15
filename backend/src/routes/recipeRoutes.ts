import { Router } from "express";
import { validateRecipeId } from "../middleware/validateRecipeId.js";
import { requireSignedIn } from "../middleware/requireSignedIn.js";
import {
  getRecipes,
  getRecipe,
  addRecipe,
  editRecipe,
  removeRecipe,
} from "../controllers/recipeController.js";
import { validateRecipe } from "../middleware/validateRecipe.js";

const router = Router();

router.get("/", getRecipes);

router.get("/:id", validateRecipeId, getRecipe);

router.post(
  "/",
  requireSignedIn,
  validateRecipe,
  addRecipe
);

router.put(
  "/:id",
  requireSignedIn,
  validateRecipeId,
  editRecipe
);

router.delete(
  "/:id",
  requireSignedIn,
  validateRecipeId,
  removeRecipe
);

export default router;