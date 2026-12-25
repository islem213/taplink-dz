import { cookies } from "next/headers";
import { isLang, LANG_COOKIE, type Lang } from "./i18n";

/** Language saved in the visitor cookie. Arabic by default. */
export async function getLang(): Promise<Lang> {
  try {
    const value = (await cookies()).get(LANG_COOKIE)?.value;
    return isLang(value) ? value : "ar";
  } catch {
    return "ar";
  }
}
