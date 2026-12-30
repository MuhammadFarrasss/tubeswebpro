export const checkRoleAccess = (userRole, allowedRole) => Boolean(userRole && (!allowedRole || userRole === allowedRole));
export const UNAUTHORIZED_FALLBACK_PATH = '/';
