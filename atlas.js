import { loadAiramData, mountAiramGuide, explain } from "./airam-guide.js";

const els = {
  families: document.getElementById("atlas-families"),
  projects: document.getElementById("atlas-projects"),
  modules: document.getElementById("atlas-modules"),
  unifications: document.getElementById("atlas-unifications"),
  detail: document.getElementById("atlas-detail"),
  airamRoot: document.getElementById("airam-guide"),
};

function card(entity, kind) {
  const shared =
    kind === "module" && entity.sharedBy?.length > 1
      ? `<span class="tag">compartido ×${entity.sharedBy.length}</span>`
      : "";
  return `
    <button type="button" class="atlas-card" data-focus="${entity.id}">
      <span class="atlas-card-kicker">${kind}</span>
      <strong>${entity.label}</strong>
      <span class="atlas-card-copy">${entity.does || entity.summary || entity.goal || ""}</span>
      <span class="meta">${shared}</span>
    </button>`;
}

function renderDetail(ontology, verbs, focusId) {
  const result = explain(ontology, verbs, focusId);
  els.detail.innerHTML = `
    <p class="airam-kicker">${result.type}</p>
    <h3>${result.title}</h3>
    ${result.paragraphs.map((p) => `<p>${p}</p>`).join("")}
  `;
  els.detail.hidden = false;
}

function renderLists(ontology) {
  els.families.innerHTML = (ontology.concepts || [])
    .filter((c) => c.type === "Family")
    .map((c) => card(c, "familia"))
    .join("");
  els.projects.innerHTML = (ontology.entities || [])
    .map((e) => card(e, "proyecto"))
    .join("");
  els.modules.innerHTML = (ontology.modules || [])
    .map((m) => card(m, "módulo"))
    .join("");
  els.unifications.innerHTML = (ontology.unificationTargets || [])
    .map((u) => card(u, "unificación"))
    .join("");
}

async function initAtlas() {
  if (!els.projects) return;
  const { ontology, verbalizations } = await loadAiramData();
  renderLists(ontology);

  const guide = mountAiramGuide({
    ontology,
    verbalizations,
    root: els.airamRoot,
    onFocus(id) {
      renderDetail(ontology, verbalizations, id);
      document.getElementById("atlas")?.scrollIntoView({ behavior: "smooth", block: "start" });
    },
  });
  guide.render();
  renderDetail(ontology, verbalizations, guide.getFocus());

  document.querySelector(".atlas")?.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-focus]");
    if (!btn) return;
    guide.setFocus(btn.dataset.focus);
    renderDetail(ontology, verbalizations, btn.dataset.focus);
  });
}

initAtlas().catch((error) => {
  console.error(error);
  if (els.detail) {
    els.detail.hidden = false;
    els.detail.textContent = "No se pudo cargar la ontología del Atlas.";
  }
});
