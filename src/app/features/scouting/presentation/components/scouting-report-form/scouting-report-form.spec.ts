import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ScoutingReportForm } from './scouting-report-form';

describe('ScoutingReportForm', () => {
  let fixture: ComponentFixture<ScoutingReportForm>;
  let component: ScoutingReportForm;
  let submitSpy: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    submitSpy = vi.fn().mockResolvedValue(undefined);

    await TestBed.configureTestingModule({
      imports: [ScoutingReportForm],
    }).compileComponents();

    fixture = TestBed.createComponent(ScoutingReportForm);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('players', []);
    fixture.componentRef.setInput('submitReport', submitSpy);
    fixture.detectChanges();
  });

  it('should parse comma-separated tags and submit normalized payload', async () => {
    component.reportModel.set({
      title: 'Extremo izquierdo',
      content: 'Excelente 1v1 en espacios reducidos y centro tenso.',
      playerId: '',
      matchId: '',
      author: '',
      summary: 'Perfil élite',
      tagsText: '1v1, winger, laliga, 1v1',
    });
    fixture.detectChanges();

    const formEl = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    formEl.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    expect(submitSpy).toHaveBeenCalledWith({
      title: 'Extremo izquierdo',
      content: 'Excelente 1v1 en espacios reducidos y centro tenso.',
      playerId: null,
      matchId: null,
      author: 'Chief Scout',
      summary: 'Perfil élite',
      tags: ['1v1', 'winger', 'laliga'],
    });
  });

  it('should flag short title with aria-invalid when submitted', async () => {
    component.reportModel.update((m) => ({ ...m, title: 'ab', content: 'ok' }));
    fixture.detectChanges();

    const formEl = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    formEl.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    fixture.detectChanges();

    expect(submitSpy).not.toHaveBeenCalled();
    const titleInput = fixture.nativeElement.querySelector('#report-title') as HTMLInputElement;
    expect(titleInput.getAttribute('aria-invalid')).toBe('true');
  });
});
