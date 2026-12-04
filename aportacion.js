/**
 * Ficha de aportación científica (IMRaD + CNEAI + CRediT).
 * Persistencia localStorage; export JSON / Markdown.
 */

const STORAGE_KEY = "thygolem.aportaciones.v1";

const FIELD_META = {
  title: { label: "Título", type: "text", required: true },
  subtitle: { label: "Subtítulo", type: "text" },
  type: { label: "Tipo de aportación", type: "type" },
  project: { label: "Proyecto (id ontología)", type: "text", placeholder: "proj:leximus_app" },
  periodStart: { label: "Inicio período", type: "text", placeholder: "2024" },
  periodEnd: { label: "Fin período", type: "text", placeholder: "2026" },
  status: {
    label: "Estado",
    type: "select",
    options: [
      ["draft", "Borrador"],
      ["in_preparation", "En preparación"],
      ["submitted", "Enviado"],
      ["published", "Publicado"],
      ["archived", "Archivado"],
    ],
  },
  authors: { label: "Autores / contribuyentes", type: "textarea", rows: 2 },
  researchQuestion: { label: "Pregunta de investigación", type: "textarea", rows: 3, required: true },
  objectives: { label: "Objetivos", type: "textarea", rows: 4, required: true },
  hypothesis: { label: "Hipótesis (si aplica)", type: "textarea", rows: 2 },
  background: { label: "Contexto", type: "textarea", rows: 3 },
  relatedWork: { label: "Trabajo relacionado", type: "textarea", rows: 3 },
  method: { label: "Método / procedimiento", type: "textarea", rows: 5, required: true },
  materials: { label: "Materiales / corpus / datos", type: "textarea", rows: 3 },
  evaluation: { label: "Evaluación / criterios", type: "textarea", rows: 3 },
  results: { label: "Resultados", type: "textarea", rows: 4, required: true },
  verifiedMetrics: { label: "Métricas verificadas (solo acreditadas)", type: "textarea", rows: 2 },
  discussion: { label: "Discusión", type: "textarea", rows: 3 },
  limitations: { label: "Limitaciones", type: "textarea", rows: 3 },
  futureWork: { label: "Trabajo futuro", type: "textarea", rows: 2 },
  impactNarrative: { label: "Narrativa de impacto (indicios)", type: "textarea", rows: 4, required: true },
  scientificImpact: { label: "Impacto científico", type: "textarea", rows: 2 },
  socialImpact: { label: "Impacto social", type: "textarea", rows: 2 },
  ethics: { label: "Ética / restricciones de publicación", type: "textarea", rows: 2 },
  creditRoles: { label: "Roles CRediT", type: "credit" },
  contributionNote: { label: "Nota de contribución", type: "textarea", rows: 2 },
  repoUrl: { label: "Repositorio / URL", type: "text" },
  doi: { label: "DOI", type: "text", placeholder: "10.xxxx/…" },
  license: { label: "Licencia", type: "text" },
  howToRun: { label: "Cómo reproducir", type: "textarea", rows: 3 },
  artifacts: { label: "Artefactos vinculados", type: "textarea", rows: 2 },
  targetVenue: { label: "Venue objetivo", type: "text" },
  publicationStatus: {
    label: "Estado editorial",
    type: "select",
    options: [
      ["unpublished", "Sin publicar"],
      ["in_preparation", "En preparación"],
      ["submitted", "Enviado"],
      ["accepted", "Aceptado"],
      ["published", "Publicado"],
    ],
  },
  cvnNotes: { label: "Notas para CVN / FECYT", type: "textarea", rows: 2 },
};

const els = {
  list: document.getElementById("ap-list"),
  form: document.getElementById("ap-form"),
  progress: document.getElementById("ap-progress"),
  preview: document.getElementById("ap-preview"),
  sectionNav: document.getElementById("ap-section-nav"),
};

const state = {
  schema: null,
  items: [],
  activeId: null,
  sectionId: "identity",
};

function uid() {
  return `aport-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function loadLocal() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function saveLocal() {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ version: 1, items: state.items, savedAt: new Date().toISOString() })
  );
}

function activeItem() {
  return state.items.find((i) => i.id === state.activeId) || null;
}

function requiredKeys() {
  return Object.entries(FIELD_META)
    .filter(([, m]) => m.required)
    .map(([k]) => k);
}

function completeness(item) {
  if (!item) return 0;
  const keys = requiredKeys();
  const ok = keys.filter((k) => {
    const v = item[k];
    if (Array.isArray(v)) return v.length > 0;
    return String(v || "").trim().length > 0;
  }).length;
  return Math.round((ok / keys.length) * 100);
}

function renderList() {
  els.list.innerHTML = state.items
    .map((item) => {
      const active = item.id === state.activeId ? "active" : "";
      const pct = completeness(item);
      return `
        <button type="button" class="ap-item ${active}" data-id="${item.id}">
          <span class="ap-item-title">${escapeHtml(item.title || "Sin título")}</span>
          <span class="ap-item-meta">${escapeHtml(typeLabel(item.type))} · ${pct}%</span>
        </button>`;
    })
    .join("");

  els.list.querySelectorAll("[data-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activeId = btn.dataset.id;
      state.sectionId = "identity";
      renderAll();
    });
  });
}

function typeLabel(id) {
  return state.schema.types.find((t) => t.id === id)?.label || id;
}

function renderSectionNav() {
  els.sectionNav.innerHTML = state.schema.sections
    .map((s) => {
      const active = s.id === state.sectionId ? "active" : "";
      return `<button type="button" class="ap-sec-chip ${active}" data-sec="${s.id}">${escapeHtml(s.label)}</button>`;
    })
    .join("");
  els.sectionNav.querySelectorAll("[data-sec]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.sectionId = btn.dataset.sec;
      renderForm();
      renderSectionNav();
    });
  });
}

function fieldControl(name, item) {
  const meta = FIELD_META[name];
  if (!meta) return "";
  const val = item[name] ?? "";

  if (meta.type === "textarea") {
    return `<label class="demo-label">${meta.label}
      <textarea class="authoring-input" data-field="${name}" rows="${meta.rows || 3}" ${meta.required ? "required" : ""}>${escapeHtml(val)}</textarea>
    </label>`;
  }
  if (meta.type === "select") {
    const opts = meta.options
      .map(([id, label]) => `<option value="${id}" ${val === id ? "selected" : ""}>${label}</option>`)
      .join("");
    return `<label class="demo-label">${meta.label}<select data-field="${name}">${opts}</select></label>`;
  }
  if (meta.type === "type") {
    const opts = state.schema.types
      .map((t) => `<option value="${t.id}" ${val === t.id ? "selected" : ""}>${t.label}</option>`)
      .join("");
    return `<label class="demo-label">${meta.label}<select data-field="${name}">${opts}</select></label>`;
  }
  if (meta.type === "credit") {
    const selected = new Set(Array.isArray(val) ? val : []);
    const boxes = state.schema.creditRoles
      .map(
        (r) => `
        <label class="ap-check">
          <input type="checkbox" data-credit="${r.id}" ${selected.has(r.id) ? "checked" : ""} />
          ${escapeHtml(r.label)}
        </label>`
      )
      .join("");
    return `<fieldset class="ap-credit"><legend>${meta.label}</legend><div class="ap-credit-grid">${boxes}</div></fieldset>`;
  }
  return `<label class="demo-label">${meta.label}
    <input class="authoring-input" data-field="${name}" type="text" value="${escapeAttr(val)}" placeholder="${escapeAttr(meta.placeholder || "")}" ${meta.required ? "required" : ""} />
  </label>`;
}

function renderForm() {
  const item = activeItem();
  if (!item) {
    els.form.innerHTML = `<p class="cv-norm">Crea o selecciona una aportación.</p>`;
    els.progress.textContent = "";
    return;
  }
  const section = state.schema.sections.find((s) => s.id === state.sectionId) || state.schema.sections[0];
  const pct = completeness(item);
  els.progress.innerHTML = `<span class="status status-compatible">${pct}% campos clave</span>`;

  els.form.innerHTML = `
    <header class="ap-form-head">
      <h2>${escapeHtml(section.label)}</h2>
      <p class="cv-norm">${escapeHtml(section.hint || "")}</p>
    </header>
    <div class="ap-fields">
      ${section.fields.map((f) => fieldControl(f, item)).join("")}
    </div>
    <div class="chip-row ap-form-actions">
      <button type="button" class="btn primary" id="ap-save">Guardar apartado</button>
      <button type="button" class="btn ghost" id="ap-prev" ${prevSection() ? "" : "disabled"}>Anterior</button>
      <button type="button" class="btn ghost" id="ap-next" ${nextSection() ? "" : "disabled"}>Siguiente</button>
    </div>`;

  els.form.querySelector("#ap-save")?.addEventListener("click", () => {
    readFormInto(item);
    item.updatedAt = new Date().toISOString();
    saveLocal();
    renderAll();
  });
  els.form.querySelector("#ap-prev")?.addEventListener("click", () => {
    readFormInto(item);
    const p = prevSection();
    if (p) state.sectionId = p.id;
    saveLocal();
    renderAll();
  });
  els.form.querySelector("#ap-next")?.addEventListener("click", () => {
    readFormInto(item);
    const n = nextSection();
    if (n) state.sectionId = n.id;
    saveLocal();
    renderAll();
  });
}

function prevSection() {
  const idx = state.schema.sections.findIndex((s) => s.id === state.sectionId);
  return idx > 0 ? state.schema.sections[idx - 1] : null;
}

function nextSection() {
  const idx = state.schema.sections.findIndex((s) => s.id === state.sectionId);
  return idx >= 0 && idx < state.schema.sections.length - 1 ? state.schema.sections[idx + 1] : null;
}

function readFormInto(item) {
  els.form.querySelectorAll("[data-field]").forEach((el) => {
    item[el.dataset.field] = el.value;
  });
  const roles = [...els.form.querySelectorAll("[data-credit]:checked")].map((el) => el.dataset.credit);
  if (els.form.querySelector("[data-credit]")) item.creditRoles = roles;
}

function toMarkdown(item) {
  const roles = (item.creditRoles || [])
    .map((id) => state.schema.creditRoles.find((r) => r.id === id)?.label || id)
    .join(", ");
  return `# ${item.title || "Sin título"}

${item.subtitle ? `*${item.subtitle}*\n` : ""}
- **Tipo:** ${typeLabel(item.type)}
- **Proyecto:** ${item.project || "—"}
- **Período:** ${item.periodStart || "?"} – ${item.periodEnd || "?"}
- **Estado:** ${item.status}
- **Autores:** ${item.authors || "—"}

## Pregunta y objetivos
**Pregunta:** ${item.researchQuestion || "—"}

**Objetivos:**
${item.objectives || "—"}

${item.hypothesis ? `**Hipótesis:** ${item.hypothesis}\n` : ""}
## Contexto
${item.background || "—"}

${item.relatedWork ? `### Trabajo relacionado\n${item.relatedWork}\n` : ""}
## Método
${item.method || "—"}

**Materiales:** ${item.materials || "—"}

**Evaluación:** ${item.evaluation || "—"}

## Resultados
${item.results || "—"}

**Métricas verificadas:** ${item.verifiedMetrics || "—"}

## Discusión y límites
${item.discussion || "—"}

**Limitaciones:** ${item.limitations || "—"}

**Futuro:** ${item.futureWork || "—"}

## Indicios de impacto (CNEAI)
${item.impactNarrative || "—"}

- Científico: ${item.scientificImpact || "—"}
- Social: ${item.socialImpact || "—"}
- Ética: ${item.ethics || "—"}

## CRediT
${roles || "—"}

${item.contributionNote || ""}

## Reproducibilidad
- Repo: ${item.repoUrl || "—"}
- DOI: ${item.doi || "—"}
- Licencia: ${item.license || "—"}
- Cómo reproducir: ${item.howToRun || "—"}
- Artefactos: ${item.artifacts || "—"}

## Salida editorial
- Venue: ${item.targetVenue || "—"}
- Estado: ${item.publicationStatus || "—"}
- CVN: ${item.cvnNotes || "—"}

---
*Generado en ThyGolem · ficha de aportación v${state.schema.meta.version}*
`;
}

function renderPreview() {
  const item = activeItem();
  if (!item) {
    els.preview.textContent = "";
    return;
  }
  els.preview.textContent = toMarkdown(item);
}

function renderAll() {
  renderList();
  renderSectionNav();
  renderForm();
  renderPreview();
}

function newItem(fromSeed = null) {
  const base = structuredClone(fromSeed || state.schema.blank);
  base.id = uid();
  base.updatedAt = new Date().toISOString();
  if (!base.title) base.title = "Nueva aportación";
  state.items.unshift(base);
  state.activeId = base.id;
  state.sectionId = "identity";
  saveLocal();
  renderAll();
}

function deleteActive() {
  const item = activeItem();
  if (!item) return;
  if (!confirm(`¿Eliminar «${item.title || "sin título"}»?`)) return;
  state.items = state.items.filter((i) => i.id !== item.id);
  state.activeId = state.items[0]?.id || null;
  saveLocal();
  renderAll();
}

function download(filename, text, mime) {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function slugify(s) {
  return String(s || "aportacion")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

function escapeHtml(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function escapeAttr(s) {
  return escapeHtml(s).replaceAll("'", "&#39;");
}

async function init() {
  const schema = await fetch("./data/aportacion-schema.json").then((r) => r.json());
  state.schema = schema;

  const local = loadLocal();
  if (local?.items?.length) {
    state.items = local.items;
  } else {
    state.items = schema.seed.map((s) => ({
      ...structuredClone(schema.blank),
      ...s,
      id: s.id || uid(),
      updatedAt: new Date().toISOString(),
    }));
    saveLocal();
  }
  state.activeId = state.items[0]?.id || null;

  document.getElementById("ap-new")?.addEventListener("click", () => newItem());
  document.getElementById("ap-seed")?.addEventListener("click", () => {
    const seed = schema.seed[0];
    if (seed) newItem(seed);
  });
  document.getElementById("ap-delete")?.addEventListener("click", deleteActive);
  document.getElementById("ap-export-md")?.addEventListener("click", () => {
    const item = activeItem();
    if (!item) return;
    readFormInto(item);
    saveLocal();
    download(`${slugify(item.title)}.md`, toMarkdown(item), "text/markdown;charset=utf-8");
  });
  document.getElementById("ap-export-json")?.addEventListener("click", () => {
    const item = activeItem();
    if (!item) return;
    readFormInto(item);
    item.updatedAt = new Date().toISOString();
    saveLocal();
    download(
      `${slugify(item.title)}.json`,
      JSON.stringify(item, null, 2),
      "application/json;charset=utf-8"
    );
  });
  document.getElementById("ap-export-all")?.addEventListener("click", () => {
    download(
      "aportaciones-thygolem.json",
      JSON.stringify({ exportedAt: new Date().toISOString(), items: state.items }, null, 2),
      "application/json;charset=utf-8"
    );
  });

  renderAll();
}

init().catch((err) => {
  document.getElementById("ap-form").innerHTML = `<p class="yaml-error">Error: ${escapeHtml(err.message)}</p>`;
});
