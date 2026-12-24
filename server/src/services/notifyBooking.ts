import { env } from "../config/env.js";

export interface BookingNotificationPayload {
  id: string;
  code: string;
  customerName: string;
  customerPhone: string;
  branchId: number;
  branchName: string;
  serviceType: string;
  packageType: string;
  bookingDate: string;
  timeSlot: string;
  totalAmount: number;
}

/**
 * Optional fire-and-forget booking webhook (connects cleanly to Zapier/Make/
 * Zalo OA relay/Resend email function when BOOKING_WEBHOOK_URL is configured).
 */
export async function notifyBookingCreated(
  booking: BookingNotificationPayload,
): Promise<boolean> {
  const url = env.BOOKING_WEBHOOK_URL?.trim();
  if (!url) return false;

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event: "booking.created",
        timestamp: new Date().toISOString(),
        booking,
      }),
      signal: AbortSignal.timeout(4000),
    });
    return res.ok;
  } catch (err) {
    console.warn("[notifyBooking] webhook failed:", err);
    return false;
  }
}
