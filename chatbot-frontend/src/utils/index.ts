
export function createPageUrl(pageName: string) {
  return '/' + pageName.replace(/ /g, '-');
}

/* ✅ ADD THIS */
export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}