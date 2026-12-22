const KOFI_PLACEHOLDER_URL = "https://ko-fi.com/your-page";

// Replace this placeholder with the real Ko-fi page URL when it is available.
export const KOFI_PAGE_URL = KOFI_PLACEHOLDER_URL;

export function isKofiPageConfigured(): boolean {
  return (
    KOFI_PAGE_URL.trim().length > 0 && KOFI_PAGE_URL !== KOFI_PLACEHOLDER_URL
  );
}
