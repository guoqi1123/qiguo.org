const menuButton = document.querySelector(".menu-button");
const nav = document.querySelector(".site-nav");
const searchButton = document.querySelector(".search-button");
const dialog = document.querySelector(".search-dialog");
const searchForm = dialog.querySelector("form");
const searchInput = searchForm.querySelector("input");
const searchResults = dialog.querySelector(".search-results");
let searchIndex;
let latestSearch = 0;

function closeMenu({ restoreFocus = false } = {}) {
  if (menuButton.getAttribute("aria-expanded") !== "true") return;
  menuButton.setAttribute("aria-expanded", "false");
  if (restoreFocus) menuButton.focus();
}

menuButton.hidden = false;
menuButton.addEventListener("click", () => {
  const expanded = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!expanded));
});
nav.addEventListener("click", (event) => {
  if (event.target.closest("a")) closeMenu();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !dialog.open) closeMenu({ restoreFocus: true });
});
document.addEventListener("click", (event) => {
  if (!nav.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
});

searchButton.hidden = false;
searchButton.addEventListener("click", () => {
  dialog.showModal();
  searchInput.focus();
});
dialog.querySelector(".search-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("close", () => searchButton.focus());

const normalize = (text) => text.replace(/\s+/g, " ").trim();

async function loadSearchPage(link) {
  const url = new URL(link.href);
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Could not load ${url.pathname}`);
  const page = new DOMParser().parseFromString(await response.text(), "text/html");
  const name = normalize(link.textContent);
  const entries = [];

  for (const section of page.querySelectorAll("main > section")) {
    section.querySelectorAll(".heading-link").forEach((anchor) => anchor.remove());
    const heading = section.querySelector("h1, h2, h3, h4")
      || (section.classList.contains("publication-entry") ? section.querySelector("strong") : null);
    const title = heading ? normalize(heading.textContent) : name;
    const body = normalize([...section.querySelectorAll("h1, h2, h3, h4, p, li")]
      .filter((node) => !node.classList.contains("text-spacer") && !node.closest("li li"))
      .map((node) => node.textContent)
      .join(" "));
    if (!body) continue;

    const destination = new URL(url);
    destination.hash = section.id;
    entries.push({ name, title, body, href: destination.href });
  }

  return entries;
}

function readSearchIndex() {
  if (!searchIndex) {
    searchIndex = Promise.allSettled([...nav.querySelectorAll("a")].map(loadSearchPage)).then((results) => {
      const entries = results.flatMap((result) => result.status === "fulfilled" ? result.value : []);
      const incomplete = results.some((result) => result.status === "rejected");
      if (incomplete) searchIndex = undefined;
      return { entries, incomplete };
    });
  }
  return searchIndex;
}

function searchSnippet(body, words) {
  const lower = body.toLowerCase();
  const matches = words.map((word) => lower.indexOf(word)).filter((position) => position >= 0);
  const start = Math.max(0, (matches.length ? Math.min(...matches) : 0) - 48);
  const end = start + 180;
  return (start ? "…" : "") + body.slice(start, end).trim() + (end < body.length ? "…" : "");
}

searchForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const request = ++latestSearch;
  const query = normalize(searchInput.value);
  if (!query) {
    searchResults.textContent = "Enter a search term.";
    return;
  }

  const words = query.toLowerCase().split(" ");
  searchResults.textContent = "Searching…";
  const { entries, incomplete } = await readSearchIndex();
  if (request !== latestSearch) return;

  const matches = entries
    .map((entry) => {
      const headings = `${entry.name} ${entry.title}`.toLowerCase();
      const body = entry.body.toLowerCase();
      const score = words.filter((word) => headings.includes(word)).length;
      return { entry, score, matches: words.every((word) => headings.includes(word) || body.includes(word)) };
    })
    .filter((result) => result.matches)
    .sort((a, b) => b.score - a.score)
    .slice(0, 20);

  if (!matches.length) {
    searchResults.textContent = incomplete ? "Some pages could not be searched. Try again." : "No results found.";
    return;
  }

  const list = document.createElement("ol");
  for (const { entry } of matches) {
    const item = document.createElement("li");
    const link = document.createElement("a");
    const excerpt = document.createElement("p");
    link.href = entry.href;
    link.textContent = entry.name === entry.title ? entry.name : `${entry.name} · ${entry.title}`;
    link.addEventListener("click", () => dialog.close());
    excerpt.textContent = searchSnippet(entry.body, words);
    item.append(link, excerpt);
    list.append(item);
  }
  searchResults.replaceChildren(list);
});

if (navigator.clipboard) {
  for (const link of document.querySelectorAll(".heading-link")) {
    link.addEventListener("click", () => {
      navigator.clipboard.writeText(link.href).catch(() => {});
    });
  }
}
