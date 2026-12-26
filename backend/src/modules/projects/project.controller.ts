
import type { Request, Response } from "express";
import {
  createProjectSchema,
  updateProjectSchema,
} from "./project.validation.js";
import {
  createProject,
  getUserProjects,
  updateProject,
  deleteProject,
} from "./project.service.js";

export async function createProjectController(
  req: Request,
  res: Response
) {
  try {
    const validation = createProjectSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.issues,
      });
    }

    const userId = res.locals.auth?.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const project = await createProject(validation.data, userId);

    return res.status(201).json({
      success: true,
      message: "Project created successfully",
      data: project,
    });
  } catch (error) {
    console.error("Create project error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create project",
    });
  }
}


export async function getProjectsController(
  req: Request,
  res: Response
) {
  try {
    const userId = res.locals.auth?.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const projects = await getUserProjects(userId);

    return res.status(200).json({
      success: true,
      message: "Projects fetched successfully",
      count: projects.length,
      data: projects,
    });
  } catch (error) {
    console.error("Get projects error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch projects",
    });
  }
}



export async function updateProjectController(
  req: Request,
  res: Response
) {
  try {
    const validation = updateProjectSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.issues,
      });
    }

    const userId = res.locals.auth?.userId;
   

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

 const projectId = req.params.projectId;

if (typeof projectId !== "string") {
  return res.status(400).json({
    success: false,
    message: "Valid Project ID is required",
  });
}

    const project = await updateProject(
      projectId,
      userId,
      validation.data
    );

    return res.status(200).json({
      success: true,
      message: "Project updated successfully",
      data: project,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "PROJECT_NOT_FOUND_OR_FORBIDDEN"
    ) {
      return res.status(404).json({
        success: false,
        message: "Project not found or you do not have permission",
      });
    }

    console.error("Update project error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update project",
    });
  }
}


export async function deleteProjectController(
  req: Request,
  res: Response
) {
  try {
    const userId = res.locals.auth?.userId;
    const projectId = req.params.projectId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    if (typeof projectId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Valid Project ID is required",
      });
    }

    await deleteProject(projectId, userId);

    return res.status(200).json({
      success: true,
      message: "Project deleted successfully",
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "PROJECT_NOT_FOUND_OR_FORBIDDEN"
    ) {
      return res.status(404).json({
        success: false,
        message: "Project not found or you do not have permission",
      });
    }

    console.error("Delete project error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete project",
    });
  }
}

