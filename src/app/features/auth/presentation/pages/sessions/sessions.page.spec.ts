import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { User } from '@auth/domain/auth.model';
import { SessionsPage } from './sessions.page';
import { AuthStore } from '@auth/presentation/state/auth-store';

describe('SessionsPage', () => {
  let fixture: ComponentFixture<SessionsPage>;
  const canManageUsersSig = signal(false);

  beforeEach(async () => {
    canManageUsersSig.set(false);
    await TestBed.configureTestingModule({
      imports: [SessionsPage],
      providers: [
        {
          provide: AuthStore,
          useValue: {
            user: signal<User | null>(null),
            sessions: signal([]),
            activeSessionsCount: signal(0),
            isLoading: signal(false),
            error: signal(null),
            successMessage: signal(null),
            updatedRoleUser: signal<User | null>(null),
            canManageUsers: canManageUsersSig,
            loadMe: () => {},
            loadSessions: () => {},
            revokeSession: () => {},
            updateUserRole: async () => undefined,
            logout: () => {},
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SessionsPage);
    fixture.detectChanges();
  });

  it('should hide admin role panel without users:manage and show it for admins', () => {
    expect(fixture.nativeElement.querySelector('app-user-role-admin-form')).toBeNull();

    canManageUsersSig.set(true);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('app-user-role-admin-form')).toBeTruthy();
  });
});
