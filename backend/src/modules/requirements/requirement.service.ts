
import { prisma } from "../../config/db.js";

interface CreateRequirementInput {
  title: string;
  description: string;
  priority?: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  status?: "DRAFT" | "READY";
}

interface UpdateRequirementInput {
  title?: string;
  description?: string;
  priority?: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  status?: "DRAFT" | "READY";
}

// Create Requirement
export async function createRequirement(
  projectId: string,
  userId: string,
  data: CreateRequirementInput
) {
  const membership = await prisma.projectMember.findFirst({
    where: {
      projectId,
      userId,
      role: {
        in: ["ADMIN", "QA"],
      },
    },
  });

  if (!membership) {
    throw new Error("PROJECT_NOT_FOUND_OR_FORBIDDEN");
  }

  const requirement = await prisma.requirement.create({
    data: {
      title: data.title,
      description: data.description,
      priority: data.priority ?? "MEDIUM",
      status: data.status ?? "DRAFT",
      projectId,
      createdById: userId,
    },
    include: {
      createdBy: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });

  return requirement;
}

// Get Project Requirements
export async function getProjectRequirements(
  projectId: string,
  userId: string
) {
  const membership = await prisma.projectMember.findFirst({
    where: {
      projectId,
      userId,
    },
  });

  if (!membership) {
    throw new Error("PROJECT_NOT_FOUND_OR_FORBIDDEN");
  }

  const requirements = await prisma.requirement.findMany({
    where: {
      projectId,
    },
    include: {
      createdBy: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return requirements;
}

// Update Requirement
export async function updateRequirement(
  projectId: string,
  requirementId: string,
  userId: string,
  data: UpdateRequirementInput
) {
  const membership = await prisma.projectMember.findFirst({
    where: {
      projectId,
      userId,
      role: {
        in: ["ADMIN", "QA"],
      },
    },
  });

  if (!membership) {
    throw new Error("PROJECT_NOT_FOUND_OR_FORBIDDEN");
  }

  const existingRequirement = await prisma.requirement.findFirst({
    where: {
      id: requirementId,
      projectId,
    },
  });

  if (!existingRequirement) {
    throw new Error("REQUIREMENT_NOT_FOUND");
  }

  const updatedRequirement = await prisma.requirement.update({
    where: {
      id: requirementId,
    },
    data,
    include: {
      createdBy: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });

  return updatedRequirement;
}

// Delete Requirement
export async function deleteRequirement(
  projectId: string,
  requirementId: string,
  userId: string
) {
  const membership = await prisma.projectMember.findFirst({
    where: {
      projectId,
      userId,
      role: "ADMIN",
    },
  });

  if (!membership) {
    throw new Error("PROJECT_NOT_FOUND_OR_FORBIDDEN");
  }

  const requirement = await prisma.requirement.findFirst({
    where: {
      id: requirementId,
      projectId,
    },
  });

  if (!requirement) {
    throw new Error("REQUIREMENT_NOT_FOUND");
  }

  await prisma.requirement.delete({
    where: {
      id: requirementId,
    },
  });

  return true;
}
