export function notifyActionSuccess(message: string) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('bruclinic:action-success', { detail: message }));
}
