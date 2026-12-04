import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing, type AppLocale } from "./routing";

export async function loadMessagesForLocale(locale: AppLocale) {
  switch (locale) {
    case "en":
      return (await import("../../messages/en.json")).default;
    case "ar":
      return (await import("../../messages/ar.json")).default;
    case "fr":
    default:
      return (await import("../../messages/fr.json")).default;
  }
}

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale: AppLocale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  const frMessages = (await import("../../messages/fr.json")).default;
  const localeMessages =
    locale === "fr" ? frMessages : await loadMessagesForLocale(locale);

  return {
    locale,
    messages: localeMessages,
    timeZone: "Africa/Algiers",
  };
});
