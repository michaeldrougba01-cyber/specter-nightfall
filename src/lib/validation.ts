import { z } from "zod";

// -----------------------------------------------------------------------
// Server-side validation schemas. Every API route re-validates input here
// regardless of what the client sent — client-side checks are UX only.
// -----------------------------------------------------------------------

const confidence = z.enum(["LOW", "MEDIUM", "HIGH"]);

export const leadSubmissionSchema = z.object({
  title: z.string().trim().min(4, "Title is too short").max(160),
  description: z.string().trim().min(20, "Add more detail (min 20 characters)").max(5000),
  sourceUrl: z
    .string()
    .trim()
    .url("Must be a valid URL")
    .max(2000)
    .optional()
    .or(z.literal("")),
  category: z.enum([
    "infrastructure",
    "financial",
    "identity",
    "communications",
    "malware",
    "other",
  ]),
  confidence,
  anonymous: z.boolean().default(true),
  contactInfo: z.string().trim().max(320).optional().or(z.literal("")),
});

export const hypothesisSubmissionSchema = z.object({
  title: z.string().trim().min(4).max(160),
  description: z.string().trim().min(20).max(5000),
  supportingEvidence: z.string().trim().min(10).max(4000),
  counterEvidence: z.string().trim().max(4000).optional().or(z.literal("")),
  confidence,
  submittedBy: z.string().trim().max(80).optional().or(z.literal("")),
});

export const hypothesisUpdateSchema = z.object({
  status: z.enum(["UNVERIFIED", "INVESTIGATING", "SUPPORTED", "DISPROVED"]).optional(),
  state: z.enum(["PUBLIC", "UNDER_REVIEW", "INTERNAL", "VERIFIED"]).optional(),
  title: z.string().trim().min(4).max(160).optional(),
  description: z.string().trim().min(20).max(5000).optional(),
  supportingEvidence: z.string().trim().min(10).max(4000).optional(),
  counterEvidence: z.string().trim().max(4000).optional(),
  confidence: confidence.optional(),
});

export const leadUpdateSchema = z.object({
  status: z.enum(["NEW", "UNDER_REVIEW", "INVESTIGATED", "REJECTED", "SPAM"]).optional(),
});

export const evidenceCardSchema = z.object({
  caseId: z.string().trim().min(3).max(40),
  finding: z.string().trim().min(10).max(2000),
  source: z.string().trim().min(2).max(500),
  evidence: z.string().trim().min(10).max(4000),
  confidence,
  state: z.enum(["PUBLIC", "UNDER_REVIEW", "INTERNAL", "VERIFIED"]).default("INTERNAL"),
});

export const timelineEventSchema = z.object({
  title: z.string().trim().min(4).max(160),
  description: z.string().trim().min(10).max(2000),
  eventDate: z.string().refine((v) => !isNaN(Date.parse(v)), "Invalid date"),
  category: z.enum(["discovery", "transaction", "report", "update"]),
  state: z.enum(["PUBLIC", "UNDER_REVIEW", "INTERNAL", "VERIFIED"]).default("INTERNAL"),
});

export const updateSchema = z.object({
  headline: z.string().trim().min(4).max(200),
  body: z.string().trim().min(10).max(5000),
  state: z.enum(["PUBLIC", "UNDER_REVIEW", "INTERNAL", "VERIFIED"]).default("INTERNAL"),
});

export const noteSchema = z.object({
  body: z.string().trim().min(1).max(4000),
  leadId: z.string().optional(),
  hypothesisId: z.string().optional(),
  evidenceId: z.string().optional(),
});
