import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { ScoutingListPage } from './scouting-list';
import { ScoutingStore } from '@scouting/presentation/state/scouting-store';

describe('ScoutingListPage', () => {
  let fixture: ComponentFixture<ScoutingListPage>;
  let loadPlayersSpy: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    loadPlayersSpy = vi.fn();

    await TestBed.configureTestingModule({
      imports: [ScoutingListPage],
      providers: [
        provideRouter([]),
        {
          provide: ScoutingStore,
          useValue: {
            players: signal([]),
            playerById: signal(new Map()),
            limit: signal(50),
            reports: signal([
              {
                id: 'rep-1',
                title: 'Scouting inicial',
                content: 'Contenido detallado del perfil evaluado.',
                playerId: null,
                matchId: null,
                author: 'Chief Scout',
                summary: null,
                tags: ['laliga'],
                createdAt: '2026-11-25T01:00:00Z',
              },
            ]),
            searchResults: signal([]),
            isSearchActive: signal(false),
            isLoading: signal(false),
            isSearching: signal(false),
            error: signal(null),
            successMessage: signal(null),
            loadReferencePlayers: loadPlayersSpy,
            setLimit: vi.fn(),
            searchReports: vi.fn(),
            clearSearch: vi.fn(),
            createReport: async () => undefined,
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ScoutingListPage);
    fixture.detectChanges();
  });

  it('should load reference players on init and display recent reports', () => {
    expect(loadPlayersSpy).toHaveBeenCalledTimes(1);
    expect(fixture.nativeElement.textContent).toContain('Scouting inicial');
  });
});
