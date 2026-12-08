import { useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';

type ValidatableControl = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

function isValidatableControl(element: Element): element is ValidatableControl {
  return element instanceof HTMLInputElement || element instanceof HTMLSelectElement || element instanceof HTMLTextAreaElement;
}

function feedbackTarget(control: ValidatableControl): HTMLElement | null {
  return control.closest<HTMLElement>('.form-group, .form-field, .form-floating, .login-input-group') || control.parentElement;
}

function resolveFieldLabel(control: ValidatableControl, target: HTMLElement | null): string {
  const explicit = control.getAttribute('data-label')?.trim();
  if (explicit) return explicit;

  if (control.id) {
    const forLabel = document.querySelector<HTMLLabelElement>(`label[for="${CSS.escape(control.id)}"]`);
    const text = forLabel?.textContent?.replace(/[*:\u00A0]+/g, ' ').trim();
    if (text) return text;
  }

  const localLabel = target?.querySelector<HTMLElement>('label, .form-label, .login-label');
  const localText = localLabel?.textContent?.replace(/[*:\u00A0]+/g, ' ').trim();
  if (localText) return localText;

  const placeholder = control.getAttribute('placeholder')?.trim();
  if (placeholder) return placeholder;

  return 'This field';
}

function validationText(
  control: ValidatableControl,
  target: HTMLElement | null,
  t: (text: string) => string,
): string {
  const validity = control.validity;
  if (validity.valueMissing) {
    const label = resolveFieldLabel(control, target);
    return label === 'This field' ? t('This field is required.') : `${t(label)} ${t('is required.')}`;
  }
  if (validity.typeMismatch) {
    if (control instanceof HTMLInputElement && control.type === 'email') return t('Enter a valid email address.');
    if (control instanceof HTMLInputElement && control.type === 'url') return t('Enter a valid web address.');
    return t('Enter a value in the required format.');
  }
  if (validity.tooShort) return t('This field is shorter than the minimum length.');
  if (validity.tooLong) return t('This field exceeds the maximum length.');
  if (validity.rangeUnderflow) return t('The value is below the allowed minimum.');
  if (validity.rangeOverflow) return t('The value is above the allowed maximum.');
  if (validity.stepMismatch) return t('Enter a value that matches the allowed increments.');
  if (validity.patternMismatch) return t('Enter a value in the required format.');
  if (validity.badInput) return t('Enter a valid value.');
  return control.validationMessage || t('Check this field.');
}

export default function FormValidation() {
  const { t } = useLanguage();

  useEffect(() => {
    const shouldSkipForm = (form: HTMLFormElement | null) =>
      Boolean(form && form.dataset.noAutoValidation === 'true');

    const clearFeedback = (control: ValidatableControl, target: HTMLElement | null) => {
      control.classList.remove('is-invalid');
      control.classList.remove('is-valid');
      control.removeAttribute('aria-invalid');
      const feedback = target?.querySelector<HTMLElement>(`[data-adminlte-feedback-for="${CSS.escape(control.id)}"]`);
      if (feedback) {
        const describedBy = new Set((control.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean));
        describedBy.delete(feedback.id);
        if (describedBy.size) control.setAttribute('aria-describedby', [...describedBy].join(' '));
        else control.removeAttribute('aria-describedby');
        feedback.remove();
      }
    };

    const paintControl = (control: ValidatableControl, reveal = false) => {
      if (
        shouldSkipForm(control.form)
        || !control.willValidate
        || control.disabled
        || control.type === 'hidden'
        || control.offsetParent === null
      ) {
        return true;
      }
      if (reveal) control.dataset.adminlteValidationTouched = 'true';

      const touched = control.dataset.adminlteValidationTouched === 'true';
      const invalid = !control.validity.valid;
      const target = feedbackTarget(control);
      const id = control.id || `adminlte-field-${Math.random().toString(36).slice(2, 10)}`;
      if (!control.id) control.id = id;
      const feedbackId = `${id}-validation-feedback`;
      let feedback = target?.querySelector<HTMLElement>(`[data-adminlte-feedback-for="${CSS.escape(id)}"]`);

      // Fields with dedicated React validation already render their own feedback.
      const hasDedicatedFeedback = target && Array.from(target.querySelectorAll('.invalid-feedback, .valid-feedback, .field-error'))
        .some(node => !node.hasAttribute('data-adminlte-validation-feedback'));
      if (hasDedicatedFeedback) return true;

      if (invalid && touched) {
        control.classList.add('is-invalid');
        control.classList.remove('is-valid');
        control.setAttribute('aria-invalid', 'true');
        if (target) {
          if (!feedback) {
            feedback = document.createElement('div');
            feedback.dataset.adminlteValidationFeedback = 'true';
            feedback.dataset.adminlteFeedbackFor = id;
            target.append(feedback);
          }
          feedback.className = 'invalid-feedback d-block';
          feedback.id = feedbackId;
          feedback.textContent = validationText(control, target, t);
          const describedBy = new Set((control.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean));
          describedBy.add(feedbackId);
          control.setAttribute('aria-describedby', [...describedBy].join(' '));
        }
        return false;
      }

      clearFeedback(control, target);
      return true;
    };

    const validateForm = (form: HTMLFormElement) => {
      let valid = true;
      let firstInvalid: ValidatableControl | undefined;
      for (const element of Array.from(form.elements)) {
        if (!isValidatableControl(element)) continue;
        if (!paintControl(element, true)) {
          valid = false;
          firstInvalid ||= element;
        }
      }
      if (!valid) {
        firstInvalid?.focus();
        firstInvalid?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }
      return valid;
    };

    const onSubmit = (event: Event) => {
      const form = event.target;
      if (!(form instanceof HTMLFormElement) || shouldSkipForm(form) || validateForm(form)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    const onInput = (event: Event) => {
      if (isValidatableControl(event.target as Element)
        && (event.target as ValidatableControl).dataset.adminlteValidationTouched === 'true') {
        paintControl(event.target as ValidatableControl);
      }
    };
    const onReset = (event: Event) => {
      const form = event.target;
      if (!(form instanceof HTMLFormElement)) return;
      window.setTimeout(() => {
        for (const element of Array.from(form.elements)) {
          if (!isValidatableControl(element)) continue;
          delete element.dataset.adminlteValidationTouched;
          clearFeedback(element, feedbackTarget(element));
        }
      });
    };

    document.addEventListener('submit', onSubmit, true);
    document.addEventListener('input', onInput, true);
    document.addEventListener('change', onInput, true);
    document.addEventListener('reset', onReset, true);
    return () => {
      document.removeEventListener('submit', onSubmit, true);
      document.removeEventListener('input', onInput, true);
      document.removeEventListener('change', onInput, true);
      document.removeEventListener('reset', onReset, true);
    };
  }, [t]);

  return null;
}
