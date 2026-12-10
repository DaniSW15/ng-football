import { TestBed } from '@angular/core/testing';
import { AuthSessionService } from './auth-session';
import { AccessControlService } from './access-control';

describe('AccessControlService', () => {
  let service: AccessControlService;
  let session: AuthSessionService;

  function setRole(role: 'viewer' | 'analyst' | 'editor' | 'operator' | 'admin') {
    session.setSession({
      tokens: {
        accessToken: 'token',
        refreshToken: 'refresh',
        tokenType: 'bearer',
        expiresIn: 900,
      },
      user: {
        id: 'u1',
        email: `${role}@test.com`,
        fullName: role,
        role,
        isActive: true,
        createdAt: '2026-11-25T01:00:00Z',
      },
    });
  }

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(AccessControlService);
    session = TestBed.inject(AuthSessionService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should grant no permissions when unauthenticated', () => {
    expect(service.isAuthenticated()).toBe(false);
    expect(service.hasPermission('teams:read')).toBe(false);
    expect(service.hasPermission('agents:execute')).toBe(false);
  });

  it('should enforce role permissions matching backend RBAC', () => {
    setRole('viewer');
    expect(service.hasPermission('agents:read')).toBe(true);
    expect(service.hasPermission('agents:execute')).toBe(false);
    expect(service.hasPermission('matches:write')).toBe(false);

    setRole('analyst');
    expect(service.hasPermission('agents:execute')).toBe(true);
    expect(service.hasPermission('matches:write')).toBe(false);

    setRole('editor');
    expect(service.hasPermission('matches:write')).toBe(true);
    expect(service.hasPermission('users:manage')).toBe(false);

    setRole('operator');
    expect(service.hasPermission('webhooks:write')).toBe(true);
    expect(service.hasPermission('agents:execute')).toBe(false);

    setRole('admin');
    expect(service.hasAllPermissions(['users:manage', 'matches:write', 'webhooks:write'])).toBe(
      true,
    );
  });
});
