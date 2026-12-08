import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FinopsBudgetPanel } from './finops-budget-panel';

describe('FinopsBudgetPanel', () => {
  let fixture: ComponentFixture<FinopsBudgetPanel>;
  let component: FinopsBudgetPanel;
  let setBudgetSpy: ReturnType<typeof vi.fn>;
  let unlockSpy: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    setBudgetSpy = vi.fn().mockResolvedValue(undefined);
    unlockSpy = vi.fn().mockResolvedValue(undefined);

    await TestBed.configureTestingModule({
      imports: [FinopsBudgetPanel],
    }).compileComponents();

    fixture = TestBed.createComponent(FinopsBudgetPanel);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('isAdmin', true);
    fixture.componentRef.setInput('currentUserId', 'f31d4285-d135-42bd-a285-5b0c670e614d');
    fixture.componentRef.setInput('budget', {
      id: 'b1',
      userId: 'f31d4285-d135-42bd-a285-5b0c670e614d',
      period: '2026-12',
      maxBudgetTokens: 250000,
      usedPromptTokens: 1500,
      usedCompletionTokens: 1000,
      totalUsedTokens: 2500,
      remainingTokens: 247500,
      isLocked: false,
      lockReason: null,
      createdAt: '2026-11-25T01:00:00Z',
      updatedAt: '2026-11-25T01:00:00Z',
    });
    fixture.componentRef.setInput('submitSetBudget', setBudgetSpy);
    fixture.componentRef.setInput('submitUnlockBudget', unlockSpy);
    fixture.detectChanges();
  });

  it('should display usage metrics and allow admin budget assignment & unlock', async () => {
    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('247,500');
    expect(text).toContain('1%');

    component.useMyUserId();
    component.setBudgetModel.update((m) => ({
      ...m,
      period: '2026-12',
      maxBudgetTokens: '400000',
    }));
    fixture.detectChanges();

    const forms = fixture.nativeElement.querySelectorAll('form') as NodeListOf<HTMLFormElement>;
    forms[0].dispatchEvent(new Event('submit'));
    forms[1].dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    expect(setBudgetSpy).toHaveBeenCalledWith({
      userId: 'f31d4285-d135-42bd-a285-5b0c670e614d',
      period: '2026-12',
      maxBudgetTokens: 400000,
    });
    expect(unlockSpy).toHaveBeenCalledWith('f31d4285-d135-42bd-a285-5b0c670e614d');
  });
});
