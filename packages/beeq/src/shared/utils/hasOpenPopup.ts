const POPUP_SELECTOR = 'bq-date-picker, bq-dropdown, bq-select, bq-time-picker';

/**
 * Check if an element contains a BEEQ dropdown, select or picker whose popup is open.
 * Overlays use it to let the popup handle an Escape key press or an outside click first.
 * @param hostElement - The element to search in
 * @returns True if any popup inside the element is open
 */
export const hasOpenPopup = (hostElement: Element): boolean => {
  const popups = hostElement.querySelectorAll<Element & { open?: boolean }>(POPUP_SELECTOR);

  return Array.from(popups).some((popup) => popup.open);
};
