/**
 * Browser Data Utilities
 * Capture browser-specific data during registration
 */

/**
 * Get user's timezone from browser
 */
export function getBrowserTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch (error) {
    console.error('Failed to get browser timezone:', error);
    return 'UTC';
  }
}

/**
 * Get user's locale from browser
 */
export function getBrowserLocale(): string {
  try {
    return navigator.language || 'en-US';
  } catch (error) {
    console.error('Failed to get browser locale:', error);
    return 'en-US';
  }
}

/**
 * Store browser data in cookies for server-side access
 */
export function storeBrowserDataInCookies(): void {
  const timezone = getBrowserTimezone();
  const locale = getBrowserLocale();

  // Store in cookies with 1 hour expiration
  const expires = new Date(Date.now() + 60 * 60 * 1000).toUTCString();
  document.cookie = `browser_timezone=${timezone}; expires=${expires}; path=/; SameSite=Lax`;
  document.cookie = `browser_locale=${locale}; expires=${expires}; path=/; SameSite=Lax`;
}

/**
 * Get browser data from cookies (server-side)
 */
export function getBrowserDataFromCookies(cookieString: string): {
  timezone?: string;
  locale?: string;
} {
  const cookies: Record<string, string> = {};

  if (cookieString) {
    cookieString.split(';').forEach((cookie) => {
      const [key, value] = cookie.trim().split('=');
      cookies[key] = value;
    });
  }

  return {
    timezone: cookies['browser_timezone'],
    locale: cookies['browser_locale'],
  };
}
