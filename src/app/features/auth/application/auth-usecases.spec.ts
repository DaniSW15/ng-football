import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { AuthRepository } from '@auth/domain/auth-repository';
import { RegisterUsecase } from './register-usecase';
import { UpdateUserRoleUsecase } from './update-user-role-usecase';

describe('Auth Application Usecases', () => {
  const repoMock = {
    register: vi.fn().mockReturnValue(of({})),
    login: vi.fn().mockReturnValue(of({})),
    refresh: vi.fn().mockReturnValue(of({})),
    logout: vi.fn().mockReturnValue(of(void 0)),
    getMe: vi.fn().mockReturnValue(of({})),
    getSessions: vi.fn().mockReturnValue(of([])),
    revokeSession: vi.fn().mockReturnValue(of(void 0)),
    updateUserRole: vi.fn().mockReturnValue(of({})),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      providers: [
        { provide: AuthRepository, useValue: repoMock },
        RegisterUsecase,
        UpdateUserRoleUsecase,
      ],
    });
  });

  it('should delegate register (without role) and updateUserRole to AuthRepository', () => {
    TestBed.inject(RegisterUsecase)
      .execute({
        email: 'nuevo@club.com',
        password: 'password123',
        fullName: 'Nuevo Usuario',
      })
      .subscribe();
    TestBed.inject(UpdateUserRoleUsecase)
      .execute('44444444-4444-4444-4444-444444444444', 'analyst')
      .subscribe();

    expect(repoMock.register).toHaveBeenCalledWith({
      email: 'nuevo@club.com',
      password: 'password123',
      fullName: 'Nuevo Usuario',
    });
    expect(repoMock.updateUserRole).toHaveBeenCalledWith(
      '44444444-4444-4444-4444-444444444444',
      'analyst',
    );
  });
});
