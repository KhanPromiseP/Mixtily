/**
 * Unified type exports
 * Import shared types from this single entry point.
 */

// Export Prisma enums and models for client use
export type Role = "user" | "admin";
export type ExperienceLevel = "student" | "entry" | "mid" | "senior";
export type OpportunityCategory = "job" | "internship" | "scholarship" | "grant";
export type SavedStatus = "saved" | "applied" | "rejected" | "accepted";
export type MessageRole = "user" | "assistant";
export type MessageType = "general" | "cover_letter" | "cv_tailoring" | "qa" | "explanation" | "eligibility";
export type SubscriptionPlan = "free" | "premium";
export type SubscriptionStatus = "active" | "canceled" | "past_due" | "unpaid";

// Re-export errors
export * from "./_core/errors";