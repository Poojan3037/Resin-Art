import { SUPPORT_EMAIL } from "./support-email";

/** Recipient for "new booking / new order" alerts. */
export const getAdminNotifyEmail = (): string => SUPPORT_EMAIL;

export const getSiteUrl = (): string =>
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
