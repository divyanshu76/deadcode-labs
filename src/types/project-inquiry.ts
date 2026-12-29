/**
 * DEADCODE LABS — Project Inquiry Types
 * Future-ready for Supabase + Resend integration.
 * Add email/DB logic only in the API route — never here or in client components.
 */

import { BUDGET_OPTIONS } from "@/data/business";

/** The form's fixed choices. The confirmation email repeats only these, never free text. */
export const PROJECT_TYPES = ["Website", "E-commerce", "Web App", "SaaS", "AI Product", "Automation", "Other"] as const;
export const CONTACT_METHODS = ["Email", "WhatsApp", "Phone Call"] as const;

export { BUDGET_OPTIONS };

export type ProjectType = (typeof PROJECT_TYPES)[number];
export type BudgetRange = (typeof BUDGET_OPTIONS)[number];
export type PreferredContact = (typeof CONTACT_METHODS)[number] | "";

/**
 * The canonical project inquiry payload.
 * This exact shape is sent to POST /api/project-inquiry.
 */
export interface ProjectInquiry {
  projectType: ProjectType | "";
  projectTitle: string;
  projectDescription: string;
  websiteUrl: string;
  budget: BudgetRange | "";
  name: string;
  business: string;
  email: string;
  phone: string;
  preferredContact: PreferredContact;
  submittedAt: string; // ISO 8601
}

/**
 * The empty/initial state of the form.
 */
export const EMPTY_INQUIRY: ProjectInquiry = {
  projectType: "",
  projectTitle: "",
  projectDescription: "",
  websiteUrl: "",
  budget: "",
  name: "",
  business: "",
  email: "",
  phone: "",
  preferredContact: "",
  submittedAt: "",
};

/**
 * API response shape from POST /api/project-inquiry
 */
export interface ProjectInquiryResponse {
  success: boolean;
  message: string;
  /** Whether the confirmation email was accepted for delivery. */
  confirmationSent?: boolean;
}
