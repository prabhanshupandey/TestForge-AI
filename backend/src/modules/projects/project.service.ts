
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

export async function getProjectMembers(
  projectId: string,
  userId: string
) {
  // Check whether user belongs to this project
  const membership = await prisma.projectMember.findFirst({
    where: {
      projectId,
      userId,
    },
  });

  if (!membership) {
    throw new Error("PROJECT_NOT_FOUND_OR_FORBIDDEN");
  }

  // Fetch all project members
  const members = await prisma.projectMember.findMany({
    where: {
      projectId,
    },
    select: {
      id: true,
      projectId: true,
      userId: true,
      role: true,
      createdAt: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
    orderBy: {
      createdAt: "asc",
    },
  });

  return members;
}



export async function updateProjectMemberRole(
  projectId: string,
  adminId: string,
  memberId: string,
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

  // Check whether target member exists in this project
  const member = await prisma.projectMember.findFirst({
    where: {
      id: memberId,
      projectId,
    },
  });

  if (!member) {
    throw new Error("MEMBER_NOT_FOUND");
  }

  // Update member role
  const updatedMember = await prisma.projectMember.update({
    where: {
      id: memberId,
    },
    data: {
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

  return updatedMember;
}


export async function removeProjectMember(
  projectId: string,
  adminId: string,
  memberId: string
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

  // Find target member
  const member = await prisma.projectMember.findFirst({
    where: {
      id: memberId,
      projectId,
    },
  });

  if (!member) {
    throw new Error("MEMBER_NOT_FOUND");
  }

  // Prevent admin from removing themselves
  if (member.userId === adminId) {
    throw new Error("CANNOT_REMOVE_SELF");
  }

  // Prevent removing another project ADMIN
  if (member.role === "ADMIN") {
    throw new Error("CANNOT_REMOVE_PROJECT_ADMIN");
  }

  // Remove member from project
  await prisma.projectMember.delete({
    where: {
      id: memberId,
    },
  });

  return true;
}