// Shared password rules for sign-up and password reset.
// Hashing, storage and verification are owned by the platform auth service;
// this only stops an obviously weak choice before it is submitted.
export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_BYTES = 72;

export function passwordProblem(password, email = "") {
  const value = String(password || "");
  if (value.length < MIN_PASSWORD_LENGTH) {
    return `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  if (new TextEncoder().encode(value).length > MAX_PASSWORD_BYTES) {
    return `Use ${MAX_PASSWORD_BYTES} bytes or fewer.`;
  }
  const lower = value.toLowerCase();
  const mail = String(email || "").trim().toLowerCase();
  const localPart = mail.split("@")[0];
  if (mail && (lower === mail || lower === localPart)) {
    return "Your password can't be your email address.";
  }
  return "";
}