import type {
  Request,
  Response,
  NextFunction
} from "express";
import { getAuth } from "@clerk/express";

export const requireSignedIn = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { userId } = getAuth(req);

  if (!userId) {
    res.status(401).json({
      message: "You must sign in to perform this action",
    });
    return;
  }

  next();
};