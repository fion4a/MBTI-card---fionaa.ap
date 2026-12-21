(function initCardFallback() {
  if (document.body.classList.contains("webgl-ready")) return;

  const cardElement = document.getElementById("cardFallback");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const indicator = document.getElementById("pageIndicator");

  if (!cardElement || typeof PAGES === "undefined") {
    console.error("Kartu cadangan tidak dapat dimuat.");
    return;
  }

  let activeIndex = 0;
  let pointerStartX = null;
  const front = document.createElement("div");
  const back = document.createElement("div");
  front.className = "fallback-face";
  back.className = "fallback-face fallback-face-back";
  cardElement.className = "card-fallback";
  cardElement.setAttribute("aria-live", "polite");

  function makeText(className, value) {
    const element = document.createElement("div");
    element.className = className;
    element.textContent = value;
    return element;
  }

  function render() {
    const item = PAGES[activeIndex];
    cardElement.replaceChildren();
    cardElement.style.setProperty("--card-accent", item.accent);
    cardElement.classList.remove("is-flipped");

    front.replaceChildren(
      makeText("fallback-tag", item.tag),
      makeText("fallback-emblem", item.emblem),
      makeText("fallback-title", item.title),
      makeText("fallback-description", item.description),
      makeText("fallback-footer", item.footer),
      makeText("fallback-hint", "Klik untuk lihat emblem ⇢")
    );
    back.replaceChildren(
      makeText("fallback-emblem", item.emblem),
      makeText("fallback-card-back-title", item.group),
      makeText("fallback-motto", item.motto),
      makeText("fallback-hint", "Klik untuk kembali ⇠")
    );

    const card = document.createElement("article");
    card.className = "fallback-card";
    card.setAttribute("role", "button");
    card.tabIndex = 0;
    card.setAttribute("aria-pressed", "false");
    card.setAttribute("aria-label", `${item.title}, kartu ${activeIndex + 1} dari ${PAGES.length}`);
    card.append(front, back);
    cardElement.appendChild(card);

    indicator.textContent = `${activeIndex + 1} / ${PAGES.length}`;
    prevBtn.disabled = activeIndex === 0;
    nextBtn.disabled = activeIndex === PAGES.length - 1;
  }

  function move(amount) {
    const nextIndex = activeIndex + amount;
    if (nextIndex < 0 || nextIndex >= PAGES.length) return;
    activeIndex = nextIndex;
    render();
  }

  function flip(card) {
    const flipped = card.classList.toggle("is-flipped");
    card.setAttribute("aria-pressed", String(flipped));
  }

  prevBtn.addEventListener("click", () => move(-1));
  nextBtn.addEventListener("click", () => move(1));
  cardElement.addEventListener("click", (event) => {
    const card = event.target.closest(".fallback-card");
    if (card) flip(card);
  });
  cardElement.addEventListener("pointerdown", (event) => {
    pointerStartX = event.clientX;
  });
  cardElement.addEventListener("pointerup", (event) => {
    if (pointerStartX === null) return;
    const delta = event.clientX - pointerStartX;
    pointerStartX = null;
    if (Math.abs(delta) > 60) move(delta < 0 ? 1 : -1);
  });
  cardElement.addEventListener("pointercancel", () => {
    pointerStartX = null;
  });
  cardElement.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      const card = event.target.closest(".fallback-card");
      if (card) {
        event.preventDefault();
        flip(card);
      }
    } else if (event.key === "ArrowLeft") {
      move(-1);
    } else if (event.key === "ArrowRight") {
      move(1);
    }
  });

  render();
})();
