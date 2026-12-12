import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { AuthSessionService } from '@core';
import { LoginUsecase } from '@auth/application/login-usecase';
import { RegisterUsecase } from '@auth/application/register-usecase';
import { LogoutUsecase } from '@auth/application/logout-usecase';
import { GetMeUsecase } from '@auth/application/get-me-usecase';
import { GetSessionsUsecase } from '@auth/application/get-sessions-usecase';
import { RevokeSessionUsecase } from '@auth/application/revoke-session-usecase';
import { UpdateUserRoleUsecase } from '@auth/application/update-user-role-usecase';
import { AuthStore } from './auth-store';

describe('AuthStore', () => {
  let store: AuthStore;
  let sessionService: AuthSessionService;
  let updateRoleSpy: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    localStorage.clear();
    updateRoleSpy = vi.fn().mockReturnValue(
      of({
        id: '44444444-4444-4444-4444-444444444444',
        email: 'user@club.com',
        fullName: 'User',
        role: 'analyst',
        isActive: true,
        createdAt: '2026-12-12T10:00:00Z',
      }),
    );

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        AuthStore,
        { provide: LoginUsecase, useValue: { execute: () => of() } },
        { provide: RegisterUsecase, useValue: { execute: () => of() } },
        { provide: LogoutUsecase, useValue: { execute: () => of(void 0) } },
        { provide: GetMeUsecase, useValue: { execute: () => of() } },
        { provide: GetSessionsUsecase, useValue: { execute: () => of([]) } },
        {
          provide: RevokeSessionUsecase,
          useValue: { execute: () => of(void 0) },
        },
        {
          provide: UpdateUserRoleUsecase,
          useValue: { execute: updateRoleSpy },
        },
      ],
    });
    store = TestBed.inject(AuthStore);
    sessionService = TestBed.inject(AuthSessionService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should be created and update user RBAC role cleanly', async () => {
    expect(store).toBeTruthy();
    expect(store.canManageUsers()).toBe(false);

    sessionService.setUser({
      id: 'admin-1',
      email: 'admin@club.com',
      fullName: 'Admin',
      role: 'admin',
      isActive: true,
      createdAt: '2026-12-12T10:00:00Z',
    });
    expect(store.canManageUsers()).toBe(true);

    const err = await store.updateUserRole(' 44444444-4444-4444-4444-444444444444 ', 'analyst');
    expect(err).toBeUndefined();
    expect(updateRoleSpy).toHaveBeenCalledWith('44444444-4444-4444-4444-444444444444', 'analyst');
    expect(store.updatedRoleUser()?.role).toBe('analyst');
    expect(store.successMessage()).toContain('analyst');
  });

  it('should expose server error when updateUserRole fails', async () => {
    updateRoleSpy.mockReturnValueOnce(throwError(() => new Error('Usuario no encontrado.')));

    const err = await store.updateUserRole('44444444-4444-4444-4444-444444444444', 'editor');
    expect(err).toEqual({
      kind: 'serverError',
      message: 'Usuario no encontrado.',
    });
    expect(store.error()).toBe('Usuario no encontrado.');
  });
});
