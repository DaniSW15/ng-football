import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { AccessControlService } from '@core';
import { ReadonlyNotice } from './readonly-notice';

describe('ReadonlyNotice', () => {
  let fixture: ComponentFixture<ReadonlyNotice>;

  it('should show login link when unauthenticated', async () => {
    await TestBed.configureTestingModule({
      imports: [ReadonlyNotice],
      providers: [
        provideRouter([]),
        {
          provide: AccessControlService,
          useValue: {
            isAuthenticated: signal(false),
            role: signal(null),
            hasPermission: () => false,
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ReadonlyNotice);
    fixture.componentRef.setInput('permission', 'teams:write');
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('teams:write');
    expect(fixture.nativeElement.querySelector('.login-link')).toBeTruthy();
  });

  it('should display current role without login link when authenticated', async () => {
    await TestBed.configureTestingModule({
      imports: [ReadonlyNotice],
      providers: [
        provideRouter([]),
        {
          provide: AccessControlService,
          useValue: {
            isAuthenticated: signal(true),
            role: signal('viewer'),
            hasPermission: () => false,
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ReadonlyNotice);
    fixture.componentRef.setInput('permission', 'agents:execute');
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('agents:execute');
    expect(text).toContain('viewer');
    expect(fixture.nativeElement.querySelector('.login-link')).toBeNull();
  });
});
