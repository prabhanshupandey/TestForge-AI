import { z } from "zod";

export const createRequirementSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Requirement title must be at least 3 characters")
    .max(150, "Requirement title cannot exceed 150 characters"),

  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(5000, "Description cannot exceed 5000 characters"),

  priority: z
    .enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"])
    .default("MEDIUM"),

  status: z
    .enum(["DRAFT", "READY"])
    .default("DRAFT"),
});

export const updateRequirementSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Requirement title must be at least 3 characters")
    .max(150, "Requirement title cannot exceed 150 characters")
    .optional(),

  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(5000, "Description cannot exceed 5000 characters")
    .optional(),

  priority: z
    .enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"])
    .optional(),

  status: z
    .enum(["DRAFT", "READY"])
    .optional(),
});