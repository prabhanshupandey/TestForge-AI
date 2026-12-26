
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



export async function addProjectMember(
  projectId: string,
  adminId: string,
  email: string,
  role: "QA" | "DEVELOPER"
) {
  // Check whether requester is project ADMIN
  const adminMembership = await prisma.projectMember.findFirst({
    where: {
      projectId,
      userId: adminId,
      role: "ADMIN",
    },
  });

  if (!adminMembership) {
    throw new Error("PROJECT_NOT_FOUND_OR_FORBIDDEN");
  }

  // Find user by email
  const user = await prisma.user.findUnique({
    where: {
      email: email.toLowerCase(),
    },
    select: {
      id: true,
      name: true,
      email: true,
    },
  });

  if (!user) {
    throw new Error("USER_NOT_FOUND");
  }

  // Check existing membership
  const existingMember = await prisma.projectMember.findUnique({
    where: {
      projectId_userId: {
        projectId,
        userId: user.id,
      },
    },
  });

  if (existingMember) {
    throw new Error("MEMBER_ALREADY_EXISTS");
  }

  // Add member
  const member = await prisma.projectMember.create({
    data: {
      projectId,
      userId: user.id,
      role,
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });

  return member;
}
