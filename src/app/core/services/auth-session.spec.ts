import { TestBed } from '@angular/core/testing';
import { AuthSessionService } from './auth-session';

describe('AuthSessionService', () => {
  let service: AuthSessionService;

  const sampleResult = {
    tokens: {
      accessToken: 'acc-1',
      refreshToken: 'ref-1',
      tokenType: 'bearer',
      expiresIn: 900,
    },
    user: {
      id: 'u-1',
      email: 'admin@football.com',
      fullName: 'Daniel Admin',
      role: 'admin' as const,
      isActive: true,
      createdAt: '2026-12-24T00:00:00Z',
    },
  };

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(AuthSessionService);
  });

  afterEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('should persist session in localStorage when remember=true and sessionStorage when remember=false', () => {
    service.setSession(sampleResult, true);
    expect(localStorage.getItem('ng_football_access_token')).toBe('acc-1');
    expect(sessionStorage.getItem('ng_football_access_token')).toBeNull();

    service.setSession(sampleResult, false);
    expect(sessionStorage.getItem('ng_football_access_token')).toBe('acc-1');
    expect(localStorage.getItem('ng_football_access_token')).toBeNull();

    service.clearSession();
    expect(service.isAuthenticated()).toBe(false);
    expect(sessionStorage.getItem('ng_football_access_token')).toBeNull();
  });
});
