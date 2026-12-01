import { SUPPORT_EMAIL } from "@/lib/support-email";
import WorkshopConfirmationEmail from "@/components/email-templates/workshop/WorkshopConfirmationEmail";
import { SendConfirmationArgs } from "@/types/workshop";
import { render } from "@react-email/render";
import { getResend } from "@/lib/resend";
import AdminWorkshopBookingEmail from "@/components/email-templates/admin/AdminWorkshopBookingEmail";
import { getAdminNotifyEmail, getSiteUrl } from "@/lib/admin-email";
import { formatWorkshopDate } from "@/lib/workshop-time-formatter";

export const sendWorkshopConfirmationEmail = async (
  args: SendConfirmationArgs,
) => {
  const supportEmail = SUPPORT_EMAIL;
  const fromEmail = process.env.FROM_EMAIL ?? "noreply@example.com";

  const html = await render(
    <WorkshopConfirmationEmail
      name={args.toName}
      seats={args.seats}
      subtotal={args.subtotal}
      taxAmount={args.taxAmount}
      taxLines={args.taxLines}
      totalPrice={args.totalPrice}
      workshop={args.workshop}
      receiptUrl={args.receiptUrl}
      supportEmail={supportEmail}
    />,
  );

  await getResend().emails.send({
    from: fromEmail,
    to: args.toEmail,
    subject: `Booking Confirmed: ${args.workshop.title}`,
    html,
  });
};

const cad = new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" });

export const sendAdminWorkshopBookingEmail = async (
  args: SendConfirmationArgs & {
    phone: string;
    registrationId: string;
    workshopId: string;
  },
) => {
  const to = getAdminNotifyEmail();
  if (!to) {
    console.warn("[email] No admin recipient configured; skipping booking alert");
    return;
  }
  const fromEmail = process.env.FROM_EMAIL ?? "noreply@example.com";
  const w = args.workshop;

  const html = await render(
    <AdminWorkshopBookingEmail
      registrationId={args.registrationId}
      workshopTitle={w.title}
      workshopDate={formatWorkshopDate(w.date)}
      workshopTime={`${w.startTime} ${w.startPeriod} – ${w.endTime} ${w.endPeriod}`}
      location={w.location}
      customerName={args.toName}
      customerEmail={args.toEmail}
      customerPhone={args.phone}
      seats={args.seats}
      subtotal={cad.format(args.subtotal)}
      tax={cad.format(args.taxAmount)}
      total={cad.format(args.totalPrice)}
      adminUrl={`${getSiteUrl()}/admin/workshops/${args.workshopId}`}
    />,
  );

  await getResend().emails.send({
    from: fromEmail,
    to,
    replyTo: args.toEmail,
    subject: `New booking: ${w.title} (${args.seats} seat${args.seats === 1 ? "" : "s"})`,
    html,
  });
};
