(() => {
  const year = document.getElementById("year");
  if (year) {
    year.textContent = String(new Date().getFullYear());
  }

  document.querySelectorAll("[data-copy]").forEach((button) => {
    button.addEventListener("click", async () => {
      const value = button.getAttribute("data-copy") || "";
      try {
        await navigator.clipboard.writeText(value);
        const label = button.textContent;
        button.textContent = "Copied";
        button.classList.add("is-copied");
        window.setTimeout(() => {
          button.textContent = label;
          button.classList.remove("is-copied");
        }, 1600);
      } catch {
        button.textContent = "Copy failed";
      }
    });
  });

  const grid = document.getElementById("download-grid");
  const note = document.getElementById("download-note");
  if (!grid) {
    return;
  }

  const fillDownloads = (data) => {
    if (note && data.note) {
      note.textContent = data.note;
    }
    const platforms = data.platforms || {};
    grid.querySelectorAll("[data-platform]").forEach((card) => {
      const key = card.getAttribute("data-platform");
      const entry = platforms[key];
      card.classList.remove("is-loading");
      if (!entry) {
        card.classList.add("is-disabled");
        card.setAttribute("aria-disabled", "true");
        card.removeAttribute("href");
        card.querySelector(".download-meta").textContent = "Not listed yet.";
        return;
      }
      const meta = card.querySelector(".download-meta");
      const strong = card.querySelector("strong");
      if (strong && entry.label) {
        strong.textContent = entry.label;
      }
      if (entry.ready && entry.url) {
        card.classList.remove("is-disabled");
        card.removeAttribute("aria-disabled");
        card.setAttribute("href", entry.url);
        card.setAttribute("download", entry.file || "");
        const version = data.version ? `v${data.version}` : "Download";
        meta.textContent = entry.detail
          ? `${version} · ${entry.detail}`
          : version;
        return;
      }
      card.classList.add("is-disabled");
      card.setAttribute("aria-disabled", "true");
      card.setAttribute("href", "#download");
      card.removeAttribute("download");
      meta.textContent = entry.reason || "Not available yet.";
    });
  };

  fetch("downloads.json", { cache: "no-store" })
    .then((response) => {
      if (!response.ok) {
        throw new Error("downloads.json missing");
      }
      return response.json();
    })
    .then(fillDownloads)
    .catch(() => {
      grid.querySelectorAll("[data-platform]").forEach((card) => {
        card.classList.remove("is-loading");
        card.classList.add("is-disabled");
        card.setAttribute("aria-disabled", "true");
        card.setAttribute("href", "#download");
        card.querySelector(".download-meta").textContent =
          "Downloads are not listed yet.";
      });
    });
})();
