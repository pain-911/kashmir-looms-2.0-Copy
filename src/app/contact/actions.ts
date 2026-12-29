"use server";

import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { enquirySubjects, type EnquiryState } from "@/lib/contact";

const enquirySchema = z.object({
  name: z.string().trim().min(2, "Enter your full name.").max(120),
  email: z.string().trim().email("Enter a valid email address.").max(254),
  phone: z.string().trim().max(30).refine((value) => {
    if (!value) return true;
    const digits = value.replace(/\D/g, "");
    return /^[+\d\s().-]+$/.test(value) && digits.length >= 7 && digits.length <= 15;
  }, "Enter a valid phone number or leave it blank."),
  subject: z.enum(enquirySubjects, { message: "Choose a subject." }),
  message: z.string().trim().min(10, "Please add a little more detail.").max(5000),
});

function safeInsertMessage(message: string | undefined) {
  // Only log messages whose text is known to contain no submitted values.
  if (message === "Could not find the table 'public.contact_enquiries' in the schema cache") {
    return message;
  }
  if (message === 'relation "public.contact_enquiries" does not exist' ||
      message === 'relation "contact_enquiries" does not exist') {
    return message;
  }
  return "Message omitted because it may contain submitted data.";
}

export async function submitEnquiry(_previous: EnquiryState, formData: FormData): Promise<EnquiryState> {
  const parsed = enquirySchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone") ?? "",
    subject: formData.get("subject"),
    message: formData.get("message"),
  });
  if (!parsed.success) {
    const fields = parsed.error.flatten().fieldErrors;
    return {
      status: "error",
      message: "Please check the highlighted fields.",
      errors: Object.fromEntries(Object.entries(fields).map(([key, values]) => [key, values?.[0]])),
    };
  }
  const unavailable: EnquiryState = {
    status: "error",
    message: "Your enquiry could not be sent. Please try again or email painyt911@gmail.com directly.",
  };
  try {
    const supabase = createAdminClient();
    if (!supabase) {
      console.error("Contact enquiry storage is not configured.");
      return unavailable;
    }
    const { error, status } = await supabase.from("contact_enquiries").insert({
      full_name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      phone: parsed.data.phone || null,
      subject: parsed.data.subject,
      message: parsed.data.message,
    });
    if (error) {
      // Supabase normally returns an error here instead of throwing it.
      const code = typeof error.code === "string" && /^[A-Z0-9_]{1,24}$/.test(error.code)
        ? error.code
        : "UNKNOWN";
      console.error("Contact enquiry insert failed. " + JSON.stringify({
        code,
        status,
        message: safeInsertMessage(error.message),
      }));
      if (code === "PGRST205" || code === "42P01") {
        return {
          status: "error",
          message: "The contact form is temporarily unavailable. Please email painyt911@gmail.com directly.",
        };
      }
      return unavailable;
    }
    return { status: "success", message: "Your enquiry has been received. Thank you for contacting Kashmir Looms." };
  } catch (error) {
    const kind = error instanceof Error && ["TypeError", "Error", "AbortError", "TimeoutError"].includes(error.name)
      ? error.name
      : "UnknownError";
    const message = error instanceof Error && ["fetch failed", "Invalid URL"].includes(error.message)
      ? error.message
      : "Exception details omitted because they may contain sensitive data.";
    console.error("Contact enquiry request failed. " + JSON.stringify({ kind, message }));
    return unavailable;
  }
}
