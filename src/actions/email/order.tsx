"use server";

import { SUPPORT_EMAIL } from "@/lib/support-email";
import OrderConfirmationEmail from "@/components/email-templates/order/OrderConfirmationEmail";
import OrderStatusEmail from "@/components/email-templates/order/OrderStatusEmail";
import { SendOrderConfirmationArgs, SendOrderStatusArgs } from "@/types/order";

import { render } from "@react-email/render";
import { getResend } from "@/lib/resend";
import AdminOrderEmail from "@/components/email-templates/admin/AdminOrderEmail";
import { getAdminNotifyEmail, getSiteUrl } from "@/lib/admin-email";

export const sendOrderConfirmationEmail = async (
  args: SendOrderConfirmationArgs,
) => {
  const supportEmail = SUPPORT_EMAIL;
  const fromEmail = process.env.FROM_EMAIL ?? "noreply@example.com";

  const html = await render(
    <OrderConfirmationEmail
      name={args.toName}
      orderNumber={args.orderNumber}
      orderId={args.orderId}
      items={args.items.map((item) => ({
        ...item,
        unitPrice: String(item.unitPrice),
        lineTotal: String(item.lineTotal),
      }))}
      totalAmount={String(args.totalAmount)}
      address={args.address}
      receiptUrl={args.receiptUrl}
      supportEmail={supportEmail}
    />,
  );

  await getResend().emails.send({
    from: fromEmail,
    to: args.toEmail,
    subject: `Order Confirmed: ${args.orderNumber}`,
    html,
  });
};

export const sendOrderStatusEmail = async (args: SendOrderStatusArgs) => {
  const supportEmail = SUPPORT_EMAIL;
  const fromEmail = process.env.FROM_EMAIL ?? "noreply@example.com";

  const html = await render(
    <OrderStatusEmail
      name={args.toName}
      orderNumber={args.orderNumber}
      orderId={args.orderId}
      status={args.status}
      supportEmail={supportEmail}
    />,
  );

  await getResend().emails.send({
    from: fromEmail,
    to: args.toEmail,
    subject: `Order Update: ${args.orderNumber}`,
    html,
  });
};

const cad = new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" });

export const sendAdminOrderEmail = async (args: SendOrderConfirmationArgs) => {
  const to = getAdminNotifyEmail();
  if (!to) {
    console.warn("[email] No admin recipient configured; skipping order alert");
    return;
  }
  const fromEmail = process.env.FROM_EMAIL ?? "noreply@example.com";
  const a = args.address;

  const html = await render(
    <AdminOrderEmail
      orderNumber={args.orderNumber}
      customerName={args.toName}
      customerEmail={args.toEmail}
      address={[
        a.addressLine1,
        a.addressLine2,
        `${a.city}, ${a.state} ${a.postalCode}`,
        a.country,
      ]
        .filter(Boolean)
        .join(", ")}
      items={args.items.map((i) => ({
        title: i.productTitle,
        artist: i.artistName,
        quantity: i.quantity,
        lineTotal: cad.format(Number(i.lineTotal)),
      }))}
      subtotal={cad.format(Number(args.subtotal))}
      shipping={cad.format(Number(args.shippingCost))}
      tax={cad.format(Number(args.taxAmount))}
      total={cad.format(Number(args.totalAmount))}
      adminUrl={`${getSiteUrl()}/admin/orders`}
    />,
  );

  await getResend().emails.send({
    from: fromEmail,
    to,
    replyTo: args.toEmail,
    subject: `New order ${args.orderNumber} – ${cad.format(Number(args.totalAmount))}`,
    html,
  });
};
