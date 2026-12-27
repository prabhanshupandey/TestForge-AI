
import type { Request, Response } from "express";
import {
  createProjectSchema,
  updateProjectSchema,
   addProjectMemberSchema,
   updateProjectMemberRoleSchema,
} from "./project.validation.js";
import {
  createProject,
  getUserProjects,
  updateProject,
  deleteProject,
  addProjectMember,
    getProjectMembers,
     updateProjectMemberRole,
       removeProjectMember,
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



export async function addProjectMemberController(
  req: Request,
  res: Response
) {
  try {
    const validation = addProjectMemberSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.issues,
      });
    }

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

    const member = await addProjectMember(
      projectId,
      userId,
      validation.data.email,
      validation.data.role
    );

    return res.status(201).json({
      success: true,
      message: "Team member added successfully",
      data: member,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "PROJECT_NOT_FOUND_OR_FORBIDDEN") {
        return res.status(404).json({
          success: false,
          message: "Project not found or you do not have permission",
        });
      }

      if (error.message === "USER_NOT_FOUND") {
        return res.status(404).json({
          success: false,
          message: "User with this email was not found",
        });
      }

      if (error.message === "MEMBER_ALREADY_EXISTS") {
        return res.status(409).json({
          success: false,
          message: "User is already a project member",
        });
      }
    }

    console.error("Add project member error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to add team member",
    });
  }
}


export async function getProjectMembersController(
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

    const members = await getProjectMembers(projectId, userId);

    return res.status(200).json({
      success: true,
      message: "Project members fetched successfully",
      count: members.length,
      data: members,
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

    console.error("Get project members error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch project members",
    });
  }
}


export async function updateProjectMemberRoleController(
  req: Request,
  res: Response
) {
  try {
    const userId = res.locals.auth?.userId;
    const projectId = req.params.projectId;
    const memberId = req.params.memberId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    if (
      typeof projectId !== "string" ||
      typeof memberId !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid Project ID and Member ID are required",
      });
    }

    const validation = updateProjectMemberRoleSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const updatedMember = await updateProjectMemberRole(
      projectId,
      userId,
      memberId,
      validation.data.role
    );

    return res.status(200).json({
      success: true,
      message: "Team member role updated successfully",
      data: updatedMember,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "PROJECT_NOT_FOUND_OR_FORBIDDEN"
    ) {
      return res.status(403).json({
        success: false,
        message: "Only project admin can update member roles",
      });
    }

    if (
      error instanceof Error &&
      error.message === "MEMBER_NOT_FOUND"
    ) {
      return res.status(404).json({
        success: false,
        message: "Project member not found",
      });
    }

    console.error("Update project member role error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update team member role",
    });
  }
}

export async function removeProjectMemberController(
  req: Request,
  res: Response
) {
  try {
    const userId = res.locals.auth?.userId;
    const projectId = req.params.projectId;
    const memberId = req.params.memberId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    if (
      typeof projectId !== "string" ||
      typeof memberId !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid Project ID and Member ID are required",
      });
    }

    await removeProjectMember(projectId, userId, memberId);

    return res.status(200).json({
      success: true,
      message: "Team member removed successfully",
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "PROJECT_NOT_FOUND_OR_FORBIDDEN"
    ) {
      return res.status(403).json({
        success: false,
        message: "Only project admin can remove members",
      });
    }

    if (
      error instanceof Error &&
      error.message === "MEMBER_NOT_FOUND"
    ) {
      return res.status(404).json({
        success: false,
        message: "Project member not found",
      });
    }

    if (
      error instanceof Error &&
      error.message === "CANNOT_REMOVE_SELF"
    ) {
      return res.status(400).json({
        success: false,
        message: "You cannot remove yourself from the project",
      });
    }

    if (
      error instanceof Error &&
      error.message === "CANNOT_REMOVE_PROJECT_ADMIN"
    ) {
      return res.status(400).json({
        success: false,
        message: "Project admin cannot be removed",
      });
    }

    console.error("Remove project member error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to remove team member",
    });
  }
}