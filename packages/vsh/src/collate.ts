/**
 * Name ordering, in one place because two places disagreed.
 *
 * `ls` sorts its listing and the shell sorts a glob expansion, and both must
 * use the same rule — otherwise `ls` and `ls *` print the same names in two
 * different orders, which is a contradiction on one screen.
 *
 * The rule is the locale's, and the locale ignores punctuation. That is why
 * `.profile` sorts as "profile" and lands after `notes` rather than with the
 * other dotfiles, and why `report10.txt` comes before `report1.txt`: with the
 * dot ignored, the comparison reaches `0` against `t`, and digits sort first.
 * Both look like bugs and are what a real terminal prints.
 */
const COLLATOR = new Intl.Collator('en', { ignorePunctuation: true, sensitivity: 'variant' });

export function compareNames(a: string, b: string): number {
  // A stable tie-break, so two names that collate equally still have an order.
  return COLLATOR.compare(a, b) || (a < b ? -1 : a > b ? 1 : 0);
}
