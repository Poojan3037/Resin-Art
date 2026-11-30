"use server";

import { SUPPORT_EMAIL } from "@/lib/support-email";
import ContactInquiryEmail from "@/components/email-templates/contact/ContactInquiryEmail";
import { ContactSchema } from "@/schema/contact";
import { ContactActionArgs } from "@/types/contact";
import { render } from "@react-email/render";
import { getResend } from "@/lib/resend";
import { checkRateLimitByIp, rateLimitMessage } from "@/lib/rate-limit";

export const sendContactInquiry = async (
  args: ContactActionArgs,
): Promise<{ success: boolean; message: string }> => {
  const parsed = ContactSchema.safeParse(args);
  if (!parsed.success) {
    return { success: false, message: "Invalid form data. Please try again." };
  }

  // Open mail relay otherwise: this sends on behalf of anyone who can reach it.
  const limit = await checkRateLimitByIp("contact");
  if (!limit.allowed) {
    return { success: false, message: rateLimitMessage(limit.retryAfterSeconds) };
  }

  const supportEmail = SUPPORT_EMAIL;
  const fromEmail = process.env.FROM_EMAIL ?? "noreply@example.com";

  const emailSubject = parsed.data.subject
    ? `Inquiry: ${parsed.data.subject}`
    : "New Contact Form Submission";

  try {
    const html = await render(
      <ContactInquiryEmail
        name={parsed.data.name}
        email={parsed.data.email}
        message={parsed.data.message}
        subject={parsed.data.subject}
      />,
    );

    await getResend().emails.send({
      from: fromEmail,
      to: supportEmail,
      replyTo: parsed.data.email,
      subject: emailSubject,
      html,
    });

    return { success: true, message: "Your message has been sent!" };
  } catch (error) {
    // Swallowing this silently made a missing RESEND_API_KEY indistinguishable
    // from a provider outage.
    console.error("[contact] send failed:", error);
    return {
      success: false,
      message: "Failed to send message. Please try again later.",
    };
  }
};
