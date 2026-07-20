import type { NotificationPayload, Notifier } from "./types";

// Console notifier for local/dev. Swap for a real provider later without
// changing call sites (implement the same `Notifier` interface).
export const consoleNotifier: Notifier = {
  async send(payload: NotificationPayload) {
    // eslint-disable-next-line no-console
    console.info(`[notify:${payload.template}] -> ${payload.to}`, payload.data);
  },
};

export async function sendNotification(payload: NotificationPayload) {
  return consoleNotifier.send(payload);
}
