import { Component, ElementRef, inject, OnInit, signal, viewChild } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { ErrorStateMatcher } from '@angular/material/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { ErrorMessage, focusFirstInvalidControl } from '@shared';
import { LoginPayload } from '@auth/domain/auth.model';
import { AuthShell } from '@auth/presentation/components/auth-shell/auth-shell';
import { loginSchema } from '@auth/presentation/schemas/auth.schemas';
import { AuthStore } from '@auth/presentation/state/auth-store';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [
    FormField,
    FormRoot,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSlideToggleModule,
    ErrorMessage,
    AuthShell,
  ],
  templateUrl: './login.page.html',
  styleUrl: './login.page.scss',
})
export class LoginPage implements OnInit {
  protected readonly store = inject(AuthStore);
  private readonly route = inject(ActivatedRoute);
  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('loginFormEl');

  private readonly returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') ?? '/teams';

  readonly showPassword = signal(false);
  readonly rememberSession = signal(true);

  readonly loginModel = signal<LoginPayload>({
    email: '',
    password: '',
  });

  readonly loginForm = form(this.loginModel, loginSchema, {
    submission: {
      action: async (field) => {
        return this.store.login(field().value(), this.returnUrl, this.rememberSession());
      },
      onInvalid: () => focusFirstInvalidControl(this.formEl()),
    },
  });

  readonly emailErrorMatcher: ErrorStateMatcher = {
    isErrorState: () => this.loginForm.email().invalid() && this.loginForm.email().touched(),
  };

  readonly passwordErrorMatcher: ErrorStateMatcher = {
    isErrorState: () => this.loginForm.password().invalid() && this.loginForm.password().touched(),
  };

  ngOnInit(): void {
    this.store.clearFeedback();
  }

  togglePasswordVisibility(): void {
    this.showPassword.update((visible) => !visible);
  }
}
