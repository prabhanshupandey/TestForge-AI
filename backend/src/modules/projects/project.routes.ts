
import { Router } from "express";
import { requireAuth } from "../../middleware/auth.middleware.js";

import {
  createProjectController,
  getProjectsController,
  updateProjectController,
  deleteProjectController,
    addProjectMemberController,
} from "./project.controller.js";

const router = Router();

// Create Project
router.post("/", requireAuth, createProjectController);

// Get All Projects
router.get("/", requireAuth, getProjectsController);

// Update Project
router.put("/:projectId", requireAuth, updateProjectController);

// Delete Project
router.delete("/:projectId", requireAuth, deleteProjectController);
// Add Team Member
router.post(
  "/:projectId/members",
  requireAuth,
  addProjectMemberController
);

export default router;
