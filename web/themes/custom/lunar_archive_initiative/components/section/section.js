import { ComponentType, ComponentInstance } from "../../lib/component.js";

// Module-level shared observer — all section instances register here so that
// sections entering the viewport in the same frame are staggered together.
let sharedObserver = null;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function getObserver() {
  if (sharedObserver) return sharedObserver;

  sharedObserver = new IntersectionObserver(
    (entries) => {
      let staggerIndex = 0;
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        setTimeout(() => el.classList.add("lai-entrance-done"), staggerIndex * 60);
        staggerIndex++;
        sharedObserver.unobserve(el);
      });
    },
    { threshold: 0.08 },
  );

  return sharedObserver;
}

class SectionEntrance extends ComponentInstance {
  init() {
    // Opt-out: editor toggled no_animate prop → skip entirely
    if (this.el.classList.contains("lai-no-entrance")) return;

    // Already revealed (e.g., Drupal AJAX re-attach on a visible section)
    if (this.el.classList.contains("lai-entrance-done")) return;

    if (reducedMotion) {
      // Respect prefers-reduced-motion: mark visible immediately, no transition
      this.el.classList.add("lai-entrance-done");
      return;
    }

    this.el.classList.add("lai-entrance");
    getObserver().observe(this.el);
  }

  remove() {
    if (sharedObserver) {
      sharedObserver.unobserve(this.el);
    }
    this.el.classList.remove("lai-entrance");
  }
}

new ComponentType(SectionEntrance, "sectionEntrance", "section.lai-section");
