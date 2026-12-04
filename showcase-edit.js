/**
 * Comentarios puntuales sobre la ontología (entidad / clase / propiedad / relación).
 * No reescribe showcase.json. Borrador en localStorage para estudiar después.
 */

const STORE_KEY = "thygolem.onto.comments.v1";
const api = () => window.__showcaseEdit;

/** @typedef {{ id: string, at: string, text: string, target: object, context: object }} OntoComment */

function uid() {
  return `c_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function loadStore() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return { version: 1, updated: null, comments: [] };
    const parsed = JSON.parse(raw);
    return {
      version: 1,
      updated: parsed.updated || null,
      comments: Array.isArray(parsed.comments) ? parsed.comments : [],
    };
  } catch {
    return { version: 1, updated: null, comments: [] };
  }
}

function saveStore(store) {
  store.updated = new Date().toISOString();
  localStorage.setItem(STORE_KEY, JSON.stringify(store));
  return store;
}

let store = loadStore();
/** @type {null | { pageId: string, surface: string, entityId: string }} */
let draftCtx = null;

function setStatus(msg, tone = "") {
  const el = document.getElementById("edit-status");
  if (!el) return;
  el.textContent = msg;
  el.dataset.tone = tone;
}

function entityLabel(id) {
  const g = api()?.graph;
  const e = g?.entities?.get(id);
  return e ? `${e.label} (${e.type})` : id;
}

function targetKey(t) {
  if (!t) return "";
  if (t.kind === "relation") return `relation:${t.from}|${t.prop}|${t.to}`;
  return `${t.kind}:${t.id}`;
}

function commentsForTarget(target) {
  const key = targetKey(target);
  return store.comments.filter((c) => targetKey(c.target) === key);
}

function commentsForPageId(pageId) {
  return store.comments.filter(
    (c) => c.context?.pageId === pageId || c.target?.id === pageId || c.target?.from === pageId
  );
}

function paintBadges() {
  document.querySelectorAll(".onto-badge").forEach((b) => b.remove());
  const counts = new Map();
  for (const c of store.comments) {
    const pid = c.context?.pageId || (c.target?.kind === "entity" ? c.target.id : null);
    if (!pid) continue;
    counts.set(pid, (counts.get(pid) || 0) + 1);
  }
  for (const [id, n] of counts) {
    const el = document.querySelector(`[data-onto-id="${CSS.escape(id)}"]`);
    if (!el) continue;
    const badge = document.createElement("span");
    badge.className = "onto-badge";
    badge.textContent = String(n);
    badge.title = `${n} comentario${n === 1 ? "" : "s"} ontológico${n === 1 ? "" : "s"}`;
    el.appendChild(badge);
  }
  renderRail();
  setStatus(
    store.comments.length
      ? `${store.comments.length} comentario${store.comments.length === 1 ? "" : "s"}`
      : "Sin comentarios aún",
    store.comments.length ? "ok" : ""
  );
}

function fillTargetOptions(entityId) {
  const g = api()?.graph;
  const kindSel = document.getElementById("onto-target-kind");
  const idSel = document.getElementById("onto-target-id");
  const relSel = document.getElementById("onto-target-rel");
  if (!kindSel || !idSel || !relSel) return;

  const ent = g?.entities?.get(entityId);
  const typeName = ent?.type || "Sample";

  idSel.innerHTML = "";
  const addOpt = (sel, value, label) => {
    const o = document.createElement("option");
    o.value = value;
    o.textContent = label;
    sel.appendChild(o);
  };

  /* Entidades: ancla + vecinos 1 salto */
  addOpt(idSel, entityId, entityLabel(entityId));
  if (g) {
    for (const edge of g.adj.get(entityId) || []) {
      if (edge.to === entityId) continue;
      addOpt(idSel, edge.to, `→ ${entityLabel(edge.to)}`);
    }
  }

  /* Clases */
  const types = g?.onto?.types ? Object.keys(g.onto.types) : [typeName];
  /* Propiedades */
  const props = [...(g?.props?.values() || [])];
  /* Relaciones salientes del ancla */
  relSel.innerHTML = "";
  const outs = (g?.adj.get(entityId) || []).filter((e) => e.dir !== "in");
  if (!outs.length) addOpt(relSel, "", "(sin relaciones salientes)");
  for (const e of outs) {
    addOpt(relSel, `${entityId}|${e.prop}|${e.to}`, `${e.label} → ${entityLabel(e.to)}`);
  }

  kindSel.onchange = () => syncTargetPanels(typeName, types, props);
  syncTargetPanels(typeName, types, props);
  kindSel.value = "entity";
  idSel.value = entityId;
}

function syncTargetPanels(anchorType, types, props) {
  const kind = document.getElementById("onto-target-kind")?.value;
  const idWrap = document.getElementById("onto-wrap-id");
  const typeWrap = document.getElementById("onto-wrap-type");
  const propWrap = document.getElementById("onto-wrap-prop");
  const relWrap = document.getElementById("onto-wrap-rel");
  const typeSel = document.getElementById("onto-target-type");
  const propSel = document.getElementById("onto-target-prop");

  [idWrap, typeWrap, propWrap, relWrap].forEach((w) => {
    if (w) w.hidden = true;
  });

  if (kind === "entity" && idWrap) idWrap.hidden = false;
  if (kind === "type" && typeWrap && typeSel) {
    typeWrap.hidden = false;
    typeSel.innerHTML = "";
    for (const t of types) {
      const o = document.createElement("option");
      o.value = t;
      o.textContent = t;
      if (t === anchorType) o.selected = true;
      typeSel.appendChild(o);
    }
  }
  if (kind === "property" && propWrap && propSel) {
    propWrap.hidden = false;
    propSel.innerHTML = "";
    for (const p of props) {
      const o = document.createElement("option");
      o.value = p.id;
      o.textContent = `${p.label} (${p.id})`;
      propSel.appendChild(o);
    }
  }
  if (kind === "relation" && relWrap) relWrap.hidden = false;
}

function currentTargetFromForm() {
  const kind = document.getElementById("onto-target-kind")?.value || "entity";
  if (kind === "entity") {
    return { kind: "entity", id: document.getElementById("onto-target-id")?.value };
  }
  if (kind === "type") {
    return { kind: "type", id: document.getElementById("onto-target-type")?.value };
  }
  if (kind === "property") {
    return { kind: "property", id: document.getElementById("onto-target-prop")?.value };
  }
  if (kind === "relation") {
    const raw = document.getElementById("onto-target-rel")?.value || "";
    const [from, prop, to] = raw.split("|");
    if (!from || !prop || !to) return null;
    return { kind: "relation", id: prop, from, prop, to };
  }
  return null;
}

function openDialog(ctx) {
  draftCtx = ctx;
  const dlg = document.getElementById("onto-comment-dialog");
  const meta = document.getElementById("onto-dialog-meta");
  const text = document.getElementById("onto-comment-text");
  const list = document.getElementById("onto-dialog-existing");
  if (!dlg || !text) return;

  fillTargetOptions(ctx.entityId);
  if (meta) {
    meta.textContent = `${ctx.surface} · ${entityLabel(ctx.entityId)}`;
  }
  text.value = "";
  const existing = commentsForPageId(ctx.pageId);
  if (list) {
    list.innerHTML = existing.length
      ? existing
          .map(
            (c) =>
              `<li><b>${esc(describeTarget(c.target))}</b> — ${esc(c.text)} <time>${esc(c.at.slice(0, 16))}</time></li>`
          )
          .join("")
      : `<li class="muted">Aún no hay notas en este ancla.</li>`;
  }
  if (typeof dlg.showModal === "function") dlg.showModal();
  else dlg.setAttribute("open", "");
  text.focus();
}

function closeDialog() {
  const dlg = document.getElementById("onto-comment-dialog");
  if (!dlg) return;
  if (typeof dlg.close === "function") dlg.close();
  else dlg.removeAttribute("open");
  draftCtx = null;
}

function describeTarget(t) {
  if (!t) return "?";
  if (t.kind === "entity") return `entidad ${entityLabel(t.id)}`;
  if (t.kind === "type") return `clase ${t.id}`;
  if (t.kind === "property") {
    const p = api()?.graph?.props?.get(t.id);
    return `propiedad ${p?.label || t.id}`;
  }
  if (t.kind === "relation") {
    return `relación ${t.from} —${t.prop}→ ${t.to}`;
  }
  return targetKey(t);
}

function esc(s) {
  return String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function saveComment() {
  const text = document.getElementById("onto-comment-text")?.value?.trim();
  if (!text || !draftCtx) {
    setStatus("Escribe un comentario", "err");
    return;
  }
  const target = currentTargetFromForm();
  if (!target?.kind) {
    setStatus("Elige un destino ontológico", "err");
    return;
  }
  /** @type {OntoComment} */
  const comment = {
    id: uid(),
    at: new Date().toISOString(),
    text,
    target,
    context: {
      surface: draftCtx.surface,
      pageId: draftCtx.pageId,
      label: entityLabel(draftCtx.entityId),
    },
  };
  store.comments.push(comment);
  saveStore(store);
  paintBadges();
  closeDialog();
  setStatus("Comentario guardado", "ok");
}

function renderRail() {
  const rail = document.getElementById("onto-comments-rail");
  if (!rail) return;
  if (!store.comments.length) {
    rail.innerHTML = `<p class="muted">Los comentarios irán aquí. Doble clic en un chip, etapa o entidad AIRAM.</p>`;
    return;
  }
  const sorted = [...store.comments].sort((a, b) => (a.at < b.at ? 1 : -1));
  rail.innerHTML = `<ol class="onto-rail-list">${sorted
    .map(
      (c) => `<li data-comment-id="${esc(c.id)}">
        <button type="button" class="onto-rail-item" data-jump="${esc(c.context?.pageId || c.target?.id || "")}">
          <span class="onto-rail-target">${esc(describeTarget(c.target))}</span>
          <span class="onto-rail-text">${esc(c.text)}</span>
          <time>${esc(c.at.slice(0, 16).replace("T", " "))}</time>
        </button>
        <button type="button" class="onto-rail-del" data-del="${esc(c.id)}" title="Eliminar">✕</button>
      </li>`
    )
    .join("")}</ol>`;
}

function exportComments() {
  const payload = {
    ...store,
    exportedAt: new Date().toISOString(),
    note: "Comentarios ontológicos para revisión posterior. No mutan showcase ni la ontología canónica.",
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `onto-comments-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
  setStatus("Comentarios exportados", "ok");
}

function clearAll() {
  if (!store.comments.length) return;
  if (!confirm("¿Borrar todos los comentarios ontológicos locales?")) return;
  store = { version: 1, updated: null, comments: [] };
  localStorage.removeItem(STORE_KEY);
  paintBadges();
  setStatus("Comentarios borrados", "");
}

function resolveDblClickTarget(ev) {
  const airamEnt = ev.target.closest("#xbody [data-entity], #xnav [data-entity]");
  if (airamEnt?.dataset.entity) {
    return {
      pageId: airamEnt.dataset.entity,
      entityId: airamEnt.dataset.entity,
      surface: "airam",
    };
  }
  const tile = ev.target.closest(".showcase-tile[data-onto-id]");
  if (tile) {
    return { pageId: tile.dataset.ontoId, entityId: tile.dataset.ontoId, surface: "tile" };
  }
  const stage = ev.target.closest(".showcase-stage[data-onto-id]");
  if (stage) {
    return { pageId: stage.dataset.ontoId, entityId: stage.dataset.ontoId, surface: "stage" };
  }
  const branch = ev.target.closest(".showcase-branch[data-onto-id]");
  if (branch) {
    return { pageId: branch.dataset.ontoId, entityId: branch.dataset.ontoId, surface: "branch" };
  }
  const domain = ev.target.closest(".showcase-domain[data-onto-id]");
  if (domain) {
    return { pageId: domain.dataset.ontoId, entityId: domain.dataset.ontoId, surface: "domain" };
  }
  return null;
}

function bind() {
  document.addEventListener(
    "dblclick",
    (ev) => {
      const ctx = resolveDblClickTarget(ev);
      if (!ctx) return;
      ev.preventDefault();
      ev.stopPropagation();
      openDialog(ctx);
    },
    true
  );

  document.getElementById("showcase-domains")?.addEventListener(
    "click",
    (ev) => {
      if (ev.detail > 1) {
        ev.preventDefault();
        ev.stopPropagation();
      }
    },
    true
  );

  document.getElementById("onto-comment-save")?.addEventListener("click", (ev) => {
    ev.preventDefault();
    saveComment();
  });
  document.getElementById("onto-comment-cancel")?.addEventListener("click", (ev) => {
    ev.preventDefault();
    closeDialog();
  });
  document.getElementById("edit-export")?.addEventListener("click", exportComments);
  document.getElementById("edit-reset")?.addEventListener("click", clearAll);

  document.getElementById("onto-comments-rail")?.addEventListener("click", (ev) => {
    const del = ev.target.closest("[data-del]");
    if (del) {
      store.comments = store.comments.filter((c) => c.id !== del.dataset.del);
      saveStore(store);
      paintBadges();
      return;
    }
    const jump = ev.target.closest("[data-jump]");
    if (jump?.dataset.jump) {
      document.getElementById(jump.dataset.jump)?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  });

  document.addEventListener("showcase:rendered", paintBadges);
}

if (document.body.classList.contains("showcase-edit")) {
  try {
    localStorage.removeItem("thygolem.showcase.draft.v1"); /* ya no reescribimos textos */
  } catch {
    /* ignore */
  }
  bind();
  paintBadges();
}
