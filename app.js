const state = {
  repos: [],
  query: "",
  tag: "all",
};

const els = {
  search: document.getElementById("search"),
  filters: document.getElementById("filters"),
  count: document.getElementById("count"),
  featuredGrid: document.getElementById("featured-grid"),
  projectGrid: document.getElementById("project-grid"),
  featuredBlock: document.getElementById("featured-block"),
  empty: document.getElementById("empty"),
};

function formatDate(iso) {
  if (!iso) return "";
  try {
    return new Intl.DateTimeFormat("es-ES", {
      year: "numeric",
      month: "short",
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 7);
  }
}

function matches(repo) {
  const q = state.query.trim().toLowerCase();
  const hay = [
    repo.name,
    repo.title,
    repo.summary,
    repo.language,
    ...(repo.tags || []),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  const queryOk = !q || hay.includes(q);
  const tagOk =
    state.tag === "all" ||
    (repo.tags || []).some((t) => t.toLowerCase() === state.tag) ||
    (repo.language && repo.language.toLowerCase() === state.tag);
  return queryOk && tagOk;
}

function cardHTML(repo, index) {
  const tags = (repo.tags || [])
    .slice(0, 4)
    .map((t) => `<span class="tag">${escapeHTML(t)}</span>`)
    .join("");
  const demo = repo.demoUrl
    ? `<a class="demo-link" href="${escapeAttr(repo.demoUrl)}" target="_blank" rel="noopener noreferrer">Demo</a>`
    : "";
  const lang = repo.language
    ? `<span class="lang">${escapeHTML(repo.language)}</span>`
    : "";

  return `
    <article class="card" style="animation-delay:${Math.min(index, 12) * 40}ms">
      <div class="card-top">
        <h4>${escapeHTML(repo.title || repo.name)}</h4>
        <span class="badge private">Private</span>
      </div>
      <p>${escapeHTML(repo.summary || repo.githubDescription || "Proyecto ICCMU.")}</p>
      <div class="meta">${tags}${lang}<span class="updated">${formatDate(repo.updatedAt)}</span>${demo}</div>
    </article>
  `;
}

function escapeHTML(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function escapeAttr(value) {
  return escapeHTML(value).replaceAll("'", "&#39;");
}

function uniqueTags(repos) {
  const set = new Set();
  for (const repo of repos) {
    for (const tag of repo.tags || []) set.add(tag);
    if (repo.language) set.add(repo.language);
  }
  return [...set].sort((a, b) => a.localeCompare(b, "es"));
}

function renderFilters() {
  const tags = uniqueTags(state.repos);
  const preferred = [
    "Python",
    "HTML",
    "ETL",
    "música",
    "NLP",
    "ontología",
    "Django",
    "FAIR",
    "Jupyter",
  ];
  const ordered = [
    ...preferred.filter((t) => tags.includes(t)),
    ...tags.filter((t) => !preferred.includes(t)),
  ].slice(0, 14);

  els.filters.innerHTML = [
    `<button type="button" class="chip ${state.tag === "all" ? "active" : ""}" data-tag="all">Todos</button>`,
    ...ordered.map(
      (tag) =>
        `<button type="button" class="chip ${state.tag === tag.toLowerCase() ? "active" : ""}" data-tag="${escapeAttr(tag.toLowerCase())}">${escapeHTML(tag)}</button>`
    ),
  ].join("");
}

function render() {
  const filtered = state.repos.filter(matches);
  const featured = filtered.filter((r) => r.featured);
  const rest = filtered.filter((r) => !r.featured);

  els.count.textContent = `${filtered.length} de ${state.repos.length} proyectos`;
  els.featuredGrid.innerHTML = featured.map(cardHTML).join("");
  els.projectGrid.innerHTML = rest.map((r, i) => cardHTML(r, i + featured.length)).join("");
  els.featuredBlock.hidden = featured.length === 0;
  els.empty.hidden = filtered.length > 0;
}

async function init() {
  const response = await fetch("./data/repos.json");
  if (!response.ok) throw new Error("No se pudo cargar data/repos.json");
  state.repos = await response.json();
  state.repos.sort((a, b) => {
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    return String(b.updatedAt).localeCompare(String(a.updatedAt));
  });

  renderFilters();
  render();

  els.search.addEventListener("input", (event) => {
    state.query = event.target.value;
    render();
  });

  els.filters.addEventListener("click", (event) => {
    const button = event.target.closest("[data-tag]");
    if (!button) return;
    state.tag = button.dataset.tag;
    renderFilters();
    render();
  });
}

init().catch((error) => {
  console.error(error);
  els.empty.hidden = false;
  els.empty.textContent = "No se pudo cargar el inventario de proyectos.";
});
