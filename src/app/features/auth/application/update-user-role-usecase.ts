import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { AuthRepository } from '@auth/domain/auth-repository';
import { User, UserRole } from '@auth/domain/auth.model';

@Service({ autoProvided: false })
export class UpdateUserRoleUsecase {
  private readonly repo = inject(AuthRepository);

  execute(userId: string, role: UserRole): Observable<User> {
    return this.repo.updateUserRole(userId, role);
  }
}
