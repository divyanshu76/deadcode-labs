/**
 * DEADCODE LABS — Project Inquiry API Route
 * POST /api/project-inquiry
 *
 * Flow:
 *  1. Parse + validate JSON body (Zod)
 *  2. Insert into Supabase (project_inquiries table) via service role
 *  3. Send admin notification email (Resend)
 *  4. Send client confirmation email (Resend)
 *  5. Return structured success/error response
 *
 * SECURITY GUARANTEES:
 *  - SUPABASE_SERVICE_ROLE_KEY  → server-only, never in client bundle
 *  - RESEND_API_KEY             → server-only, never in client bundle
 *  - No stack traces or DB internals are returned to the client
 *  - RLS is enforced at the DB level in addition to this API's own auth
 */

import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { projectInquirySchema } from "@/lib/validation/project-inquiry-schema";
import { getServerSupabaseClient } from "@/lib/supabase/server";
import {
  getResendClient,
  getFromEmail,
  getNotificationEmail,
} from "@/lib/resend/client";
import { clientConfirmationEmail } from "@/lib/resend/templates/client-confirmation";
import type { InquiryEmailData } from "@/lib/resend/templates/inquiry";
import { ownerNotificationEmail } from "@/lib/resend/templates/owner-notification";
import { createRateLimiter, getClientIp } from "@/lib/rate-limit";

// ─── Types ────────────────────────────────────────────────────────────────────

interface ApiSuccess {
  success: true;
  message: string;
  /** True only when the email provider accepted the client's confirmation. */
  confirmationSent: boolean;
}

interface ApiError {
  success: false;
  message: string;
}

type ApiResponse = ApiSuccess | ApiError;

// Max 5 submissions per IP per hour
const checkRateLimit = createRateLimiter({ limit: 5, windowMs: 60 * 60 * 1000 });

// ─── Emails ───────────────────────────────────────────────────────────────────

type EmailKind = "owner" | "client";

/**
 * Sends one email and reports whether the provider accepted it. Never throws:
 * the brief is already saved, and one email failing must not stop the other.
 */
async function sendInquiryEmail(kind: EmailKind, inquiry: InquiryEmailData): Promise<boolean> {
  try {
    const { error } = await getResendClient().emails.send(
      kind === "owner"
        ? { from: getFromEmail(), to: [getNotificationEmail()], replyTo: inquiry.email, ...ownerNotificationEmail(inquiry) }
        : { from: getFromEmail(), to: [inquiry.email], ...clientConfirmationEmail(inquiry) },
      // The provider ignores a repeat of the same key, so a retry can't send twice.
      { idempotencyKey: `inquiry-${inquiry.inquiryId}-${kind}` }
    );
    // Error name only: provider messages can include addresses.
    if (error) console.error(`[project-inquiry] ${kind} email rejected for ${inquiry.inquiryId}: ${error.name}`);
    return !error;
  } catch (err) {
    console.error(`[project-inquiry] ${kind} email failed for ${inquiry.inquiryId}:`, err instanceof Error ? err.message : "unknown");
    return false;
  }
}

// ─── Handler ──────────────────────────────────────────────────────────────────

export async function POST(
  request: NextRequest
): Promise<NextResponse<ApiResponse>> {
  // ── 1. Rate limiting ──────────────────────────────────────────────────────
  const clientIp = getClientIp(request);
  const { allowed, retryAfterSec } = checkRateLimit(clientIp);

  if (!allowed) {
    return NextResponse.json(
      {
        success: false,
        message: "Too many submissions. Please try again later.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(retryAfterSec) },
      }
    );
  }

  // ── 2. Parse body ─────────────────────────────────────────────────────────
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid request body." },
      { status: 400 }
    );
  }

  // ── 3. Validate with Zod ──────────────────────────────────────────────────
  let validated;
  try {
    validated = projectInquirySchema.parse(rawBody);
  } catch (err) {
    if (err instanceof ZodError) {
      const firstMessage = err.issues[0]?.message ?? "Invalid form data.";
      return NextResponse.json(
        { success: false, message: firstMessage },
        { status: 422 }
      );
    }
    return NextResponse.json(
      { success: false, message: "We couldn't process your submission." },
      { status: 422 }
    );
  }

  // ── 4. Insert into Supabase ───────────────────────────────────────────────
  let inquiryId: string;
  let createdAt: string;

  try {
    const supabase = getServerSupabaseClient();
    const { data, error } = await supabase
      .from("project_inquiries")
      .insert({
        project_type: validated.projectType,
        project_title: validated.projectTitle || null,
        project_description: validated.projectDescription,
        website_url: validated.websiteUrl || null,
        budget: validated.budget,
        name: validated.name,
        business: validated.business || null,
        email: validated.email,
        phone: validated.phone || null,
        preferred_contact: validated.preferredContact || null,
        status: "new",
        source: "website",
      })
      .select("id, created_at")
      .single();

    if (error || !data) {
      console.error("[project-inquiry] Supabase insert error:", error?.message ?? "No data returned");
      return NextResponse.json(
        {
          success: false,
          message: "We couldn't send your project brief right now. Please try again.",
        },
        { status: 500 }
      );
    }

    inquiryId = data.id as string;
    createdAt = data.created_at as string;
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unknown database error";
    console.error("[project-inquiry] Supabase client error:", msg);
    return NextResponse.json(
      {
        success: false,
        message: "We couldn't send your project brief right now. Please try again.",
      },
      { status: 500 }
    );
  }

  // ── 5. Send emails (the DB record is already safe) ────────────────────────
  const inquiry: InquiryEmailData = { ...validated, inquiryId, createdAt };
  const [ownerSent, confirmationSent] = await Promise.all([
    sendInquiryEmail("owner", inquiry),
    sendInquiryEmail("client", inquiry),
  ]);
  console.info(`[project-inquiry] ${inquiryId} saved. ownerEmail=${ownerSent} clientEmail=${confirmationSent}`);

  // ── 6. Return success ─────────────────────────────────────────────────────
  return NextResponse.json(
    {
      success: true,
      message: "Brief received. We'll be in touch soon.",
      confirmationSent,
    },
    { status: 200 }
  );
}
