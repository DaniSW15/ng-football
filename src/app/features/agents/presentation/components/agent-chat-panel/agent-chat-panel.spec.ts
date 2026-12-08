import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AgentChatPanel } from './agent-chat-panel';

describe('AgentChatPanel', () => {
  let fixture: ComponentFixture<AgentChatPanel>;
  let component: AgentChatPanel;
  let createSpy: ReturnType<typeof vi.fn>;
  let sendSyncSpy: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    createSpy = vi.fn().mockResolvedValue(undefined);
    sendSyncSpy = vi.fn().mockResolvedValue(undefined);

    await TestBed.configureTestingModule({
      imports: [AgentChatPanel],
    }).compileComponents();

    fixture = TestBed.createComponent(AgentChatPanel);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('profiles', [
      {
        id: 'prof-1',
        code: 'scout',
        name: 'Scouting & Recruitment Agent',
        description: 'Talento',
        modelName: 'gemini-3.5-flash',
        temperature: 0.2,
        toolsEnabled: ['get_player_info'],
        isActive: true,
        createdAt: '2026-11-25T01:00:00Z',
      },
    ]);
    fixture.componentRef.setInput('sessions', [
      {
        id: 'sess-1',
        userId: 'u1',
        agentProfileId: 'prof-1',
        title: 'Scouting Vinicius',
        contextMetadata: {},
        status: 'active',
        createdAt: '2026-11-25T01:00:00Z',
        updatedAt: '2026-11-25T01:00:00Z',
      },
    ]);
    fixture.componentRef.setInput('selectedSessionId', 'sess-1');
    fixture.componentRef.setInput('messages', []);
    fixture.componentRef.setInput('createSessionSubmit', createSpy);
    fixture.componentRef.setInput('sendSyncSubmit', sendSyncSpy);
    fixture.detectChanges();
  });

  it('should create session and emit streaming message', async () => {
    component.sessionModel.set({
      agentCode: 'scout',
      title: 'Nuevo analisis',
      contextMetadataJson: '{"competition":"LaLiga"}',
    });
    fixture.detectChanges();

    const forms = fixture.nativeElement.querySelectorAll('form') as NodeListOf<HTMLFormElement>;
    forms[0].dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    expect(createSpy).toHaveBeenCalledWith({
      agentCode: 'scout',
      title: 'Nuevo analisis',
      contextMetadata: { competition: 'LaLiga' },
    });

    const streamEmitSpy = vi.spyOn(component.sendStreamRequested, 'emit');
    component.turnModel.set({ message: 'Analiza su desborde' });
    fixture.detectChanges();

    forms[1].dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    expect(streamEmitSpy).toHaveBeenCalledWith('Analiza su desborde');
  });

  it('should call sendSyncSubmit when streaming toggle is off', async () => {
    component.useStreaming.set(false);
    component.turnModel.set({ message: 'Modo síncrono' });
    fixture.detectChanges();

    const forms = fixture.nativeElement.querySelectorAll('form') as NodeListOf<HTMLFormElement>;
    forms[1].dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    expect(sendSyncSpy).toHaveBeenCalledWith('Modo síncrono');
  });
});
