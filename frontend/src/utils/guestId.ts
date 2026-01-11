const GUEST_ID_KEY = 'guest_id';

/**
 * Get or create a guest ID (UUID) and store it in localStorage.
 * This ID persists across sessions for guest users.
 */
export function getOrCreateGuestId(): string {
  let guestId = localStorage.getItem(GUEST_ID_KEY);
  
  if (!guestId) {
    // Generate a simple UUID v4
    guestId = generateUUID();
    localStorage.setItem(GUEST_ID_KEY, guestId);
  }
  
  return guestId;
}

/**
 * Generate a UUID v4 string.
 */
function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * Clear the guest ID from localStorage.
 */
export function clearGuestId(): void {
  localStorage.removeItem(GUEST_ID_KEY);
}

