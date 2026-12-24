import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Permission } from '@core';
import { SiteHeader } from './site-header';

describe('SiteHeader', () => {
  let fixture: ComponentFixture<SiteHeader>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SiteHeader],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(SiteHeader);
  });

  it('should render Football Intelligence sidebar and hide restricted intelligence links without permissions', () => {
    fixture.detectChanges();
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Football');
    expect(text).toContain('Intelligence');
    expect(text).toContain('Equipos');
    expect(text).toContain('Partidos Live');
    expect(text).toContain('Estadísticas');
    expect(text).not.toContain('Inteligencia & Ops');
    expect(text).toContain('Entrar');
  });

  it('should render permitted intelligence links, initials avatar, and role badge when authenticated', () => {
    fixture.componentRef.setInput('isAuthenticated', true);
    fixture.componentRef.setInput('user', {
      id: 'u-1',
      email: 'ops@club.com',
      fullName: 'Daniel Admin',
      role: 'operator',
      isActive: true,
      createdAt: '2026-12-20T00:00:00Z',
    });
    fixture.componentRef.setInput(
      'permissions',
      new Set<Permission>(['agents:read', 'reports:read', 'ingestion:run']),
    );
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Inteligencia & Ops');
    expect(text).toContain('Agentes IA');
    expect(text).toContain('Reportes');
    expect(text).toContain('Ingesta');
    expect(text).not.toContain('Scouting RAG');
    expect(text).toContain('Daniel Admin');
    expect(text).toContain('DA');
    expect(text).toContain('operator');
  });
});
