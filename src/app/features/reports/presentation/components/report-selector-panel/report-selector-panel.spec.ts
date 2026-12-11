import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReportSelectorPanel } from './report-selector-panel';

describe('ReportSelectorPanel', () => {
  let fixture: ComponentFixture<ReportSelectorPanel>;

  const validPlayerId = '44444444-4444-4444-4444-444444444444';

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReportSelectorPanel],
    }).compileComponents();

    fixture = TestBed.createComponent(ReportSelectorPanel);
    fixture.componentRef.setInput('activeCatalogTargetId', validPlayerId);
    fixture.detectChanges();
  });

  it('should switch tabs with click and ArrowRight keyboard navigation', () => {
    const tabSpy = vi.fn();
    fixture.componentInstance.subjectTypeChanged.subscribe(tabSpy);

    const tabs = fixture.nativeElement.querySelectorAll(
      '[role="tab"]',
    ) as NodeListOf<HTMLButtonElement>;
    tabs[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(tabSpy).toHaveBeenCalledWith('match');

    tabs[2].click();
    expect(tabSpy).toHaveBeenCalledWith('agent_session');
  });

  it('should emit reportRequested when submitting valid UUID targetId', async () => {
    const requestSpy = vi.fn();
    fixture.componentInstance.reportRequested.subscribe(requestSpy);
    await fixture.whenStable();
    fixture.detectChanges();

    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    expect(requestSpy).toHaveBeenCalledWith({
      subjectType: 'player',
      targetId: validPlayerId,
      format: 'markdown',
    });
  });

  it('should display validation error and skip submit for invalid UUID', async () => {
    const requestSpy = vi.fn();
    fixture.componentInstance.reportRequested.subscribe(requestSpy);
    fixture.componentInstance.requestModel.set({
      targetId: 'invalid-uuid',
      format: 'html',
    });
    fixture.detectChanges();

    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    fixture.detectChanges();

    expect(requestSpy).not.toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('#report-target-error')?.textContent).toContain(
      'UUID',
    );
  });
});
