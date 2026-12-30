/**
 * Progressive enhancement for Guharo site navigation and policy utility actions.
 */

const header = document.querySelector(".site-header");
const headerInner = header?.querySelector(".header-inner");
const menu = document.getElementById("site-menu");
const menuButton = header?.querySelector(".menu-button");

const supportsPopover = Object.hasOwn(HTMLElement.prototype, "popover");

function initNavigation() {
  if (!header || !headerInner || !menu || !menuButton) return;

  // Keep aria-expanded synced on native popover toggle, or use lightweight fallback.
  if (supportsPopover) {
    menu.addEventListener("toggle", (event) => {
      if (header.classList.contains("is-wide")) return;
      menuButton.setAttribute("aria-expanded", String(event.newState === "open"));
    });
  } else {
    menuButton.addEventListener("click", () => {
      if (header.classList.contains("is-wide")) return;
      const isOpen = menu.classList.toggle(":popover-open");
      menuButton.setAttribute("aria-expanded", String(isOpen));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menu.classList.contains(":popover-open")) {
        menu.classList.remove(":popover-open");
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.focus();
      }
    });
  }

  menu.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");
    if (!link?.hash || link.pathname !== window.location.pathname || header.classList.contains("is-wide")) return;

    if (supportsPopover) {
      menu.hidePopover();
    } else {
      menu.classList.remove(":popover-open");
      menuButton.setAttribute("aria-expanded", "false");
    }
  });

  let lastCollapsedWidth = 0;
  let rafId = 0;
  let measureRafId = 0;

  function syncNavLayout() {
    const wasWide = header.classList.contains("is-wide");
    const currentWidth = headerInner.clientWidth;

    // Avoid thrashing while collapsed unless the header grew.
    if (!wasWide && lastCollapsedWidth > 0 && currentWidth <= lastCollapsedWidth) {
      return;
    }

    const wasOpen =
      !wasWide &&
      (supportsPopover
        ? menu.matches(":popover-open")
        : menu.classList.contains(":popover-open"));

    header.classList.add("is-measuring");
    header.classList.add("is-wide");
    menu.removeAttribute("popover");

    const fitsInline = headerInner.scrollWidth <= headerInner.clientWidth + 1;

    if (fitsInline) {
      lastCollapsedWidth = 0;
      menu.classList.remove(":popover-open");
      menuButton.setAttribute("aria-expanded", "false");
    } else {
      header.classList.remove("is-wide");
      menu.setAttribute("popover", "auto");
      lastCollapsedWidth = currentWidth;

      if (wasOpen) {
        if (supportsPopover) {
          menu.showPopover();
        } else {
          menu.classList.add(":popover-open");
          menuButton.setAttribute("aria-expanded", "true");
        }
      }
    }

    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(() => {
      header.classList.remove("is-measuring");
    });
  }

  function scheduleSync() {
    cancelAnimationFrame(measureRafId);
    measureRafId = requestAnimationFrame(() => {
      syncNavLayout();
    });
  }

  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(() => {
      scheduleSync();
    });
    observer.observe(header);
    observer.observe(menu);
  }

  if (document.fonts?.ready) {
    document.fonts.ready.then(() => {
      lastCollapsedWidth = 0;
      syncNavLayout();
    });
  }

  syncNavLayout();
}

function initCopyButtons() {
  const buttons = document.querySelectorAll("[data-copy-value]");
  const liveStatus = document.getElementById("copy-live-status");

  for (const button of buttons) {
    button.addEventListener("click", async () => {
      const value = button.getAttribute("data-copy-value");
      if (!value) return;

      const labelEl = button.querySelector("[data-copy-label]");
      const originalText = labelEl ? labelEl.textContent : button.textContent;

      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(value);
        } else {
          throw new Error("Clipboard unavailable");
        }

        if (labelEl) {
          labelEl.textContent = "Copied";
        } else {
          button.textContent = "Copied";
        }

        if (liveStatus) {
          liveStatus.textContent = `Copied ${value} to clipboard.`;
        }
      } catch {
        if (liveStatus) {
          liveStatus.textContent = `Copy not permitted. Value: ${value}`;
        }
      }

      window.setTimeout(() => {
        if (labelEl) {
          labelEl.textContent = originalText;
        } else {
          button.textContent = originalText;
        }
      }, 2200);
    });
  }
}

initNavigation();
initCopyButtons();
