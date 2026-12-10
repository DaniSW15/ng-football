import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  provideRouter,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { permissionGuard } from './permission-guard';
import { AuthSessionService } from '../services/auth-session';

describe('permissionGuard', () => {
  let session: AuthSessionService;
  let router: Router;
  const dummyRoute = {} as ActivatedRouteSnapshot;
  const dummyState = { url: '/agents' } as RouterStateSnapshot;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([])],
    });
    session = TestBed.inject(AuthSessionService);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should redirect unauthenticated users to /auth/login', () => {
    const guard = permissionGuard('agents:read');
    const result = TestBed.runInInjectionContext(() => guard(dummyRoute, dummyState));
    expect(result instanceof UrlTree).toBe(true);
    expect(router.serializeUrl(result as UrlTree)).toBe('/auth/login?returnUrl=%2Fagents');
  });

  it('should redirect authenticated users missing required permission to /teams', () => {
    session.setSession({
      tokens: {
        accessToken: 'abc',
        refreshToken: 'def',
        tokenType: 'bearer',
        expiresIn: 900,
      },
      user: {
        id: 'u1',
        email: 'v@test.com',
        fullName: 'Viewer',
        role: 'viewer',
        isActive: true,
        createdAt: '2026-11-25T01:00:00Z',
      },
    });

    const guard = permissionGuard('users:manage');
    const result = TestBed.runInInjectionContext(() => guard(dummyRoute, dummyState));
    expect(result instanceof UrlTree).toBe(true);
    expect(router.serializeUrl(result as UrlTree)).toBe('/teams');
  });

  it('should allow user possessing required permissions', () => {
    session.setSession({
      tokens: {
        accessToken: 'abc',
        refreshToken: 'def',
        tokenType: 'bearer',
        expiresIn: 900,
      },
      user: {
        id: 'u1',
        email: 'a@test.com',
        fullName: 'Analyst',
        role: 'analyst',
        isActive: true,
        createdAt: '2026-11-25T01:00:00Z',
      },
    });

    const guard = permissionGuard('agents:read', 'agents:execute');
    const result = TestBed.runInInjectionContext(() => guard(dummyRoute, dummyState));
    expect(result).toBe(true);
  });
});
