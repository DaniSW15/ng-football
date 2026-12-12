import { Component, ElementRef, input, signal, viewChild } from '@angular/core';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { focusFirstInvalidControl } from '@shared';
import { UpdateUserRoleFormModel, User, USER_ROLES, UserRole } from '@auth/domain/auth.model';
import { updateUserRoleSchema } from '@auth/presentation/schemas/auth.schemas';

@Component({
  selector: 'app-user-role-admin-form',
  standalone: true,
  imports: [FormField, FormRoot],
  templateUrl: './user-role-admin-form.html',
  styleUrl: './user-role-admin-form.scss',
})
export class UserRoleAdminForm {
  readonly currentUserId = input<string | null>(null);
  readonly updatedUser = input<User | null>(null);
  readonly submitRoleUpdate =
    input.required<
      (userId: string, role: UserRole) => Promise<{ kind: string; message: string } | void>
    >();

  protected readonly roles = USER_ROLES;
  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('roleFormEl');

  readonly roleModel = signal<UpdateUserRoleFormModel>({
    userId: '',
    role: 'analyst',
  });

  readonly roleForm = form(this.roleModel, updateUserRoleSchema, {
    submission: {
      action: async (field) => {
        const val = field().value();
        const error = await this.submitRoleUpdate()(val.userId.trim(), val.role);
        if (!error) {
          field().reset();
        }
        return error;
      },
      onInvalid: () => focusFirstInvalidControl(this.formEl()),
    },
  });

  fillCurrentUserId(): void {
    const id = this.currentUserId();
    if (!id) {
      return;
    }
    this.roleModel.update((current) => ({ ...current, userId: id }));
  }
}
