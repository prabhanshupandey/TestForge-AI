
import type { Request, Response } from "express";

import {
  createRequirementSchema,
  updateRequirementSchema,
} from "./requirement.validation.js";

import {
  createRequirement,
  getProjectRequirements,
  updateRequirement,
  deleteRequirement,
} from "./requirement.service.js";

// Create Requirement
export async function createRequirementController(
  req: Request,
  res: Response
) {
  try {
    const validation = createRequirementSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten(),
      });
    }

    const projectId = req.params.projectId as string;
const userId = res.locals.auth.userId as string;

    const requirement = await createRequirement(
      projectId,
      userId,
      validation.data
    );

    return res.status(201).json({
      success: true,
      message: "Requirement created successfully",
      data: requirement,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "PROJECT_NOT_FOUND_OR_FORBIDDEN") {
        return res.status(403).json({
          success: false,
          message: "You do not have permission to access this project",
        });
      }
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create requirement",
    });
  }
}

// Get Project Requirements
export async function getProjectRequirementsController(
  req: Request,
  res: Response
) {
  try {
    const projectId = req.params.projectId as string;
  const userId = res.locals.auth.userId as string;

    const requirements = await getProjectRequirements(
      projectId,
      userId
    );

    return res.status(200).json({
      success: true,
      message: "Requirements fetched successfully",
      data: requirements,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "PROJECT_NOT_FOUND_OR_FORBIDDEN") {
        return res.status(403).json({
          success: false,
          message: "You do not have permission to access this project",
        });
      }
    }

    return res.status(500).json({
      success: false,
      message: "Failed to fetch requirements",
    });
  }
}

// Update Requirement
export async function updateRequirementController(
  req: Request,
  res: Response
) {
  try {
    const validation = updateRequirementSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten(),
      });
    }

    if (Object.keys(validation.data).length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one field is required to update",
      });
    }

    const projectId = req.params.projectId as string;
    const requirementId = req.params.requirementId as string;
    const userId = res.locals.auth.userId as string;

    const requirement = await updateRequirement(
      projectId,
      requirementId,
      userId,
      validation.data
    );

    return res.status(200).json({
      success: true,
      message: "Requirement updated successfully",
      data: requirement,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "PROJECT_NOT_FOUND_OR_FORBIDDEN") {
        return res.status(403).json({
          success: false,
          message: "You do not have permission to access this project",
        });
      }

      if (error.message === "REQUIREMENT_NOT_FOUND") {
        return res.status(404).json({
          success: false,
          message: "Requirement not found",
        });
      }
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update requirement",
    });
  }
}

// Delete Requirement
export async function deleteRequirementController(
  req: Request,
  res: Response
) {
  try {
    const projectId = req.params.projectId as string;
    const requirementId = req.params.requirementId as string;
 const userId = res.locals.auth.userId as string;

    await deleteRequirement(
      projectId,
      requirementId,
      userId
    );

    return res.status(200).json({
      success: true,
      message: "Requirement deleted successfully",
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "PROJECT_NOT_FOUND_OR_FORBIDDEN") {
        return res.status(403).json({
          success: false,
          message: "You do not have permission to access this project",
        });
      }

      if (error.message === "REQUIREMENT_NOT_FOUND") {
        return res.status(404).json({
          success: false,
          message: "Requirement not found",
        });
      }
    }

    return res.status(500).json({
      success: false,
      message: "Failed to delete requirement",
    });
  }
}
