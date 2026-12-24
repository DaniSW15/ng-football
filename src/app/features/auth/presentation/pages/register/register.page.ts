import { Component, ElementRef, inject, OnInit, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { ErrorStateMatcher } from '@angular/material/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { ErrorMessage, focusFirstInvalidControl } from '@shared';
import { RegisterPayload } from '@auth/domain/auth.model';
import { AuthShell } from '@auth/presentation/components/auth-shell/auth-shell';
import { registerSchema } from '@auth/presentation/schemas/auth.schemas';
import { AuthStore } from '@auth/presentation/state/auth-store';

@Component({
  selector: 'app-register-page',
  standalone: true,
  imports: [
    FormField,
    FormRoot,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    ErrorMessage,
    AuthShell,
  ],
  templateUrl: './register.page.html',
  styleUrl: './register.page.scss',
})
export class RegisterPage implements OnInit {
  protected readonly store = inject(AuthStore);
  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('registerFormEl');

  readonly showPassword = signal(false);

  readonly registerModel = signal<RegisterPayload>({
    email: '',
    password: '',
    fullName: '',
  });

  readonly registerForm = form(this.registerModel, registerSchema, {
    submission: {
      action: async (field) => {
        return this.store.register(field().value());
      },
      onInvalid: () => focusFirstInvalidControl(this.formEl()),
    },
  });

  readonly fullNameErrorMatcher: ErrorStateMatcher = {
    isErrorState: () =>
      this.registerForm.fullName().invalid() && this.registerForm.fullName().touched(),
  };

  readonly emailErrorMatcher: ErrorStateMatcher = {
    isErrorState: () => this.registerForm.email().invalid() && this.registerForm.email().touched(),
  };

  readonly passwordErrorMatcher: ErrorStateMatcher = {
    isErrorState: () =>
      this.registerForm.password().invalid() && this.registerForm.password().touched(),
  };

  ngOnInit(): void {
    this.store.clearFeedback();
  }

  togglePasswordVisibility(): void {
    this.showPassword.update((visible) => !visible);
  }
}
