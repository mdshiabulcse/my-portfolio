import { getProfile, safe } from "./api";
import { SITE_NAME } from "./site";

/** The name shown in titles and structured data: the admin-managed profile name, else the built-in constant. */
export async function getSiteName(locale: string): Promise<string> {
  const profile = await safe(getProfile(locale), null);
  return profile?.name?.trim() || SITE_NAME;
}
