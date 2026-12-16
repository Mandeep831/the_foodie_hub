
import { useState, useEffect } from "react";
import "./App.css";
import AuthStatus from "./components/AuthStatus";

import {
  Show,
  SignInButton,
  SignUpButton,
  UserButton,
} from "@clerk/react";

import {
  Routes,
  Route,
  Navigate,
  Link,
} from "react-router-dom";

import RecipeList from "./components/recipeList/RecipeList";
import PersonalDashboard from "./components/personal/personalDashboard";

import { useRecipes } from "./hooks/useRecipes";
import { useReviews } from "./hooks/useReviews";
import { useUserActivity } from "./hooks/useUserActivity";

import IngredientsList, {
  type RecipeIngredients,
} from "./components/ingredients/IngredientsList";

import { ingredientService } from "./services/ingredientService";
import Reviews from "./components/Reviews/review";

function App() {
  const {
    recipes,
    addRecipe,
    removeRecipe,
    updateRecipe,
  } = useRecipes();

  const {
    reviews,
    addReview,
    removeReview,
    updateReview,
    loading: reviewsLoading,
    error: reviewsError,
  } = useReviews();

  const [ingredientsData, setIngredientsData] =
    useState<RecipeIngredients[]>([]);

  const { activityCount, increaseActivity } =
    useUserActivity();

  useEffect(() => {
    const loadIngredients = async () => {
      try {
        const ingredients =
          await ingredientService.getAllIngredients();

        setIngredientsData(ingredients);
      } catch (error) {
        console.error("Failed to load ingredients:", error);
      }
    };

    loadIngredients();
  }, []);

  return (
    <>
      <header>
        <h1>FoodieHub</h1>

        <AuthStatus />

        <nav>
          <Link to="/recipes">Recipes</Link>
          {" | "}
          <Link to="/ingredients">Ingredients</Link>
          {" | "}
          <Link to="/reviews">Reviews</Link>
          {" | "}

          <Show when="signed-in">
            <Link to="/my-foodiehub">My FoodieHub</Link>
            {" | "}
            <UserButton />
          </Show>

          <Show when="signed-out">
            <SignInButton mode="modal">
              <button type="button">Login</button>
            </SignInButton>

            <SignUpButton mode="modal">
              <button type="button">Sign Up</button>
            </SignUpButton>
          </Show>
        </nav>
      </header>

      <main>
        <Routes>
          <Route
            path="/"
            element={<Navigate to="/recipes" replace />}
          />

          <Route
            path="/recipes"
            element={
              <RecipeList
                recipes={recipes}
                addRecipe={addRecipe}
                removeRecipe={removeRecipe}
                updateRecipe={updateRecipe}
                ingredientsData={ingredientsData}
                setIngredientsData={setIngredientsData}
                reviews={reviews}
                activityCount={activityCount}
                increaseActivity={increaseActivity}
              />
            }
          />

          <Route
            path="/ingredients"
            element={
              <IngredientsList
                ingredientsData={ingredientsData}
                setIngredientsData={setIngredientsData}
                activityCount={activityCount}
                increaseActivity={increaseActivity}
              />
            }
          />

          <Route
            path="/reviews"
            element={
              <Reviews
                reviews={reviews}
                addReview={addReview}
                removeReview={removeReview}
                updateReview={updateReview}
                activityCount={activityCount}
                increaseActivity={increaseActivity}
                recipes={recipes}
                loading={reviewsLoading}
                error={reviewsError}
              />
            }
          />

          <Route
            path="/my-foodiehub"
            element={<PersonalDashboard />}
          />

          <Route
            path="*"
            element={<Navigate to="/recipes" replace />}
          />
        </Routes>
      </main>

      <footer>
        <p>FoodieHub</p>
      </footer>
    </>
  );
}

export default App;
