import type { UserRole } from '@auth/domain/auth.model';

/**
 * Permisos granulares sincronizados 1:1 con el RBAC del backend FastAPI.
 */
export type Permission =
  | 'teams:read'
  | 'teams:write'
  | 'competitions:read'
  | 'competitions:write'
  | 'seasons:read'
  | 'seasons:write'
  | 'matches:read'
  | 'matches:write'
  | 'players:read'
  | 'players:write'
  | 'match_events:read'
  | 'match_events:write'
  | 'statistics:read'
  | 'analytics:read'
  | 'agents:read'
  | 'agents:execute'
  | 'ingestion:run'
  | 'users:manage'
  | 'audit:read'
  | 'webhooks:read'
  | 'webhooks:write'
  | 'reports:read';

const VIEWER_PERMISSIONS: readonly Permission[] = [
  'teams:read',
  'competitions:read',
  'seasons:read',
  'matches:read',
  'players:read',
  'match_events:read',
  'statistics:read',
  'agents:read',
  'reports:read',
];

const ANALYST_PERMISSIONS: readonly Permission[] = [
  ...VIEWER_PERMISSIONS,
  'analytics:read',
  'agents:execute',
];

const EDITOR_PERMISSIONS: readonly Permission[] = [
  ...ANALYST_PERMISSIONS,
  'teams:write',
  'competitions:write',
  'seasons:write',
  'matches:write',
  'players:write',
  'match_events:write',
];

const OPERATOR_PERMISSIONS: readonly Permission[] = [
  ...VIEWER_PERMISSIONS,
  'ingestion:run',
  'audit:read',
  'webhooks:read',
  'webhooks:write',
];

const ADMIN_PERMISSIONS: readonly Permission[] = Array.from(
  new Set<Permission>([...EDITOR_PERMISSIONS, ...OPERATOR_PERMISSIONS, 'users:manage']),
);

export const ROLE_PERMISSIONS: Record<UserRole, readonly Permission[]> = {
  viewer: VIEWER_PERMISSIONS,
  analyst: ANALYST_PERMISSIONS,
  editor: EDITOR_PERMISSIONS,
  operator: OPERATOR_PERMISSIONS,
  admin: ADMIN_PERMISSIONS,
};

export function getPermissionsForRole(role: UserRole | null): ReadonlySet<Permission> {
  if (!role) {
    return new Set<Permission>();
  }
  return new Set<Permission>(ROLE_PERMISSIONS[role] ?? []);
}
