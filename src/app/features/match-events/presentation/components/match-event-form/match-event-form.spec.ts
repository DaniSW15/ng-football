import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatchEventForm } from './match-event-form';

describe('MatchEventForm', () => {
  let fixture: ComponentFixture<MatchEventForm>;
  let component: MatchEventForm;
  let submitSpy: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    submitSpy = vi.fn().mockResolvedValue(undefined);

    await TestBed.configureTestingModule({
      imports: [MatchEventForm],
    }).compileComponents();

    fixture = TestBed.createComponent(MatchEventForm);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('teamOptions', [
      { id: 'team-1', name: 'Real Madrid' },
      { id: 'team-2', name: 'FC Barcelona' },
    ]);
    fixture.componentRef.setInput('players', []);
    fixture.componentRef.setInput('submitRecord', submitSpy);
    fixture.detectChanges();
  });

  it('should submit valid payload with parsed integer minute and detail object', async () => {
    component.eventModel.set({
      eventType: 'goal',
      minute: '67',
      extraMinute: '0',
      teamId: 'team-1',
      playerId: '',
      relatedPlayerId: '',
      detailJson: '{"body_part":"right_foot"}',
    });
    fixture.detectChanges();

    const formEl = fixture.nativeElement.querySelector(
      'form'
    ) as HTMLFormElement;
    formEl.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    expect(submitSpy).toHaveBeenCalledWith({
      eventType: 'goal',
      minute: 67,
      extraMinute: 0,
      teamId: 'team-1',
      playerId: null,
      relatedPlayerId: null,
      detail: { body_part: 'right_foot' },
    });
  });

  it('should mark invalid minute with aria-invalid when submitted', async () => {
    component.eventModel.update((prev) => ({ ...prev, minute: '150' }));
    fixture.detectChanges();

    const formEl = fixture.nativeElement.querySelector(
      'form'
    ) as HTMLFormElement;
    formEl.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    fixture.detectChanges();

    expect(submitSpy).not.toHaveBeenCalled();
    const minuteInput = fixture.nativeElement.querySelector(
      '#event-minute'
    ) as HTMLInputElement;
    expect(minuteInput.getAttribute('aria-invalid')).toBe('true');
  });
});
