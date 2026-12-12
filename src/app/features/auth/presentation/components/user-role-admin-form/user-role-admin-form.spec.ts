import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UserRoleAdminForm } from './user-role-admin-form';

describe('UserRoleAdminForm', () => {
  let fixture: ComponentFixture<UserRoleAdminForm>;
  let submitSpy: ReturnType<typeof vi.fn>;

  const validUserId = '44444444-4444-4444-4444-444444444444';

  beforeEach(async () => {
    submitSpy = vi.fn().mockResolvedValue(undefined);
    await TestBed.configureTestingModule({
      imports: [UserRoleAdminForm],
    }).compileComponents();

    fixture = TestBed.createComponent(UserRoleAdminForm);
    fixture.componentRef.setInput('currentUserId', validUserId);
    fixture.componentRef.setInput('submitRoleUpdate', submitSpy);
    fixture.detectChanges();
  });

  it('should prefill currentUserId via helper button and submit updated role', async () => {
    const fillBtn = fixture.nativeElement.querySelector('.btn-outline') as HTMLButtonElement;
    fillBtn.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.roleModel().userId).toBe(validUserId);

    const formEl = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    formEl.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    expect(submitSpy).toHaveBeenCalledWith(validUserId, 'analyst');
  });

  it('should show validation error on invalid UUID and skip submit', async () => {
    fixture.componentInstance.roleModel.set({
      userId: 'bad-id',
      role: 'editor',
    });
    fixture.detectChanges();

    const formEl = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    formEl.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    fixture.detectChanges();

    expect(submitSpy).not.toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('#admin-role-user-error')?.textContent).toContain(
      'UUID',
    );
  });
});
