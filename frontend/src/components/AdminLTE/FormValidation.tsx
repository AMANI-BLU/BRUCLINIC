import { useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';

type ValidatableControl = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

function isValidatableControl(element: Element): element is ValidatableControl {
  return element instanceof HTMLInputElement || element instanceof HTMLSelectElement || element instanceof HTMLTextAreaElement;
}

function feedbackTarget(control: ValidatableControl): HTMLElement | null {
  return control.closest<HTMLElement>('.form-group, .form-field, .form-floating') || control.parentElement;
}

function validationText(control: ValidatableControl, t: (text: string) => string): string {
  const validity = control.validity;
  if (validity.valueMissing) return t('This field is required.');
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
      Boolean(form && (form.noValidate || form.classList.contains('login-form') || form.dataset.noAutoValidation === 'true'));

    const paintControl = (control: ValidatableControl, reveal = false) => {
      if (shouldSkipForm(control.form) || !control.willValidate || control.disabled || control.type === 'hidden') return true;
      if (reveal) control.dataset.adminlteValidationTouched = 'true';

      const touched = control.dataset.adminlteValidationTouched === 'true';
      const invalid = !control.validity.valid;
      const uncheckedOptionalChoice = control instanceof HTMLInputElement
        && ['checkbox', 'radio'].includes(control.type) && !control.checked;
      const optionalEmpty = !control.required && (uncheckedOptionalChoice || !control.value.trim());
      const target = feedbackTarget(control);
      const id = control.id || `adminlte-field-${Math.random().toString(36).slice(2, 10)}`;
      if (!control.id) control.id = id;
      const feedbackId = `${id}-validation-feedback`;
      let feedback = target?.querySelector<HTMLElement>(`[data-adminlte-feedback-for="${CSS.escape(id)}"]`);

      // Fields with dedicated React validation already render their own feedback.
      const hasDedicatedFeedback = target && Array.from(target.querySelectorAll('.invalid-feedback, .valid-feedback'))
        .some(node => !node.hasAttribute('data-adminlte-validation-feedback'));
      if (hasDedicatedFeedback) return true;

      if (invalid && touched) {
        control.classList.add('is-invalid');
        control.classList.remove('is-valid');
        control.setAttribute('aria-invalid', 'true');
        if (!hasDedicatedFeedback && target) {
          if (!feedback) {
            feedback = document.createElement('div');
            feedback.dataset.adminlteValidationFeedback = 'true';
            feedback.dataset.adminlteFeedbackFor = id;
            target.append(feedback);
          }
          feedback.className = 'invalid-feedback';
          feedback.id = feedbackId;
          feedback.textContent = validationText(control, t);
          const describedBy = new Set((control.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean));
          describedBy.add(feedbackId);
          control.setAttribute('aria-describedby', [...describedBy].join(' '));
        }
        return false;
      }

      control.classList.remove('is-invalid');
      control.removeAttribute('aria-invalid');
      if (feedback) {
        const describedBy = new Set((control.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean));
        describedBy.delete(feedback.id);
        if (describedBy.size) control.setAttribute('aria-describedby', [...describedBy].join(' '));
        else control.removeAttribute('aria-describedby');
        feedback.remove();
      }

      if (touched && !invalid && !optionalEmpty) {
        control.classList.add('is-valid');
        if (!hasDedicatedFeedback && target) {
          if (!feedback) {
            feedback = document.createElement('div');
            feedback.dataset.adminlteValidationFeedback = 'true';
            feedback.dataset.adminlteFeedbackFor = id;
            target.append(feedback);
          }
          feedback.className = 'valid-feedback';
          feedback.id = feedbackId;
          feedback.textContent = t('Looks good.');
          const describedBy = new Set((control.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean));
          describedBy.add(feedbackId);
          control.setAttribute('aria-describedby', [...describedBy].join(' '));
        }
      } else {
        control.classList.remove('is-valid');
      }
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
    const onBlur = (event: Event) => {
      if (isValidatableControl(event.target as Element)) paintControl(event.target as ValidatableControl, true);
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
          element.classList.remove('is-invalid', 'is-valid');
          element.removeAttribute('aria-invalid');
          const feedback = Array.from(form.querySelectorAll<HTMLElement>('[data-adminlte-validation-feedback]'))
            .find(node => node.dataset.adminlteFeedbackFor === element.id);
          if (feedback) {
            const describedBy = new Set((element.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean));
            describedBy.delete(feedback.id);
            if (describedBy.size) element.setAttribute('aria-describedby', [...describedBy].join(' '));
            else element.removeAttribute('aria-describedby');
            feedback.remove();
          }
        }
      });
    };

    document.addEventListener('submit', onSubmit, true);
    document.addEventListener('focusout', onBlur, true);
    document.addEventListener('input', onInput, true);
    document.addEventListener('change', onInput, true);
    document.addEventListener('reset', onReset, true);
    return () => {
      document.removeEventListener('submit', onSubmit, true);
      document.removeEventListener('focusout', onBlur, true);
      document.removeEventListener('input', onInput, true);
      document.removeEventListener('change', onInput, true);
      document.removeEventListener('reset', onReset, true);
    };
  }, [t]);

  return null;
}
