import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { ScoutingDetailPage } from './scouting-detail';
import { ScoutingStore } from '@scouting/presentation/state/scouting-store';

describe('ScoutingDetailPage', () => {
  let fixture: ComponentFixture<ScoutingDetailPage>;
  let loadDetailSpy: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    loadDetailSpy = vi.fn();

    await TestBed.configureTestingModule({
      imports: [ScoutingDetailPage],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: of(convertToParamMap({ reportId: 'rep-1' })),
          },
        },
        {
          provide: ScoutingStore,
          useValue: {
            selectedReport: signal({
              id: 'rep-1',
              title: 'Informe completo',
              content: 'Evaluación integral en transiciones.',
              playerId: null,
              matchId: null,
              author: 'Chief Scout',
              summary: 'Perfil top',
              tags: ['1v1'],
              createdAt: '2026-11-25T01:00:00Z',
            }),
            playerById: signal(new Map()),
            isDetailLoading: signal(false),
            detailError: signal(null),
            loadReportDetail: loadDetailSpy,
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ScoutingDetailPage);
    fixture.detectChanges();
  });

  it('should load scouting report detail by route param', () => {
    expect(loadDetailSpy).toHaveBeenCalledWith('rep-1');
    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Informe completo');
    expect(text).toContain('Evaluación integral en transiciones.');
  });
});
