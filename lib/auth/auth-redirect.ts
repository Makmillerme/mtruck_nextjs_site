/** Build sign-in / sign-up href, preserving post-auth redirect. */
export function authHref(
  path: "/sign-in" | "/sign-up",
  redirectUrl?: string
): string {
  if (!redirectUrl || redirectUrl === "/products") {
    return path;
  }
  return `${path}?redirect_url=${encodeURIComponent(redirectUrl)}`;
}
