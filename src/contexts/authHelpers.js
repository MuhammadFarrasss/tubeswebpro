export const STORAGE_SESSION_KEY = 'sagara_session';
export const isSessionActive = (session) => Boolean(session && session.username && session.role);
export const formatUserRole = (role) => (role ? role.charAt(0).toUpperCase() + role.slice(1).toLowerCase() : '');
