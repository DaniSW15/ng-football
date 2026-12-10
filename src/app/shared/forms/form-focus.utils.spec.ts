import { ElementRef } from '@angular/core';
import { focusFirstInvalidControl } from './form-focus.utils';

describe('focusFirstInvalidControl', () => {
  it('should focus first element matching [aria-invalid="true"] on next microtask', async () => {
    const formEl = document.createElement('form');
    const validInput = document.createElement('input');
    validInput.setAttribute('aria-invalid', 'false');
    const invalidInput = document.createElement('input');
    invalidInput.setAttribute('aria-invalid', 'true');
    const focusSpy = vi.spyOn(invalidInput, 'focus');

    formEl.append(validInput, invalidInput);
    focusFirstInvalidControl(new ElementRef(formEl));

    await Promise.resolve();
    expect(focusSpy).toHaveBeenCalledTimes(1);
  });
});
