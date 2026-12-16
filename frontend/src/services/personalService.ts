
import type { Recipe } from "../data/recipes";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api/recipes";

const PERSONAL_API_URL =
  `${API_BASE_URL.replace(/\/api\/recipes\/?$/, "").replace(/\/$/, "")}/api/personal`;3
export type Contribution = {
  id: string;
  type: "Recipe" | "Ingredient" | "Review";
  name: string;
  description: string;
  wasUpdated: boolean;
  lastUpdatedAt: string | null;
};

export type Activity = {
  id: number;
  action: string;
  details: string | null;
  createdAt: string;
  recipe?: Recipe | null;
};

async function request<T>(
  endpoint: string,
  token: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${PERSONAL_API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export const personalService = {
  getContributions: (token: string) =>
    request<Contribution[]>("/contributions", token),

  getFavourites: (token: string) =>
    request<{ recipe: Recipe }[]>("/favourites", token),

  getSaved: (token: string) =>
    request<{ recipe: Recipe }[]>("/saved", token),

  getActivity: (token: string) =>
    request<Activity[]>("/activity", token),

  addFavourite: (recipeId: number, token: string) =>
    request("/favourites", token, {
      method: "POST",
      body: JSON.stringify({ recipeId }),
    }),

  removeFavourite: (recipeId: number, token: string) =>
    request(`/favourites/${recipeId}`, token, {
      method: "DELETE",
    }),

  addSaved: (recipeId: number, token: string) =>
    request("/saved", token, {
      method: "POST",
      body: JSON.stringify({ recipeId }),
    }),

  removeSaved: (recipeId: number, token: string) =>
    request(`/saved/${recipeId}`, token, {
      method: "DELETE",
    }),

  // Existing RecipeList method names
  getSavedRecipes: (token: string) =>
    request<{ recipe: Recipe }[]>("/saved", token),

  saveRecipe: (recipeId: number, token: string) =>
    request("/saved", token, {
      method: "POST",
      body: JSON.stringify({ recipeId }),
    }),

  removeSavedRecipe: (recipeId: number, token: string) =>
    request(`/saved/${recipeId}`, token, {
      method: "DELETE",
    }),
};
