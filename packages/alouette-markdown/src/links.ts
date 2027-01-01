/** What a link does: open a page outside the app, or what the app runs. */
export type MarkdownLink =
  | {
      /** Absent for what is no page: the link is only pressed. */
      href?: string;
      onPress: () => void;
    }
  | { href: string; onPress?: undefined };

/** What an address leads to, `null` to show the text of the link only. */
export type ResolveMarkdownLink = (href: string) => MarkdownLink | null;

export interface FoundMarkdownLink {
  /** Offsets in the text. */
  start: number;
  end: number;
  /** Given to `resolveLink`. */
  href: string;
}

/**
 * The links in a text which are not written as such, in order and without
 * overlap. In a `code`, only one which covers all of it is a link.
 */
export type FindMarkdownLinks = (
  text: string,
  source: "code" | "text",
) => readonly FoundMarkdownLink[];

/** Web pages, and the addresses of the mail and phone apps. */
export const resolveWebLink = (href: string): MarkdownLink | null =>
  /^(?:https?:\/\/|mailto:|tel:)/i.test(href) ? { href } : null;
