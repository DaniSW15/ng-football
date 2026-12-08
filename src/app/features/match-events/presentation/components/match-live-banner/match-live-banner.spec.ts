import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatchLiveBanner } from './match-live-banner';

describe('MatchLiveBanner', () => {
  let fixture: ComponentFixture<MatchLiveBanner>;
  let component: MatchLiveBanner;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MatchLiveBanner],
    }).compileComponents();

    fixture = TestBed.createComponent(MatchLiveBanner);
    component = fixture.componentInstance;
  });

  it('should display connected state without reconnect button', () => {
    fixture.componentRef.setInput('connectionState', 'connected');
    fixture.componentRef.setInput(
      'handshakeMessage',
      'Connected to real-time live match timeline'
    );
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('En vivo conectado');
    expect(text).toContain('Connected to real-time live match timeline');
    expect(
      fixture.nativeElement.querySelector('.btn-reconnect')
    ).toBeNull();
  });

  it('should emit reconnectRequested when disconnected and button clicked', () => {
    fixture.componentRef.setInput('connectionState', 'error');
    fixture.componentRef.setInput('errorMessage', 'Conexión perdida');
    fixture.detectChanges();

    const emitSpy = vi.spyOn(component.reconnectRequested, 'emit');
    const btn = fixture.nativeElement.querySelector(
      '.btn-reconnect'
    ) as HTMLButtonElement;
    btn.click();

    expect(emitSpy).toHaveBeenCalledTimes(1);
  });
});
