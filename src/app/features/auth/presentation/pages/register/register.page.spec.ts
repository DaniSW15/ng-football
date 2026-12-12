import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { RegisterPage } from './register.page';
import { AuthStore } from '@auth/presentation/state/auth-store';

describe('RegisterPage', () => {
  let component: RegisterPage;
  let fixture: ComponentFixture<RegisterPage>;
  let registerSpy: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    registerSpy = vi.fn().mockResolvedValue(undefined);

    await TestBed.configureTestingModule({
      imports: [RegisterPage],
      providers: [
        provideRouter([]),
        {
          provide: AuthStore,
          useValue: {
            error: signal(null),
            clearFeedback: () => {},
            register: registerSpy,
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(RegisterPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create without role selector and submit register payload cleanly', async () => {
    expect(component).toBeTruthy();
    expect(fixture.nativeElement.querySelector('select')).toBeNull();
    expect('role' in component.registerModel()).toBe(false);
    expect(component.registerForm().invalid()).toBe(true);

    component.registerModel.set({
      fullName: 'Chief Scout',
      email: 'scout@club.com',
      password: 'password123',
    });
    fixture.detectChanges();

    const formEl = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    formEl.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    expect(registerSpy).toHaveBeenCalledWith({
      fullName: 'Chief Scout',
      email: 'scout@club.com',
      password: 'password123',
    });
  });
});
