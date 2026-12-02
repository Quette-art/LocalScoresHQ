const addWeekdaysToScoreDates = () => {
  const buttons = document.querySelectorAll(".date-scroll .date-btn");
  const year = new Date().getFullYear();

  buttons.forEach((button) => {
    const label = button.textContent?.trim();
    if (!label) return;

    const parsed = new Date(`${label}, ${year}`);
    if (Number.isNaN(parsed.getTime())) return;

    button.dataset.weekday = parsed
      .toLocaleDateString("en-US", { weekday: "short" })
      .toUpperCase();
  });
};

const ensureWeekdayStyles = () => {
  if (document.getElementById("score-date-weekday-styles")) return;

  const style = document.createElement("style");
  style.id = "score-date-weekday-styles";
  style.textContent = `
    .date-scroll .date-btn::before {
      content: attr(data-weekday);
      display: block;
      font-size: 0.72em;
      font-weight: 700;
      line-height: 1;
      letter-spacing: 0.04em;
      margin-bottom: 5px;
      opacity: 0.78;
    }

    .date-scroll .date-btn.active::before {
      opacity: 1;
    }
  `;
  document.head.appendChild(style);
};

let lastCenteredButton = null;

const centerSelectedScoreDate = () => {
  const strip = document.querySelector(".date-scroll");
  const button = strip?.querySelector(".date-btn.active");
  if (!button || button === lastCenteredButton) return;
  lastCenteredButton = button;

  const offset = button.getBoundingClientRect().left - strip.getBoundingClientRect().left;
  strip.scrollTo({
    left: strip.scrollLeft + offset - (strip.clientWidth - button.offsetWidth) / 2,
    behavior: "instant",
  });
};

if (typeof window !== "undefined") {
  ensureWeekdayStyles();
  const updateDates = () => {
    addWeekdaysToScoreDates();
    centerSelectedScoreDate();
  };
  updateDates();
  const observer = new MutationObserver((mutations) => {
    const datesAdded = mutations.some((mutation) =>
      [...mutation.addedNodes].some((node) =>
        node.nodeType === 1 && (
          node.matches(".date-scroll, .date-btn") ||
          node.querySelector(".date-scroll, .date-btn")
        )
      )
    );
    if (datesAdded) updateDates();
    else if (mutations.some((mutation) =>
      mutation.type === "attributes" && mutation.target.matches(".date-scroll .date-btn.active")
    )) centerSelectedScoreDate();
  });

  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["class"],
  });
}
