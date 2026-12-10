import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { RosterList } from './roster-list';
import { RostersStore } from '@rosters/presentation/state/rosters-store';

describe('RosterList', () => {
  let component: RosterList;
  let fixture: ComponentFixture<RosterList>;
  let loadReferenceDataSpy: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    loadReferenceDataSpy = vi.fn();

    await TestBed.configureTestingModule({
      imports: [RosterList],
      providers: [
        provideRouter([]),
        {
          provide: RostersStore,
          useValue: {
            competitions: signal([]),
            seasons: signal([]),
            teams: signal([]),
            players: signal([]),
            selectedCompetitionId: signal(null),
            selectedSeasonId: signal(null),
            selectedTeamId: signal(null),
            memberships: signal([]),
            membershipCount: signal(0),
            isLoading: signal(false),
            canQueryRoster: signal(false),
            playerById: signal(new Map()),
            teamById: signal(new Map()),
            seasonById: signal(new Map()),
            error: signal(null),
            successMessage: signal(null),
            loadReferenceData: loadReferenceDataSpy,
            selectCompetition: () => {},
            selectSeason: () => {},
            selectTeam: () => {},
            createMembership: async () => undefined,
            closeMembership: async () => undefined,
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(RosterList);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and load reference data on init', () => {
    expect(component).toBeTruthy();
    expect(loadReferenceDataSpy).toHaveBeenCalled();
  });
});
