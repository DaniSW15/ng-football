import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IngestionTriggerForms } from './ingestion-trigger-forms';

describe('IngestionTriggerForms', () => {
  let fixture: ComponentFixture<IngestionTriggerForms>;
  let submitFixturesSpy: ReturnType<typeof vi.fn>;
  let submitMatchResultSpy: ReturnType<typeof vi.fn>;

  const validSeasonId = 'a7d846ec-314c-480f-9101-9b270efc89b1';
  const validMatchId = '80211a0a-b3f6-4ed7-abb3-60cf5e184e61';

  beforeEach(async () => {
    submitFixturesSpy = vi.fn().mockResolvedValue(undefined);
    submitMatchResultSpy = vi.fn().mockResolvedValue(undefined);

    await TestBed.configureTestingModule({
      imports: [IngestionTriggerForms],
    }).compileComponents();

    fixture = TestBed.createComponent(IngestionTriggerForms);
    fixture.componentRef.setInput('submitFixtures', submitFixturesSpy);
    fixture.componentRef.setInput('submitMatchResult', submitMatchResultSpy);
    fixture.componentRef.setInput('selectedSeasonId', validSeasonId);
    fixture.componentRef.setInput('selectedMatchId', validMatchId);
    fixture.detectChanges();
  });

  it('should prefill UUID inputs from selectedSeasonId and selectedMatchId and submit fixtures', async () => {
    await fixture.whenStable();
    fixture.detectChanges();

    const seasonInput = fixture.nativeElement.querySelector(
      '#fixtures-season-id',
    ) as HTMLInputElement;
    expect(seasonInput.value).toBe(validSeasonId);

    const forms = fixture.nativeElement.querySelectorAll('form');
    forms[0].dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    expect(submitFixturesSpy).toHaveBeenCalledWith({
      seasonId: validSeasonId,
      source: 'mock',
    });
  });

  it('should show validation error on invalid match UUID submit', async () => {
    fixture.componentRef.setInput('selectedMatchId', null);
    fixture.componentInstance.matchResultModel.set({
      matchId: 'bad-uuid',
      source: 'sports_data_api',
    });
    fixture.detectChanges();

    const forms = fixture.nativeElement.querySelectorAll('form');
    forms[1].dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    fixture.detectChanges();

    expect(submitMatchResultSpy).not.toHaveBeenCalled();
    const errorEl = fixture.nativeElement.querySelector('#match-result-error');
    expect(errorEl?.textContent).toContain('UUID');
  });
});
