import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form } from '@angular/forms/signals';
import { LoginPayload, RegisterPayload, UpdateUserRoleFormModel } from '@auth/domain/auth.model';
import { loginSchema, registerSchema, updateUserRoleSchema } from './auth.schemas';

describe('auth.schemas', () => {
  it('should validate registerSchema with fullName, email, and password (no role)', () => {
    const model = signal<RegisterPayload>({
      fullName: 'Nuevo Usuario',
      email: 'user@club.com',
      password: 'password123',
    });

    const f = TestBed.runInInjectionContext(() => form(model, registerSchema));
    expect(f().valid()).toBe(true);

    model.set({ fullName: '', email: 'bad-email', password: '123' });
    expect(f.fullName().valid()).toBe(false);
    expect(f.email().valid()).toBe(false);
    expect(f.password().valid()).toBe(false);
  });

  it('should validate updateUserRoleSchema userId UUID and role', () => {
    const model = signal<UpdateUserRoleFormModel>({
      userId: 'not-a-uuid',
      role: 'analyst',
    });

    const f = TestBed.runInInjectionContext(() => form(model, updateUserRoleSchema));
    expect(f.userId().valid()).toBe(false);

    model.set({
      userId: '44444444-4444-4444-4444-444444444444',
      role: 'operator',
    });
    expect(f().valid()).toBe(true);
  });

  it('should validate loginSchema', () => {
    const model = signal<LoginPayload>({
      email: 'admin@club.com',
      password: 'secret',
    });

    const f = TestBed.runInInjectionContext(() => form(model, loginSchema));
    expect(f().valid()).toBe(true);
  });
});
