import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { MatchList } from './match-list';
import { MatchesStore } from '@matches/presentation/state/matches-store';

describe('MatchList', () => {
  let component: MatchList;
  let fixture: ComponentFixture<MatchList>;
  let loadReferenceDataSpy: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    loadReferenceDataSpy = vi.fn();

    await TestBed.configureTestingModule({
      imports: [MatchList],
      providers: [
        provideRouter([]),
        {
          provide: MatchesStore,
          useValue: {
            competitions: signal([]),
            seasons: signal([]),
            teams: signal([]),
            selectedCompetitionId: signal(null),
            selectedSeasonId: signal(null),
            matches: signal([]),
            matchCount: signal(0),
            isLoading: signal(false),
            error: signal(null),
            successMessage: signal(null),
            teamById: signal(new Map()),
            seasonById: signal(new Map()),
            loadReferenceData: loadReferenceDataSpy,
            selectCompetition: () => {},
            selectSeason: () => {},
            setFilters: () => {},
            scheduleMatch: async () => undefined,
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(MatchList);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and load reference data on init', () => {
    expect(component).toBeTruthy();
    expect(loadReferenceDataSpy).toHaveBeenCalled();
  });
});
