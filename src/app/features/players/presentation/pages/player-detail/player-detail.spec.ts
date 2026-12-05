import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { PlayerDetailPage } from './player-detail';
import { PlayersStore } from '@players/presentation/state/players-store';

describe('PlayerDetailPage', () => {
  let component: PlayerDetailPage;
  let fixture: ComponentFixture<PlayerDetailPage>;
  let loadPlayerByIdSpy: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    loadPlayerByIdSpy = vi.fn();

    await TestBed.configureTestingModule({
      imports: [PlayerDetailPage],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: of(
              convertToParamMap({
                playerId: '44444444-4444-4444-4444-444444444444',
              })
            ),
          },
        },
        {
          provide: PlayersStore,
          useValue: {
            selectedPlayer: signal({
              id: '44444444-4444-4444-4444-444444444444',
              firstName: 'Vinícius',
              lastName: 'Paixão de Oliveira Júnior',
              primaryPosition: 'FW',
              knownName: 'Vinicius Jr',
              birthDate: '2000-07-12',
              nationalityCode: 'BR',
              preferredFoot: 'right',
              heightCm: 176,
              createdAt: '2026-11-25T01:00:00Z',
            }),
            isDetailLoading: signal(false),
            error: signal(null),
            successMessage: signal(null),
            loadPlayerById: loadPlayerByIdSpy,
            updatePlayer: async () => undefined,
            clearFeedback: () => {},
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PlayerDetailPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and load player detail from route parameter', () => {
    expect(component).toBeTruthy();
    expect(loadPlayerByIdSpy).toHaveBeenCalledWith(
      '44444444-4444-4444-4444-444444444444'
    );
  });
});
