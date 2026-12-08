import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { GetCompetitionsUsecase } from '@competitions/application/get-competitions-usecase';
import { GetSeasonsByCompetitionUsecase } from '@seasons/application/get-seasons-by-competition-usecase';
import { GetTeamsUsecase } from '@teams/application/get-teams-usecase';
import { GetPlayers } from '@players/application/get-players';
import { RostersStore } from './rosters-store';
import { GetRoster } from '@rosters/application/get-roster';
import { CreateRoster } from '@rosters/application/create-roster';
import { UpdateRoster } from '@rosters/application/update-roster';
import { Roster } from '@rosters/domain/roster-model';

describe('RostersStore', () => {
  let store: RostersStore;
  let getRosterSpy: ReturnType<typeof vi.fn>;
  let createRosterSpy: ReturnType<typeof vi.fn>;
  let updateRosterSpy: ReturnType<typeof vi.fn>;

  const mockRoster: Roster = {
    id: '55555555-5555-5555-5555-555555555555',
    playerId: '44444444-4444-4444-4444-444444444444',
    teamId: '11111111-1111-1111-1111-111111111111',
    seasonId: 'a7d846ec-314c-480f-9101-9b270efc89b1',
    startDate: '2025-08-01',
    endDate: null,
    shirtNumber: 7,
    createdAt: '2026-11-25T01:00:00Z',
  };

  beforeEach(() => {
    getRosterSpy = vi.fn(() => of([mockRoster]));
    createRosterSpy = vi.fn(() => of(mockRoster));
    updateRosterSpy = vi.fn(() =>
      of({ ...mockRoster, endDate: '2026-06-30' })
    );

    TestBed.configureTestingModule({
      providers: [
        RostersStore,
        { provide: GetRoster, useValue: { execute: getRosterSpy } },
        { provide: CreateRoster, useValue: { execute: createRosterSpy } },
        { provide: UpdateRoster, useValue: { execute: updateRosterSpy } },
        {
          provide: GetCompetitionsUsecase,
          useValue: {
            execute: () =>
              of([
                {
                  id: '22222222-2222-2222-2222-222222222222',
                  name: 'LaLiga',
                  competitionType: 'league',
                  scope: 'domestic',
                  countryCode: 'ES',
                  createdAt: '2026-11-25T01:00:00Z',
                },
              ]),
          },
        },
        {
          provide: GetSeasonsByCompetitionUsecase,
          useValue: {
            execute: () =>
              of([
                {
                  id: mockRoster.seasonId,
                  competitionId: '22222222-2222-2222-2222-222222222222',
                  name: '2025/2026',
                  startDate: '2025-08-15',
                  endDate: '2026-05-30',
                  status: 'active',
                  createdAt: '2026-11-25T01:00:00Z',
                },
              ]),
          },
        },
        {
          provide: GetTeamsUsecase,
          useValue: {
            execute: () =>
              of([
                {
                  id: mockRoster.teamId,
                  name: 'Real Madrid CF',
                  createdAt: '2026-11-25T01:00:00Z',
                },
              ]),
          },
        },
        {
          provide: GetPlayers,
          useValue: {
            execute: () =>
              of([
                {
                  id: mockRoster.playerId,
                  firstName: 'Vinícius',
                  lastName: 'Júnior',
                  primaryPosition: 'FW',
                  knownName: 'Vinicius Jr',
                  birthDate: '2000-07-12',
                  nationalityCode: 'BR',
                  preferredFoot: 'right',
                  heightCm: 176,
                  createdAt: '2026-11-25T01:00:00Z',
                },
              ]),
          },
        },
      ],
    });
    store = TestBed.inject(RostersStore);
  });

  it('should be created and load reference data and active roster', () => {
    expect(store).toBeTruthy();

    store.loadReferenceData();

    expect(store.selectedTeamId()).toBe(mockRoster.teamId);
    expect(store.selectedSeasonId()).toBe(mockRoster.seasonId);
    expect(getRosterSpy).toHaveBeenCalledWith(
      mockRoster.teamId,
      mockRoster.seasonId
    );
    expect(store.memberships()).toEqual([mockRoster]);
  });

  it('should update membership endDate on closeMembership', async () => {
    store.memberships.set([mockRoster]);

    const result = await store.closeMembership(mockRoster.id, {
      endDate: '2026-06-30',
    });

    expect(result).toBeUndefined();
    expect(updateRosterSpy).toHaveBeenCalledWith(mockRoster.id, {
      endDate: '2026-06-30',
    });
    expect(store.memberships()[0].endDate).toBe('2026-06-30');
  });

  it('should return serverError when createMembership fails with 409', async () => {
    createRosterSpy.mockReturnValueOnce(
      throwError(() => new Error('Inscripción activa duplicada.'))
    );

    const result = await store.createMembership({
      playerId: mockRoster.playerId,
      teamId: mockRoster.teamId,
      seasonId: mockRoster.seasonId,
      startDate: '2025-08-01',
      endDate: null,
      shirtNumber: 7,
    });

    expect(result).toEqual({
      kind: 'serverError',
      message: 'Inscripción activa duplicada.',
    });
    expect(store.error()).toBe('Inscripción activa duplicada.');
  });
});
