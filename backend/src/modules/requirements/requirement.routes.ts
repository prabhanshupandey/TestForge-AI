import { Router } from "express";

import {
  createRequirementController,
  getProjectRequirementsController,
  updateRequirementController,
  deleteRequirementController,
} from "./requirement.controller.js";

import { requireAuth } from "../../middleware/auth.middleware.js";

const router = Router();

router.use(requireAuth);

router.post(
  "/projects/:projectId/requirements",
  createRequirementController
);

router.get(
  "/projects/:projectId/requirements",
  getProjectRequirementsController
);

router.put(
  "/projects/:projectId/requirements/:requirementId",
  updateRequirementController
);

router.delete(
  "/projects/:projectId/requirements/:requirementId",
  deleteRequirementController
);

export default router;