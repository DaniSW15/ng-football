import { computed, inject, Service } from '@angular/core';
import { getPermissionsForRole, Permission } from '../access-control/permissions';
import { AuthSessionService } from './auth-session';

/**
 * Servicio centralizado RBAC basado en Signals para comprobar roles y permisos.
 */
@Service()
export class AccessControlService {
  private readonly session = inject(AuthSessionService);

  readonly isAuthenticated = this.session.isAuthenticated;
  readonly role = this.session.userRole;
  readonly isAdmin = this.session.isAdmin;

  readonly permissions = computed<ReadonlySet<Permission>>(() =>
    getPermissionsForRole(this.role()),
  );

  hasPermission(permission: Permission): boolean {
    return this.permissions().has(permission);
  }

  hasAnyPermission(required: readonly Permission[]): boolean {
    const current = this.permissions();
    return required.some((perm) => current.has(perm));
  }

  hasAllPermissions(required: readonly Permission[]): boolean {
    const current = this.permissions();
    return required.every((perm) => current.has(perm));
  }
}
