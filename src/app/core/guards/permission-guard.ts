import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Permission } from '../access-control/permissions';
import { AccessControlService } from '../services/access-control';
import { AuthSessionService } from '../services/auth-session';

/**
 * Guard funcional RBAC para proteger rutas por uno o más permisos requeridos.
 */
export function permissionGuard(...required: Permission[]): CanActivateFn {
  return (_route, state) => {
    const session = inject(AuthSessionService);
    const accessControl = inject(AccessControlService);
    const router = inject(Router);

    if (!session.isAuthenticated()) {
      return router.createUrlTree(['/auth/login'], {
        queryParams: { returnUrl: state.url },
      });
    }

    if (accessControl.hasAllPermissions(required)) {
      return true;
    }

    return router.createUrlTree(['/teams']);
  };
}
