
import { prisma } from "../../config/db.js";

interface CreateProjectInput {
  name: string;
  description?: string;
}

export async function createProject(
  data: CreateProjectInput,
  userId: string
) {
  const project = await prisma.project.create({
    data: {
      name: data.name,
      description: data.description || null,
      createdById: userId,

      members: {
        create: {
          userId,
          role: "ADMIN",
        },
      },
    },
    include: {
      createdBy: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      members: {
        select: {
          id: true,
          role: true,
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      },
    },
  });

  return project;
}
export async function getUserProjects(userId: string) {
  const projects = await prisma.project.findMany({
    where: {
      members: {
        some: {
          userId,
        },
      },
    },
    include: {
      createdBy: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      members: {
        select: {
          id: true,
          role: true,
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return projects;
}

export async function updateProject(
  projectId: string,
  userId: string,
  data: {
    name?: string;
    description?: string;
  }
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

  const project = await prisma.project.update({
    where: {
      id: projectId,
    },
    data: {
      ...data,
    },
  });

  return project;
}

export async function deleteProject(
  projectId: string,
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

  await prisma.project.delete({
    where: {
      id: projectId,
    },
  });

  return true;
}