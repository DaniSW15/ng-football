import { Component, inject, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { EmptyState, ErrorMessage, PageHeader } from '@shared';
import { UserRole } from '@auth/domain/auth.model';
import { AuthStore } from '@auth/presentation/state/auth-store';
import { UserRoleAdminForm } from '@auth/presentation/components/user-role-admin-form/user-role-admin-form';

@Component({
  selector: 'app-sessions-page',
  standalone: true,
  imports: [DatePipe, PageHeader, ErrorMessage, EmptyState, UserRoleAdminForm],
  templateUrl: './sessions.page.html',
  styleUrl: './sessions.page.scss',
})
export class SessionsPage implements OnInit {
  protected readonly store = inject(AuthStore);

  readonly updateRoleHandler = (userId: string, role: UserRole) =>
    this.store.updateUserRole(userId, role);

  ngOnInit(): void {
    this.store.loadMe();
    this.store.loadSessions();
  }

  onRevoke(sessionId: string): void {
    if (confirm('¿Revocar esta sesión? El token dejará de ser válido.')) {
      this.store.revokeSession(sessionId);
    }
  }

  onLogout(): void {
    this.store.logout();
  }
}
