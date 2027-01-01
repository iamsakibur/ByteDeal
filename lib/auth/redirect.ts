/** Only allow same-site relative paths (prevents open redirects). */
export function safeRedirectPath(value: unknown) {
  if (typeof value !== "string" || !value.startsWith("/")) return "/";
  const url = new URL(value, "http://local");
  return url.origin === "http://local" && !url.pathname.startsWith("//")
    ? `${url.pathname}${url.search}`
    : "/";
}
