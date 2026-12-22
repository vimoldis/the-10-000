export const SHARE_LABEL = "Copy link";

/** Copies the link. Returns the line to show afterwards. */
export async function shareLink(url: string, _message: string): Promise<string | null> {
  try {
    await navigator.clipboard.writeText(url);
    return "Link copied";
  } catch {
    return "The link couldn't be copied here";
  }
}
