
import { Router } from "express";
import { requireAuth } from "../../middleware/auth.middleware.js";

import {
  createProjectController,
  getProjectsController,
  updateProjectController,
  deleteProjectController,
  addProjectMemberController,
  getProjectMembersController,
    updateProjectMemberRoleController,
      removeProjectMemberController,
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

// Get Project Members
router.get(
  "/:projectId/members",
  requireAuth,
  getProjectMembersController
);


// Update Team Member Role
router.put(
  "/:projectId/members/:memberId",
  requireAuth,
  updateProjectMemberRoleController
);

// Remove Team Member
router.delete(
  "/:projectId/members/:memberId",
  requireAuth,
  removeProjectMemberController
);
export default router;
