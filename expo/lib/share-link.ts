import { Share } from "react-native";

/** What the share control is called here: phones open their own share sheet, which holds Copy. */
export const SHARE_LABEL = "Share link";

/** Hands the link to the phone's share sheet. Returns the line to show afterwards, or null when nothing needs saying. */
export async function shareLink(url: string, message: string): Promise<string | null> {
  try {
    await Share.share({ message: `${message}\n${url}` });
    return null;
  } catch {
    return "Sharing isn't available here";
  }
}
