import {
  Component,
  computed,
  effect,
  ElementRef,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import {
  CreatePlayerPayload,
  Player,
  PlayerFormModel,
  PREFERRED_FEET,
  PRIMARY_POSITIONS,
  UpdatePlayerPayload,
} from '@players/domain/player-model';
import {
  getPositionLabel,
  getPreferredFootLabel,
} from '@players/domain/player-labels.utils';
import {
  playerSchema,
  toCreatePlayerPayload,
  toUpdatePlayerPayload,
} from '@players/presentation/schemas/player-schema';

let nextFormInstanceId = 0;

function emptyPlayerFormModel(): PlayerFormModel {
  return {
    firstName: '',
    lastName: '',
    primaryPosition: 'MF',
    knownName: '',
    birthDate: '',
    nationalityCode: '',
    preferredFoot: '',
    heightCm: '',
  };
}

function playerToFormModel(player: Player): PlayerFormModel {
  return {
    firstName: player.firstName,
    lastName: player.lastName,
    primaryPosition: player.primaryPosition,
    knownName: player.knownName ?? '',
    birthDate: player.birthDate ?? '',
    nationalityCode: player.nationalityCode ?? '',
    preferredFoot: player.preferredFoot ?? '',
    heightCm: player.heightCm !== null ? String(player.heightCm) : '',
  };
}

@Component({
  selector: 'app-player-form',
  standalone: true,
  imports: [FormField, FormRoot],
  templateUrl: './player-form.html',
  styleUrl: './player-form.scss',
})
export class PlayerForm {
  readonly initialPlayer = input<Player | null>(null);
  readonly submitCreate =
    input<
      ((payload: CreatePlayerPayload) => Promise<{ kind: string; message: string } | void>) | null
    >(null);
  readonly submitUpdate =
    input<
      ((id: string, payload: UpdatePlayerPayload) => Promise<{ kind: string; message: string } | void>) | null
    >(null);
  readonly cancelled = output<void>();

  readonly uid = `player-form-${++nextFormInstanceId}`;
  readonly positions = PRIMARY_POSITIONS;
  readonly feet = PREFERRED_FEET;
  readonly isEditMode = computed(() => this.initialPlayer() !== null);

  private readonly formElement =
    viewChild<ElementRef<HTMLFormElement>>('formEl');

  readonly playerModel = signal<PlayerFormModel>(emptyPlayerFormModel());

  readonly playerForm = form(this.playerModel, playerSchema, {
    submission: {
      action: async (field) => {
        const val = field().value();
        const editing = this.initialPlayer();

        if (editing) {
          const updateHandler = this.submitUpdate();
          if (!updateHandler) {
            return undefined;
          }
          const payload = toUpdatePlayerPayload(val, editing);
          if (Object.keys(payload).length === 0) {
            return {
              kind: 'noChanges',
              message: 'Modifica al menos un campo antes de guardar.',
            };
          }
          return updateHandler(editing.id, payload);
        }

        const createHandler = this.submitCreate();
        if (!createHandler) {
          return undefined;
        }
        const payload = toCreatePlayerPayload(val);
        const error = await createHandler(payload);
        if (!error) {
          this.playerModel.set(emptyPlayerFormModel());
          field().reset();
        }
        return error;
      },
      onInvalid: () => {
        queueMicrotask(() => {
          const firstInvalid = this.formElement()?.nativeElement.querySelector<
            HTMLElement
          >('[aria-invalid="true"]');
          firstInvalid?.focus();
        });
      },
    },
  });

  constructor() {
    effect(() => {
      const current = this.initialPlayer();
      this.playerModel.set(
        current ? playerToFormModel(current) : emptyPlayerFormModel()
      );
    });
  }

  getPositionText(pos: (typeof PRIMARY_POSITIONS)[number]): string {
    return getPositionLabel(pos);
  }

  getFootText(foot: (typeof PREFERRED_FEET)[number]): string {
    return getPreferredFootLabel(foot);
  }

  onCancel(): void {
    this.cancelled.emit();
  }
}
