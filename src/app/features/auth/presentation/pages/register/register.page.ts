import { Component, ElementRef, inject, OnInit, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { ErrorMessage, focusFirstInvalidControl, PageHeader } from '@shared';
import { RegisterPayload } from '@auth/domain/auth.model';
import { registerSchema } from '@auth/presentation/schemas/auth.schemas';
import { AuthStore } from '@auth/presentation/state/auth-store';

@Component({
  selector: 'app-register-page',
  standalone: true,
  imports: [FormField, FormRoot, RouterLink, PageHeader, ErrorMessage],
  templateUrl: './register.page.html',
  styleUrl: './register.page.scss',
})
export class RegisterPage implements OnInit {
  protected readonly store = inject(AuthStore);
  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('registerFormEl');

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

  ngOnInit(): void {
    this.store.clearFeedback();
  }
}
