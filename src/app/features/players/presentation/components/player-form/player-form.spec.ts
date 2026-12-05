import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PlayerForm } from './player-form';

describe('PlayerForm', () => {
  let component: PlayerForm;
  let fixture: ComponentFixture<PlayerForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlayerForm],
    }).compileComponents();

    fixture = TestBed.createComponent(PlayerForm);
    fixture.componentRef.setInput('submitCreate', async () => undefined);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and start invalid without required names', () => {
    expect(component).toBeTruthy();
    expect(component.playerForm().invalid()).toBe(true);
  });

  it('should reject invalid heightCm and nationalityCode', () => {
    component.playerModel.set({
      firstName: 'Vinícius',
      lastName: 'Júnior',
      primaryPosition: 'FW',
      knownName: '',
      birthDate: '2000-07-12',
      nationalityCode: 'BRA',
      preferredFoot: 'right',
      heightCm: '110',
    });
    fixture.detectChanges();

    expect(component.playerForm.nationalityCode().invalid()).toBe(true);
    expect(component.playerForm.heightCm().invalid()).toBe(true);
  });

  it('should be valid with valid required and optional fields', () => {
    component.playerModel.set({
      firstName: 'Vinícius',
      lastName: 'Paixão de Oliveira Júnior',
      primaryPosition: 'FW',
      knownName: 'Vinicius Jr',
      birthDate: '2000-07-12',
      nationalityCode: 'BR',
      preferredFoot: 'right',
      heightCm: '176',
    });
    fixture.detectChanges();

    expect(component.playerForm().valid()).toBe(true);
  });
});
