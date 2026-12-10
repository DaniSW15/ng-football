import { ElementRef } from '@angular/core';

/**
 * Enfoca el primer control inválido dentro de un formulario Signal Forms tras un submit fallido.
 */
export function focusFirstInvalidControl(
  formRef?: ElementRef<HTMLFormElement> | HTMLFormElement | null,
): void {
  const host = formRef instanceof ElementRef ? formRef.nativeElement : formRef;
  if (!host) {
    return;
  }
  queueMicrotask(() => {
    const firstInvalid = host.querySelector<HTMLElement>('[aria-invalid="true"]');
    firstInvalid?.focus();
  });
}
