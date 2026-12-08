import { DecimalPipe } from '@angular/common';
import { Component, computed, ElementRef, input, output, signal, viewChild } from '@angular/core';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import {
  SetTokenBudgetFormModel,
  SetTokenBudgetPayload,
  TokenBudget,
  UnlockBudgetFormModel,
} from '@agents/domain/agent-model';
import { getBudgetUsagePercent, getCurrentUtcPeriod } from '@agents/domain/agent-labels.utils';
import {
  setTokenBudgetSchema,
  unlockBudgetSchema,
} from '@agents/presentation/schemas/agent.schema';

@Component({
  selector: 'app-finops-budget-panel',
  standalone: true,
  imports: [DecimalPipe, FormField, FormRoot],
  templateUrl: './finops-budget-panel.html',
  styleUrl: './finops-budget-panel.scss',
})
export class FinopsBudgetPanel {
  readonly budget = input<TokenBudget | null>(null);
  readonly isAdmin = input(false);
  readonly currentUserId = input('');
  readonly mutating = input(false);

  readonly submitSetBudget =
    input.required<
      (payload: SetTokenBudgetPayload) => Promise<{ kind: string; message: string } | void>
    >();
  readonly submitUnlockBudget =
    input.required<(userId: string) => Promise<{ kind: string; message: string } | void>>();

  readonly refreshRequested = output<void>();

  readonly usagePercent = computed(() => {
    const current = this.budget();
    return current ? getBudgetUsagePercent(current) : 0;
  });

  readonly currentUtcPeriod = getCurrentUtcPeriod();

  private readonly setFormEl = viewChild<ElementRef<HTMLFormElement>>('setBudgetFormEl');
  private readonly unlockFormEl = viewChild<ElementRef<HTMLFormElement>>('unlockBudgetFormEl');

  readonly setBudgetModel = signal<SetTokenBudgetFormModel>({
    userId: '',
    period: getCurrentUtcPeriod(),
    maxBudgetTokens: '250000',
  });

  readonly unlockBudgetModel = signal<UnlockBudgetFormModel>({
    userId: '',
  });

  readonly setBudgetForm = form(this.setBudgetModel, setTokenBudgetSchema, {
    submission: {
      action: async (field) => {
        const val = field().value();
        return this.submitSetBudget()({
          userId: val.userId.trim(),
          period: val.period.trim() || null,
          maxBudgetTokens: Number(val.maxBudgetTokens.trim()),
        });
      },
      onInvalid: () => this.focusFirstInvalid(this.setFormEl()),
    },
  });

  readonly unlockBudgetForm = form(this.unlockBudgetModel, unlockBudgetSchema, {
    submission: {
      action: async (field) => {
        return this.submitUnlockBudget()(field().value().userId.trim());
      },
      onInvalid: () => this.focusFirstInvalid(this.unlockFormEl()),
    },
  });

  useMyUserId(): void {
    const id = this.currentUserId();
    if (!id) {
      return;
    }
    this.setBudgetModel.update((m) => ({ ...m, userId: id }));
    this.unlockBudgetModel.set({ userId: id });
  }

  private focusFirstInvalid(el?: ElementRef<HTMLFormElement>): void {
    queueMicrotask(() => {
      const firstInvalid = el?.nativeElement.querySelector<HTMLElement>('[aria-invalid="true"]');
      firstInvalid?.focus();
    });
  }
}
