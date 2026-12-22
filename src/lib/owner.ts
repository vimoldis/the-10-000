// The one Google account that may regenerate shoe photos. Set the owner's Google email here, in lower case.
// While it is empty, nobody can regenerate. Read on the server only: the app asks the server who may.
export const OWNER_EMAIL = "";

/** Whether this verified Google email is the owner's. An empty OWNER_EMAIL matches nobody. */
export function isOwnerEmail(email: string | null | undefined, owner: string = OWNER_EMAIL): boolean {
  const wanted = owner.trim().toLowerCase();
  if (!wanted || !email) return false;
  return email.trim().toLowerCase() === wanted;
}
