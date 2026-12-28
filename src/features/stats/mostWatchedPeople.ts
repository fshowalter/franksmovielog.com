// Matches --breakpoint-tablet in tailwind.css.
const accordionQuery = globalThis.matchMedia("(width >= 640px)");

const groupNames = new Map<HTMLDetailsElement, string>();

for (const details of document.querySelectorAll<HTMLDetailsElement>(
  "[data-most-watched-people] details[name]",
)) {
  groupNames.set(details, details.name);
}

/**
 * Details sharing a name close each other. On phones, closing one higher up the
 * page pulls the clicked person off screen, so clear the names there and let
 * several stay open. Restoring the names closes all but one.
 */
function syncAccordion(): void {
  for (const [details, name] of groupNames) {
    details.name = accordionQuery.matches ? name : "";
  }
}

syncAccordion();
accordionQuery.addEventListener("change", syncAccordion);
