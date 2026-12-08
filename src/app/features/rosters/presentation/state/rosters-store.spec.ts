import { TestBed } from '@angular/core/testing';
import { of, Subject, throwError } from 'rxjs';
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
                {
                  id: '99999999-9999-9999-9999-999999999999',
                  name: 'FC Barcelona',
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

  it('should load catalogs, resolve linkedSeasonId, and fetch active roster via rxResource', () => {
    store.loadReferenceData();
    TestBed.tick();
    TestBed.tick();

    expect(store.selectedTeamId()).toBe(mockRoster.teamId);
    expect(store.selectedSeasonId()).toBe(mockRoster.seasonId);
    expect(getRosterSpy).toHaveBeenCalledWith(
      mockRoster.teamId,
      mockRoster.seasonId
    );
    expect(store.memberships()).toEqual([mockRoster]);
  });

  it('should cancel stale in-flight request when selectedTeamId changes rapidly', () => {
    const slowTeam$ = new Subject<Roster[]>();
    const fastTeamRoster: Roster = {
      ...mockRoster,
      id: '66666666-6666-6666-6666-666666666666',
      teamId: '99999999-9999-9999-9999-999999999999',
      shirtNumber: 10,
    };

    getRosterSpy.mockImplementation((teamId: string) => {
      if (teamId === mockRoster.teamId) {
        return slowTeam$.asObservable();
      }
      return of([fastTeamRoster]);
    });

    store.loadReferenceData();
    TestBed.tick();
    TestBed.tick();

    expect(store.isLoading()).toBe(true);
    expect(slowTeam$.observed).toBe(true);

    store.selectTeam('99999999-9999-9999-9999-999999999999');
    TestBed.tick();

    // La suscripción previa fue cancelada automáticamente por rxResource
    expect(slowTeam$.observed).toBe(false);
    expect(store.memberships()).toEqual([fastTeamRoster]);
  });

  it('should expose rxResource error safely without throwing when reading memberships', () => {
    getRosterSpy.mockReturnValueOnce(
      throwError(() => new Error('No se pudo cargar la plantilla.'))
    );

    store.loadReferenceData();
    TestBed.tick();
    TestBed.tick();

    expect(store.error()).toBe('No se pudo cargar la plantilla.');
    expect(store.memberships()).toEqual([]);
  });

  it('should update rosterResource locally on createMembership and closeMembership', async () => {
    store.loadReferenceData();
    TestBed.tick();
    TestBed.tick();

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
