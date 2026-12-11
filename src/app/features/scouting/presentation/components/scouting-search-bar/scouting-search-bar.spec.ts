import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ScoutingSearchBar } from './scouting-search-bar';

describe('ScoutingSearchBar', () => {
  let fixture: ComponentFixture<ScoutingSearchBar>;
  let component: ScoutingSearchBar;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ScoutingSearchBar],
    }).compileComponents();

    fixture = TestBed.createComponent(ScoutingSearchBar);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('players', []);
    fixture.detectChanges();
  });

  it('should emit searchSubmitted with query, topK, and optional playerId', async () => {
    const emitSpy = vi.spyOn(component.searchSubmitted, 'emit');

    component.searchModel.set({
      query: 'extremo veloz',
      topK: '10',
      playerId: '',
    });
    fixture.detectChanges();

    const formEl = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    formEl.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    expect(emitSpy).toHaveBeenCalledWith({
      query: 'extremo veloz',
      topK: 10,
      playerId: null,
    });
  });

  it('should emit clearRequested when clicking clear button', () => {
    fixture.componentRef.setInput('isSearchActive', true);
    fixture.detectChanges();

    const clearSpy = vi.spyOn(component.clearRequested, 'emit');
    const clearBtn = fixture.nativeElement.querySelector('.btn-secondary') as HTMLButtonElement;
    clearBtn.click();

    expect(clearSpy).toHaveBeenCalledTimes(1);
  });
});
