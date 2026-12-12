export const AUTH_COOKIE_NAME = 'taskpilot_token';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Returns consistent HTTP-only cookie attributes for issuing and clearing auth cookies.
 */
export const getAuthCookieOptions = () => {
  const isProduction = process.env.NODE_ENV === 'production';

  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    path: '/',
    maxAge: SEVEN_DAYS_MS,
  };
};

/**
 * Parses a raw Cookie header string into a key-value map.
 */
export const parseCookies = (cookieHeader = '') => {
  if (!cookieHeader || typeof cookieHeader !== 'string') {
    return {};
  }

  return cookieHeader.split(';').reduce((acc, part) => {
    const separatorIndex = part.indexOf('=');
    if (separatorIndex === -1) {
      return acc;
    }

    const key = part.slice(0, separatorIndex).trim();
    const rawValue = part.slice(separatorIndex + 1).trim();
    if (!key) {
      return acc;
    }

    try {
      acc[key] = decodeURIComponent(rawValue);
    } catch {
      acc[key] = rawValue;
    }

    return acc;
  }, {});
};

/**
 * Express middleware that populates req.cookies from the Cookie header.
 */
export const cookieParserMiddleware = (req, res, next) => {
  req.cookies = parseCookies(req.headers.cookie);
  next();
};
