import { Router } from "express";
import { register, login } from "./auth.controller.js";
import {
  requireAuth,
  requireRole,
} from "../../middleware/auth.middleware.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);

// Any logged-in user
router.get("/me", requireAuth, (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Authenticated user",
    user: res.locals.auth,
  });
});

// ADMIN only
router.get(
  "/admin-test",
  requireAuth,
  requireRole("ADMIN"),
  (req, res) => {
    return res.status(200).json({
      success: true,
      message: "Welcome Admin! Access granted.",
    });
  }
);

// QA and ADMIN
router.get(
  "/qa-test",
  requireAuth,
  requireRole("QA", "ADMIN"),
  (req, res) => {
    return res.status(200).json({
      success: true,
      message: "QA access granted.",
    });
  }
);

export default router;