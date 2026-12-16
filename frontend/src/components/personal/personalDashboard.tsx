
import { useEffect, useState } from "react";
import { useAuth, useUser } from "@clerk/react";
import {
  personalService,
  type Activity,
  type Contribution,
} from "../../services/personalService";
import type { Recipe } from "../../data/recipes";

type Tab = "contributions" | "favourites" | "saved" | "activity";

function PersonalDashboard() {
  const { isLoaded, isSignedIn } = useUser();
  const { getToken } = useAuth();

  const [activeTab, setActiveTab] = useState<Tab>("contributions");
  const [contributions, setContributions] = useState<Contribution[]>([]);
  const [favourites, setFavourites] = useState<{ recipe: Recipe }[]>([]);
  const [saved, setSaved] = useState<{ recipe: Recipe }[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;

    const loadDashboard = async () => {
      setLoading(true);
      setError("");

      try {
        const token = await getToken();

        if (!token) {
          throw new Error("Unable to authenticate.");
        }

        const [myContributions, myFavourites, mySaved, myActivity] =
          await Promise.all([
            personalService.getContributions(token),
            personalService.getFavourites(token),
            personalService.getSavedRecipes(token),
            personalService.getActivity(token),
          ]);

        setContributions(myContributions);
        setFavourites(myFavourites);
        setSaved(mySaved);
        setActivities(myActivity);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load dashboard."
        );
      } finally {
        setLoading(false);
      }
    };

    void loadDashboard();
  }, [isLoaded, isSignedIn, getToken]);

  if (!isLoaded) return <p>Loading...</p>;

  if (!isSignedIn) {
    return <p>Please sign in to view your personal FoodieHub dashboard.</p>;
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: "contributions", label: "My Contributions" },
    { id: "favourites", label: "My Favourites" },
    { id: "saved", label: "My Saved Recipes" },
    { id: "activity", label: "My Activity" },
  ];

  const renderRecipeCard = (recipe: Recipe) => (
    <article className="recipe-card" key={recipe.id}>
      <h3>{recipe.name}</h3>
      <p>{recipe.description}</p>
    </article>
  );

  return (
    <section className="personal-dashboard">
      <h2>My FoodieHub</h2>
      <p>Your personal recipes, favourites, saved recipes and activity.</p>

      <nav className="personal-tabs">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            aria-pressed={activeTab === tab.id}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {loading && <p>Loading your information...</p>}
      {error && <p role="alert">{error}</p>}

      {!loading && !error && activeTab === "contributions" && (
        <div className="recipe-cards">
          {contributions.length > 0 ? (
            contributions.map((item) => (
              <article className="recipe-card" key={item.id}>
                <div className="contribution-header">
                  <div>
                    <span className="contribution-type">
                      {item.type}
                    </span>
                    <h3>{item.name}</h3>
                  </div>

                  {item.wasUpdated && (
                    <span className="updated-badge">Updated</span>
                  )}
                </div>

                <p>{item.description}</p>

                {item.lastUpdatedAt && (
                  <small className="last-updated">
                    Last updated:{" "}
                    {new Date(item.lastUpdatedAt).toLocaleString()}
                  </small>
                )}
              </article>
            ))
          ) : (
            <p>Nothing here yet.</p>
          )}
        </div>
      )}

      {!loading && !error && activeTab === "favourites" && (
        <div className="recipe-cards">
          {favourites.length > 0
            ? favourites.map((item) => renderRecipeCard(item.recipe))
            : <p>Nothing here yet.</p>}
        </div>
      )}

      {!loading && !error && activeTab === "saved" && (
        <div className="recipe-cards">
          {saved.length > 0
            ? saved.map((item) => renderRecipeCard(item.recipe))
            : <p>Nothing here yet.</p>}
        </div>
      )}

      {!loading && !error && activeTab === "activity" && (
        <div className="activity-list">
          {activities.length > 0 ? (
            activities.map((activity) => (
              <article key={activity.id}>
                <h3>{activity.action.replaceAll("_", " ")}</h3>
                <p>
                  {activity.details ||
                    activity.recipe?.name ||
                    "FoodieHub activity"}
                </p>
                <small>
                  {new Date(activity.createdAt).toLocaleString()}
                </small>
              </article>
            ))
          ) : (
            <p>No activity recorded yet.</p>
          )}
        </div>
      )}
    </section>
  );
}

export default PersonalDashboard;
