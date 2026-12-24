import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { AccessControlService, Permission } from '@core';
import { App } from './app';
import { AuthStore } from '@auth/presentation/state/auth-store';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter([]),
        {
          provide: AuthStore,
          useValue: {
            isAuthenticated: signal(false),
            user: signal(null),
            logout: () => {},
          },
        },
        {
          provide: AccessControlService,
          useValue: {
            permissions: signal(new Set<Permission>()),
          },
        },
      ],
    }).compileComponents();
  });

  it('should create the app with workspace sidebar shell', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    fixture.detectChanges();
    expect(app).toBeTruthy();
    expect(fixture.nativeElement.querySelector('app-site-header')).toBeTruthy();
  });
});
