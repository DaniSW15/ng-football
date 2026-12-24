import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AuthShell } from './auth-shell';

describe('AuthShell', () => {
  let fixture: ComponentFixture<AuthShell>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuthShell],
    }).compileComponents();

    fixture = TestBed.createComponent(AuthShell);
    fixture.componentRef.setInput('title', 'Bienvenido de nuevo');
    fixture.componentRef.setInput('subtitle', 'Accede a Football Intelligence');
    fixture.detectChanges();
  });

  it('should render dark hero pitch, badges, card title, and security footer', () => {
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Football');
    expect(text).toContain('Intelligence');
    expect(text).toContain('258+ Tests Unitarios');
    expect(text).toContain('Bienvenido de nuevo');
    expect(text).toContain('Argon2id');
  });
});
