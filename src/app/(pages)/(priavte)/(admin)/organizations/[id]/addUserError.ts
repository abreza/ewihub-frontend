import type { SerializedError } from "@reduxjs/toolkit";
import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";

export function getAddUserErrorMessage(error: FetchBaseQueryError | SerializedError): string {
  const fallback = "Could not add the user. Please try again.";
  if (!("status" in error)) return fallback;

  const { status, data } = error;
  if (status === 401) return "Your session has expired. Please sign in again.";
  if (status === 403) return "You do not have permission to add users.";
  if (status === "FETCH_ERROR" || status === "TIMEOUT_ERROR") {
    return "Could not reach the server. Check your connection and try again.";
  }

  if ((status === 400 || status === 409) && data && typeof data === "object" && "message" in data) {
    const messages = Array.isArray(data.message) ? data.message : [data.message];
    return messages.filter((message) => typeof message === "string" && message.trim()).join("\n") || fallback;
  }
  return fallback;
}
