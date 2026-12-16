import recipeRoutes from "./routes/recipeRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import ingredientRoutes from "./routes/ingredientRoutes.js";
import { prisma } from "./prisma.js";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { clerkMiddleware, getAuth } from "@clerk/express";
import personalRoutes from "./routes/personalRoutes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(clerkMiddleware());
app.use(cors());
app.use(express.json());

app.get("/api/auth/status", (req, res) => {
  const { isAuthenticated, userId } = getAuth(req);

  res.json({
    isAuthenticated,
    userId: userId ?? null,
  });
});

// Get or create the logged-in user's profile
app.get("/api/me", async (req, res) => {
  try {
    const { userId } = getAuth(req);

    if (!userId) {
      return res.status(401).json({
        message: "You must be logged in.",
      });
    }

    const user = await prisma.user.upsert({
      where: { id: userId },
      update: {},
      create: { id: userId },
    });

    return res.json({
      message: "User profile retrieved successfully.",
      user,
    });
  } catch (error) {
    console.error("Failed to retrieve user profile:", error);

    return res.status(500).json({
      message: "Internal server error.",
    });
  }
});

// Increase the logged-in user's activity count
app.post("/api/me/activity", async (req, res) => {
  try {
    const { userId } = getAuth(req);

    if (!userId) {
      return res.status(401).json({
        message: "You must be logged in.",
      });
    }

    const user = await prisma.user.upsert({
      where: { id: userId },
      update: {
        activityCount: { increment: 1 },
      },
      create: {
        id: userId,
        activityCount: 1,
      },
    });

    return res.json({
      message: "Activity count updated successfully.",
      user,
    });
  } catch (error) {
    console.error("Failed to update activity:", error);

    return res.status(500).json({
      message: "Unable to update activity count.",
    });
  }
});

app.use("/api/recipes", recipeRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/ingredients", ingredientRoutes);
app.use("/api/personal", personalRoutes);

app.get("/", (_req, res) => {
  res.json({ message: "FoodieHub Backend is running!" });
});

app.get("/api/health", (_req, res) => {
  res.json({
    status: "success",
    message: "FoodieHub API is working!",
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);

  prisma.$connect()
    .then(() => console.log("Database connected successfully!"))
    .catch((error: unknown) =>
      console.error("Database connection failed:", error)
    );
});
