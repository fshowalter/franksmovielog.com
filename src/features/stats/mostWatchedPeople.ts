// Slightly longer than the 300ms panel transition in MostWatchedPeople.astro.
const PIN_DURATION_MS = 400;

let stopPinning: (() => void) | undefined;

/**
 * Opening a person closes the one already open. When that one is higher up the
 * page, everything below it moves up, taking the clicked person off screen.
 * Holds the clicked person in place while the panels animate.
 * @param event - Click event from anywhere in the document
 */
function handleClick(event: MouseEvent): void {
  if (!(event.target instanceof Element)) return;

  const summary = event.target.closest("summary");
  const list = summary?.closest("[data-most-watched-people]");
  if (!summary || !list) return;

  stopPinning?.();

  // Clicks fire before the toggle, so an open panel here is the one closing.
  const isClosing = summary.parentElement?.hasAttribute("open");
  if (isClosing || !list.querySelector("details[open]")) return;

  pinToViewport(summary);
}

/**
 * Scrolls every frame to cancel out any movement of the given element, until
 * the panels finish animating or the user scrolls.
 * @param element - Element to hold in place
 */
function pinToViewport(element: Element): void {
  const controller = new AbortController();
  const { signal } = controller;
  const stop = () => controller.abort();
  const top = element.getBoundingClientRect().top;
  const startTime = performance.now();

  stopPinning = stop;
  globalThis.addEventListener("wheel", stop, { passive: true, signal });
  globalThis.addEventListener("touchmove", stop, { passive: true, signal });

  const pin = () => {
    if (signal.aborted) return;

    const offset = element.getBoundingClientRect().top - top;
    // "instant" overrides the site's smooth scrolling.
    if (offset !== 0) globalThis.scrollBy({ behavior: "instant", top: offset });

    if (performance.now() - startTime < PIN_DURATION_MS) {
      requestAnimationFrame(pin);
    } else {
      stop();
    }
  };

  requestAnimationFrame(pin);
}

document.addEventListener("click", handleClick);
