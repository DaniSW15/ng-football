import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { LoginPage } from './login.page';
import { AuthStore } from '@auth/presentation/state/auth-store';

describe('LoginPage', () => {
  let component: LoginPage;
  let fixture: ComponentFixture<LoginPage>;
  let loginSpy: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    loginSpy = vi.fn().mockResolvedValue(undefined);

    await TestBed.configureTestingModule({
      imports: [LoginPage],
      providers: [
        provideRouter([]),
        {
          provide: AuthStore,
          useValue: {
            error: signal(null),
            successMessage: signal(null),
            clearFeedback: () => {},
            login: loginSpy,
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LoginPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create with rememberSession enabled and toggle password visibility cleanly', () => {
    expect(component).toBeTruthy();
    expect(component.loginForm().invalid()).toBe(true);
    expect(component.rememberSession()).toBe(true);

    const pwInput = fixture.nativeElement.querySelector('#login-password') as HTMLInputElement;
    const eyeBtn = fixture.nativeElement.querySelector('.eye-toggle') as HTMLButtonElement;
    expect(pwInput.type).toBe('password');

    eyeBtn.click();
    fixture.detectChanges();
    expect(pwInput.type).toBe('text');
  });

  it('should submit credentials with rememberSession flag', async () => {
    component.loginModel.set({
      email: 'daniel.admin@football.com',
      password: 'password123',
    });
    component.rememberSession.set(false);
    fixture.detectChanges();

    const formEl = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    formEl.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    expect(loginSpy).toHaveBeenCalledWith(
      { email: 'daniel.admin@football.com', password: 'password123' },
      '/teams',
      false,
    );
  });
});
