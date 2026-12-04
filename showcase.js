/**
 * Muestrario CV — ámbitos × etapas (reciente→antiguo) × muestras.
 * Panel AIRAM + ontología (hover↔clic↔plegado de relacionados).
 */

import {
  indexOntology,
  getEntity,
  neighbors,
  relatedSampleIds,
  entitiesForSample,
  findEntitiesByLabel,
} from "./showcase-graph.js";

const els = {
  root: document.getElementById("muestrario"),
  domains: document.getElementById("showcase-domains"),
  timeline: document.getElementById("showcase-timeline"),
  fold: document.getElementById("showcase-fold"),
  foldLabel: document.getElementById("showcase-fold-label"),
  foldTiles: document.getElementById("showcase-fold-tiles"),
  foldClear: document.getElementById("showcase-fold-clear"),
  xpl: document.getElementById("xpl"),
  xbody: document.getElementById("xbody"),
  xnav: document.getElementById("xnav"),
  xq: document.getElementById("xq"),
  xclose: document.getElementById("xclose"),
  xbtn: document.getElementById("xbtn"),
  xpista: document.getElementById("xpista"),
};

let data = null;
let curricula = null;
let graph = null;
/** @type {{ domain: any, stage: any, sample: any } | null} */
let focus = null;
/** Stack of nodes for AIRAM drill-down: [{type, ...}] */
let trail = [];
/** @type {string | null} */
let ontologyFocusId = null;
/** @type {string[]} */
let foldedSampleIds = [];
let hoverTimer = null;

const EDIT_MODE = document.body?.classList.contains("showcase-edit");

window.__showcaseEdit = {
  get data() {
    return data;
  },
  get graph() {
    return graph;
  },
  get EDIT_MODE() {
    return EDIT_MODE;
  },
  findSample,
};
/** Sync triángulo: página · timeline · AIRAM */
const sync = {
  sampleId: null,
  stageId: null,
  year: null,
  /** @type {'hover'|'click'|'timeline'|'scroll'|'airam'|null} */
  source: null,
  /** @type {'preview'|'focus'|'stage'|'year'|null} */
  airamMode: null,
};
let timelineYearLock = null;
let lastAiramKey = null;

function airamKey(mode, id) {
  return `${mode}:${id || ""}`;
}

function stagesForYear(year) {
  const y = Number(year);
  const out = [];
  for (const d of data?.domains || []) {
    for (const st of domainStages(d)) {
      if (Number(st.yearEnd ?? st.yearStart) === y) {
        out.push({ domain: d, stage: st });
      }
    }
  }
  return out;
}

function findStage(stageId) {
  for (const d of data?.domains || []) {
    for (const st of domainStages(d)) {
      if (st.id === stageId) return { domain: d, stage: st };
    }
  }
  return null;
}

function paintSyncUI() {
  document.querySelectorAll(".showcase-tile.is-sync").forEach((el) => el.classList.remove("is-sync"));
  document.querySelectorAll(".showcase-stage.is-sync").forEach((el) => el.classList.remove("is-sync"));
  if (sync.sampleId) document.getElementById(sync.sampleId)?.classList.add("is-sync");
  if (sync.stageId) document.getElementById(sync.stageId)?.classList.add("is-sync");
  if (sync.year != null) setActiveYear(sync.year, { expand: true });
}

/**
 * Actualiza las 3 superficies. AIRAM solo se repinta si cambia la clave.
 * Usa `"sampleId" in opts` (etc.) para poder limpiar con null.
 * @param {{ sampleId?: string|null, stageId?: string|null, year?: number|string|null, source: string, airamMode?: string|null, renderAiram?: boolean }} opts
 */
function syncFocus(opts) {
  const source = opts.source;
  const renderAiram = opts.renderAiram !== false;
  const airamMode = "airamMode" in opts ? opts.airamMode : sync.airamMode;
  const sampleId = "sampleId" in opts ? opts.sampleId : sync.sampleId;
  const stageId = "stageId" in opts ? opts.stageId : sync.stageId;
  const year = "year" in opts ? opts.year : sync.year;

  let nextStage = stageId;
  let nextYear = year;
  if (sampleId) {
    const hit = findSample(sampleId);
    if (hit) {
      focus = hit;
      nextStage = hit.stage.id;
      nextYear = hit.stage.yearEnd ?? hit.stage.yearStart ?? nextYear;
    }
  } else if (stageId) {
    const st = findStage(stageId);
    if (st) {
      focus = { domain: st.domain, stage: st.stage, sample: null };
      nextYear = st.stage.yearEnd ?? st.stage.yearStart ?? nextYear;
    }
  }

  const prevMode = sync.airamMode;
  sync.sampleId = sampleId || null;
  sync.stageId = nextStage || null;
  sync.year = nextYear != null && nextYear !== "" ? Number(nextYear) : null;
  sync.source = source;
  sync.airamMode = airamMode;

  paintSyncUI();

  if (!renderAiram) return;

  /* Misma muestra ya abierta (preview↔focus): no recargar AIRAM */
  if (
    sampleId &&
    !els.xpl?.hidden &&
    (airamMode === "preview" || airamMode === "focus") &&
    (prevMode === "preview" || prevMode === "focus") &&
    lastAiramKey &&
    lastAiramKey.endsWith(`:${sampleId}`)
  ) {
    return;
  }

  const key = airamKey(airamMode, sampleId || stageId || sync.year);
  if (key === lastAiramKey && !els.xpl?.hidden) return;
  lastAiramKey = key;

  if (airamMode === "preview" && sampleId) previewSampleOntology(sampleId, { skipIfSame: false });
  else if (airamMode === "focus" && sampleId) {
    /* showSample se encarga; no doble render aquí */
  } else if (airamMode === "stage" && sync.stageId) showStageInAiram(sync.stageId);
  else if (airamMode === "year" && sync.year != null) showYearInAiram(sync.year);
}

function esc(s) {
  return String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function sortStages(stages) {
  return [...(stages || [])].sort((a, b) => {
    const ye = (b.yearEnd ?? 0) - (a.yearEnd ?? 0);
    if (ye) return ye;
    return (b.yearStart ?? 0) - (a.yearStart ?? 0);
  });
}

function domainStages(domain) {
  if (domain.branches?.length) {
    return domain.branches.flatMap((b) =>
      sortStages(b.stages).map((st) => ({ ...st, branchId: b.id, branchLabel: b.label }))
    );
  }
  return sortStages(domain.stages);
}

function findSample(id) {
  for (const d of data.domains || []) {
    for (const st of domainStages(d)) {
      for (const s of st.samples || []) {
        if (s.id === id) return { domain: d, stage: st, sample: s };
      }
    }
  }
  return null;
}

function findNodeInTree(nodes, id, path = []) {
  for (const n of nodes || []) {
    const next = [...path, n];
    if (n.id === id) return next;
    const hit = findNodeInTree(n.children, id, next);
    if (hit) return hit;
  }
  return null;
}

function resolveSampleTree(sample) {
  if (sample.curriculumId && curricula?.curricula?.[sample.curriculumId]) {
    const cur = curricula.curricula[sample.curriculumId];
    return {
      rootLabel: cur.label,
      meta: cur,
      tree: cur.tree || [],
    };
  }
  return { rootLabel: sample.label, meta: null, tree: sample.tree || [] };
}

function openPanel() {
  if (!els.xpl) return;
  els.xpl.hidden = false;
  document.body.classList.add("xpl-on");
}

function closePanel() {
  if (!els.xpl) return;
  els.xpl.hidden = true;
  document.body.classList.remove("xpl-on");
  trail = [];
  lastAiramKey = null;
  if (els.xbody) delete els.xbody.dataset.airamHtml;
}

function animateBody(html, { force = false } = {}) {
  if (!force && els.xbody.dataset.airamHtml === html) return;
  els.xbody.dataset.airamHtml = html;
  els.xbody.classList.remove("entra");
  void els.xbody.offsetWidth;
  els.xbody.innerHTML = html;
  els.xbody.classList.add("entra");
}

function linksHTML(links) {
  if (!links?.length) return "";
  return `<div class="xacts-links">${links
    .map(
      (l) =>
        `<a class="xopen" href="${esc(l.href)}" ${String(l.href).startsWith("http") ? 'target="_blank" rel="noopener noreferrer"' : ""}>${esc(l.label)}</a>`
    )
    .join("")}</div>`;
}

function badgesHTML(items, cls = "") {
  return (items || [])
    .map((t) => `<span class="xbadge ${cls}">${esc(t)}</span>`)
    .join("");
}

function treeBlockHTML(nodes, { openFirst = true } = {}) {
  if (!nodes?.length) return `<p class="xmeta">Sin nodos en este nivel.</p>`;
  return `<div class="xtemario">${nodes
    .map((n, i) => {
      const count = n.children?.length;
      const open = openFirst && i === 0 ? " open" : "";
      const kids = (n.children || [])
        .map((c) => {
          const code = c.code ? `<b>${esc(c.code)}</b> ` : "";
          const kind = c.kind ? ` <i>${esc(c.kind)}</i>` : "";
          const nested = c.children?.length ? ` <i>${c.children.length}</i>` : "";
          return `<li class="xpal">
            <button type="button" class="xn" data-node="${esc(c.id || c.label)}">${code}${esc(c.label)}${kind}${nested}</button>
          </li>`;
        })
        .join("");
      const selfBtn = n.id
        ? `<button type="button" class="xn mute" data-node="${esc(n.id)}">ver ficha</button>`
        : "";
      return `<details${open}>
        <summary>${esc(n.label)}${count != null ? ` <i>${count}</i>` : ""} ${selfBtn}</summary>
        <ul>${kids}</ul>
      </details>`;
    })
    .join("")}</div>`;
}

function renderNav() {
  if (!els.xnav || !focus) return;
  const crumbs = [];
  crumbs.push(
    `<button type="button" class="xruta" data-nav="domain">${esc(focus.domain.label)}</button>`
  );
  if (focus.stage) {
    crumbs.push(`<span aria-hidden="true">·</span>`);
    crumbs.push(
      `<button type="button" class="xruta" data-nav="stage">${esc(focus.stage.label)}</button>`
    );
  }
  if (focus.sample) {
    crumbs.push(`<span aria-hidden="true">·</span>`);
    crumbs.push(
      `<button type="button" class="xruta" data-nav="sample">${esc(focus.sample.label)}</button>`
    );
  }
  for (const step of trail) {
    crumbs.push(`<span aria-hidden="true">·</span>`);
    crumbs.push(
      `<button type="button" class="xruta" data-nav-node="${esc(step.id)}">${esc(step.label)}</button>`
    );
  }
  const back =
    trail.length > 0
      ? `<button type="button" class="xback" data-nav="back" title="Volver">←</button>`
      : "";
  els.xnav.innerHTML = `${back}${crumbs.join("")}`;
}

function nodeDetailHTML(node, resolved) {
  const kind = node.kind || "nodo";
  const code = node.code ? `<span class="xbadge c">${esc(node.code)}</span>` : "";
  const body = node.body ? `<p class="xres">${esc(node.body)}</p>` : "";
  const childTree = node.children?.length
    ? treeBlockHTML([{ ...node, label: "Contenido", children: node.children }], {
        openFirst: true,
      })
    : `<p class="xmeta">Hoja del árbol — sin hijos. Usa ← o la miga para subir.</p>`;

  return `
    <div class="xent">
      <div class="xhead">
        <b>${esc(node.label)}</b>
        <span class="xbadge">${esc(kind)}</span>
        ${code}
      </div>
      ${
        resolved.meta
          ? `<p class="xmeta">${esc(resolved.meta.norm || "")} · ${esc(resolved.meta.period || "")}</p>`
          : ""
      }
      ${body}
      ${linksHTML(node.links)}
      ${childTree}
    </div>`;
}

function sampleRootHTML(hit, resolved) {
  const { domain, stage, sample } = hit;
  const stack = badgesHTML(sample.stack);
  const curMeta = resolved.meta;
  const headerExtra = curMeta
    ? `<p class="xmeta">${esc(curMeta.level || "")} · ${esc(curMeta.family || "")}${curMeta.hours ? ` · ${esc(curMeta.hours)}` : ""}</p>
       <p class="xmeta">${esc(curMeta.center || "")}</p>
       ${linksHTML([{ label: curMeta.boeId || "BOE", href: curMeta.url }, ...(sample.links || [])].filter((l) => l.href))}`
    : linksHTML(sample.links);

  return `
    <div class="xent xlibro">
      <div class="xhead">
        <span class="xlomo" style="--c:${esc(domain.color || "#1f6f5b")}"></span>
        <b>${esc(resolved.rootLabel || sample.label)}</b>
        <span class="xbadge c">${esc(sample.kind || "muestra")}</span>
      </div>
      <p class="xmeta">${esc(stage.label)} · ${esc(stage.period || "")}</p>
      <p class="xres">${esc(sample.blurb || curMeta?.label || "")}</p>
      <div class="xdescs">${stack}</div>
      ${headerExtra}
      <p class="xmeta">Pulsa un nodo del árbol para profundizar (como en AIRAM terminología).</p>
      ${treeBlockHTML(resolved.tree)}
      ${sample.cap ? `<p class="xmeta">cap: <code>${esc(sample.cap)}</code></p>` : ""}
      ${sample.curriculumId ? `<p class="xmeta">curriculum: <code>${esc(sample.curriculumId)}</code></p>` : ""}
    </div>`;
}

function renderTrailTip() {
  if (els.xpista) {
    els.xpista.textContent = trail.length
      ? "← vuelve · toca un hijo para bajar"
      : "toca un nodo del árbol · currículos FP navegables";
  }
}

function showSample(hit) {
  focus = hit;
  trail = [];
  ontologyFocusId = hit.sample.id;
  const resolved = resolveSampleTree(hit.sample);
  renderNav();
  renderTrailTip();
  let html = sampleRootHTML(hit, resolved);
  if (graph) {
    const edges = entitiesForSample(graph, hit.sample.id);
    const rel = edges
      .map(
        (e) =>
          `<button type="button" class="xn" data-entity="${esc(e.to)}" ${["Protocol", "Concept", "Technology"].includes(e.entity?.type) ? 'data-fold="1"' : ""}>${esc(e.label)} → ${esc(e.entity?.label || e.to)}</button>`
      )
      .join("");
    html += `
      <div class="xent">
        <div class="xhead"><b>Ontología</b><span class="xbadge">hechos</span></div>
        <div class="xtoks">${rel || `<span class="xmeta">Sin hechos</span>`}</div>
        <div class="xacts-links">
          <button type="button" class="xopen" data-entity="${esc(hit.sample.id)}">Ficha entidad</button>
          <button type="button" class="xopen" data-entity="${esc(hit.sample.id)}" data-fold="1">Plegar relacionados</button>
        </div>
      </div>`;
  }
  animateBody(html);
  openPanel();
  lastAiramKey = airamKey("focus", hit.sample.id);
  sync.sampleId = hit.sample.id;
  sync.stageId = hit.stage.id;
  sync.year = Number(hit.stage.yearEnd ?? hit.stage.yearStart) || sync.year;
  sync.source = "click";
  sync.airamMode = "focus";
  paintSyncUI();
  document.querySelectorAll(".showcase-tile.is-pulse").forEach((el) => el.classList.remove("is-pulse"));
  document.getElementById(hit.sample.id)?.classList.add("is-pulse");
}

function showNode(nodeId) {
  if (!focus?.sample) return;
  const resolved = resolveSampleTree(focus.sample);
  const path = findNodeInTree(resolved.tree, nodeId);
  if (!path?.length) return;
  trail = path.map((n) => ({ id: n.id, label: n.label, node: n }));
  const node = path[path.length - 1];
  renderNav();
  renderTrailTip();
  animateBody(nodeDetailHTML(node, resolved));
  openPanel();
}

function navBack() {
  if (!trail.length) {
    if (focus?.sample) showSample(focus);
    return;
  }
  trail = trail.slice(0, -1);
  if (!trail.length) {
    showSample(focus);
    return;
  }
  const node = trail[trail.length - 1].node;
  const resolved = resolveSampleTree(focus.sample);
  renderNav();
  renderTrailTip();
  animateBody(nodeDetailHTML(node, resolved));
}

function entityIdsForSample(sampleId) {
  if (!graph) return [];
  const direct = entitiesForSample(graph, sampleId)
    .map((e) => e.to)
    .filter(Boolean);
  return [sampleId, ...direct];
}

function stageBlockHTML(st) {
  const tiles = (st.samples || [])
    .map((s) => {
      const ents = entityIdsForSample(s.id).join(" ");
      const annotate = EDIT_MODE
        ? ` data-onto-id="${esc(s.id)}" data-onto-surface="tile" title="Doble clic: comentario ontológico"`
        : "";
      return `
        <button type="button" class="showcase-tile${EDIT_MODE ? " is-annotatable" : ""}" data-sample="${esc(s.id)}" data-entities="${esc(ents)}" id="${esc(s.id)}"${annotate}>
          <span class="showcase-kind">${esc(s.kind || "muestra")}</span>
          <span class="showcase-title">${esc(s.label)}</span>
          <span class="showcase-blurb">${esc(s.blurb || "")}</span>
        </button>`;
    })
    .join("");
  const stageAnno = EDIT_MODE
    ? ` data-onto-id="${esc(st.id)}" data-onto-surface="stage" title="Doble clic: comentario ontológico"`
    : "";
  return `
    <div class="showcase-stage${EDIT_MODE ? " is-annotatable" : ""}" id="${esc(st.id)}" data-year-end="${st.yearEnd ?? ""}" data-year-start="${st.yearStart ?? ""}" data-branch="${esc(st.branch || st.branchId || "")}"${stageAnno}>
      <div class="showcase-stage-head">
        <h4>${esc(st.label)}</h4>
        <span class="showcase-years">${esc(st.period || "")}</span>
      </div>
      <p class="showcase-stage-sum">${esc(st.summary || "")}</p>
      <div class="showcase-tiles">${tiles}</div>
    </div>`;
}

function ontologyCardHTML(entityId, { preview = false } = {}) {
  const ent = getEntity(graph, entityId);
  if (!ent) return `<p class="xmeta">Entidad desconocida: ${esc(entityId)}</p>`;
  const edges = neighbors(graph, entityId, { hops: 1 });
  const byProp = new Map();
  for (const e of edges) {
    if (!byProp.has(e.label)) byProp.set(e.label, []);
    byProp.get(e.label).push(e);
  }
  const relBlocks = [...byProp.entries()]
    .map(([label, list]) => {
      const kids = list
        .map((e) => {
          const page =
            e.entity?.type === "Sample" && e.entity.pageId
              ? ` data-sample="${esc(e.entity.pageId)}"`
              : "";
          const entAttr = ` data-entity="${esc(e.to)}"`;
          const kind = e.entity?.type ? ` <i>${esc(e.entity.type)}</i>` : "";
          return `<li class="xpal"><button type="button" class="xn"${entAttr}${page}>${esc(e.entity?.label || e.to)}${kind}</button></li>`;
        })
        .join("");
      return `<details ${preview ? "" : "open"}>
        <summary>${esc(label)} <i>${list.length}</i></summary>
        <ul>${kids}</ul>
      </details>`;
    })
    .join("");

  const pageBtn =
    ent.type === "Sample" && ent.pageId
      ? `<button type="button" class="xopen" data-sample="${esc(ent.pageId)}" data-fold="1">Ver en página · relacionados</button>`
      : `<button type="button" class="xopen" data-entity="${esc(ent.id)}" data-fold="1">Plegar muestras relacionadas</button>`;

  return `
    <div class="xent xlibro" data-entity-card="${esc(ent.id)}">
      <div class="xhead">
        <span class="xlomo" style="--c:var(--acc)"></span>
        <b>${esc(ent.label)}</b>
        <span class="xbadge c">${esc(ent.type)}</span>
      </div>
      <p class="xres">${esc(ent.summary || "")}</p>
      <p class="xmeta"><code>${esc(ent.id)}</code></p>
      <div class="xacts-links">${pageBtn}</div>
      <p class="xmeta">Propiedades ontológicas (1 salto)</p>
      <div class="xtemario">${relBlocks || `<p class="xmeta">Sin relaciones declaradas.</p>`}</div>
    </div>`;
}

function clearFold() {
  foldedSampleIds = [];
  ontologyFocusId = null;
  els.root?.classList.remove("is-folded");
  if (els.fold) els.fold.hidden = true;
  if (els.foldTiles) els.foldTiles.innerHTML = "";
  document.querySelectorAll(".showcase-tile.is-related, .showcase-tile.is-dimmed, .showcase-stage.is-dimmed").forEach((el) => {
    el.classList.remove("is-related", "is-dimmed");
  });
}

function applyFold(seedEntityId) {
  if (!graph || !els.root) return;
  ontologyFocusId = seedEntityId;
  const ids = relatedSampleIds(graph, seedEntityId, { hops: 2 });
  foldedSampleIds = ids;
  els.root.classList.add("is-folded");

  document.querySelectorAll(".showcase-tile[data-sample]").forEach((tile) => {
    const sid = tile.dataset.sample;
    const on = ids.includes(sid);
    tile.classList.toggle("is-related", on);
    tile.classList.toggle("is-dimmed", !on);
  });
  document.querySelectorAll(".showcase-stage").forEach((stage) => {
    const any = [...stage.querySelectorAll(".showcase-tile")].some((t) =>
      t.classList.contains("is-related")
    );
    stage.classList.toggle("is-dimmed", !any);
  });

  const ent = getEntity(graph, seedEntityId);
  if (els.fold) els.fold.hidden = false;
  if (els.foldLabel) {
    els.foldLabel.textContent = ent
      ? `Relacionados con «${ent.label}» (${ids.length} muestras) — ontología showcase`
      : `Relacionados (${ids.length})`;
  }
  if (els.foldTiles) {
    els.foldTiles.innerHTML = ids
      .map((id) => {
        const hit = findSample(id);
        if (!hit) return "";
        const s = hit.sample;
        return `<button type="button" class="showcase-tile is-related" data-sample="${esc(s.id)}">
          <span class="showcase-kind">${esc(hit.stage.branchLabel || hit.domain.label)}</span>
          <span class="showcase-title">${esc(s.label)}</span>
          <span class="showcase-blurb">${esc(s.blurb || "")}</span>
        </button>`;
      })
      .join("");
  }

  const first = ids.map((id) => document.getElementById(id)).find(Boolean);
  first?.scrollIntoView({ behavior: "smooth", block: "center" });
  first?.classList.add("is-pulse");
  setTimeout(() => first?.classList.remove("is-pulse"), 900);
}

function showOntologyEntity(entityId, { fold = false, fromHover = false } = {}) {
  const ent = getEntity(graph, entityId);
  if (!ent) return;
  ontologyFocusId = entityId;
  if (!fromHover) {
    trail = [];
    focus = focus || { domain: data.domains[0], stage: null, sample: null };
    if (ent.type === "Sample" && ent.pageId) {
      const hit = findSample(ent.pageId);
      if (hit) focus = hit;
    }
  }
  if (els.xpista) {
    els.xpista.textContent = fromHover
      ? "hover · relaciones ontológicas"
      : "clic · navega propiedades · pliega la página";
  }
  if (els.xnav) {
    els.xnav.innerHTML = `
      <button type="button" class="xruta" data-nav="onto-root">ontología</button>
      <span aria-hidden="true">·</span>
      <span class="cur">${esc(ent.label)}</span>`;
  }
  animateBody(ontologyCardHTML(entityId, { preview: fromHover }));
  openPanel();
  if (fold) applyFold(entityId);
}

function previewSampleOntology(sampleId, { skipIfSame = true } = {}) {
  if (!graph) return;
  if (
    skipIfSame &&
    sync.sampleId === sampleId &&
    (sync.airamMode === "preview" || sync.airamMode === "focus") &&
    !els.xpl?.hidden
  ) {
    return;
  }
  const hit = findSample(sampleId);
  if (!hit) return;
  focus = hit;
  ontologyFocusId = sampleId;
  const edges = entitiesForSample(graph, sampleId);
  const stack = badgesHTML(hit.sample.stack);
  const rel = edges
    .map(
      (e) =>
        `<button type="button" class="xn" data-entity="${esc(e.to)}">${esc(e.label)} → ${esc(e.entity?.label || e.to)}</button>`
    )
    .join("");
  if (els.xpista) els.xpista.textContent = "hover · quieto no recarga · clic fija";
  if (els.xnav) {
    els.xnav.innerHTML = `
      <button type="button" class="xruta" data-nav="domain">${esc(hit.domain.label)}</button>
      <span>·</span>
      <span class="cur">${esc(hit.sample.label)}</span>`;
  }
  const html = `
    <div class="xent xlibro">
      <div class="xhead">
        <span class="xlomo" style="--c:${esc(hit.domain.color || "#1f6f5b")}"></span>
        <b>${esc(hit.sample.label)}</b>
        <span class="xbadge c">${esc(hit.sample.kind || "muestra")}</span>
      </div>
      <p class="xmeta">${esc(hit.stage.label)} · ${esc(hit.stage.period || "")}</p>
      <p class="xres">${esc(hit.sample.blurb || "")}</p>
      <div class="xdescs">${stack}</div>
      <p class="xmeta">Relaciones (ontología)</p>
      <div class="xtoks">${rel || `<span class="xmeta">Sin hechos aún</span>`}</div>
      <div class="xacts-links">
        <button type="button" class="xopen" data-entity="${esc(sampleId)}">Abrir ficha ontológica</button>
        <button type="button" class="xopen" data-entity="${esc(sampleId)}" data-fold="1">Plegar relacionados</button>
      </div>
      ${hit.sample.curriculumId ? `<p class="xmeta">También tiene currículo BOE — clic en la tile para el árbol completo.</p>` : ""}
    </div>`;
  animateBody(html);
  openPanel();
  lastAiramKey = airamKey("preview", sampleId);
  sync.sampleId = sampleId;
  sync.stageId = hit.stage.id;
  sync.year = hit.stage.yearEnd ?? hit.stage.yearStart ?? sync.year;
  sync.airamMode = "preview";
  paintSyncUI();
}

function showStageInAiram(stageId) {
  const hit = findStage(stageId);
  if (!hit) return;
  const { domain, stage } = hit;
  focus = { domain, stage, sample: null };
  const samples = (stage.samples || [])
    .map(
      (s) =>
        `<li><button type="button" class="xn xlib" data-sample="${esc(s.id)}">${esc(s.label)} <i>${esc(s.kind || "")}</i></button></li>`
    )
    .join("");
  if (els.xpista) els.xpista.textContent = "timeline ↔ etapa · elige una muestra";
  if (els.xnav) {
    els.xnav.innerHTML = `
      <button type="button" class="xruta" data-nav="domain">${esc(domain.label)}</button>
      <span>·</span>
      <span class="cur">${esc(stage.label)}</span>`;
  }
  animateBody(`
    <div class="xent">
      <div class="xhead">
        <b>${esc(stage.label)}</b>
        <span class="xbadge">${esc(stage.period || "")}</span>
        ${stage.branchLabel ? `<span class="xbadge c">${esc(stage.branchLabel)}</span>` : ""}
      </div>
      <p class="xres">${esc(stage.summary || "")}</p>
      <div class="xtemario"><ul>${samples}</ul></div>
    </div>`);
  openPanel();
  lastAiramKey = airamKey("stage", stageId);
}

function showYearInAiram(year) {
  const items = stagesForYear(year);
  if (els.xpista) els.xpista.textContent = "timeline · año sincronizado";
  if (els.xnav) {
    els.xnav.innerHTML = `<span class="cur">${esc(String(year))}</span>`;
  }
  const blocks = items
    .map(({ domain, stage }) => {
      const samples = (stage.samples || [])
        .map(
          (s) =>
            `<li><button type="button" class="xn" data-sample="${esc(s.id)}">${esc(s.label)}</button></li>`
        )
        .join("");
      return `<details open>
        <summary>${esc(stage.label)} <i>${esc(domain.label)}${stage.branchLabel ? " · " + esc(stage.branchLabel) : ""}</i></summary>
        <p class="xmeta">${esc(stage.summary || "")}</p>
        <ul>${samples}</ul>
        <p class="xmeta"><button type="button" class="xn" data-stage="${esc(stage.id)}">Ir a etapa en página</button></p>
      </details>`;
    })
    .join("");
  animateBody(`
    <div class="xent">
      <div class="xhead"><b>${esc(String(year))}</b><span class="xbadge">${items.length} etapas</span></div>
      <p class="xres">Contenidos con yearEnd ${esc(String(year))}. Página, timeline y AIRAM van a la par.</p>
      <div class="xtemario xobj">${blocks || `<p class="xmeta">Sin etapas.</p>`}</div>
    </div>`);
  openPanel();
  lastAiramKey = airamKey("year", year);
}

function renderDomainOverview(domain) {
  focus = { domain, stage: null, sample: null };
  trail = [];
  if (els.xpista) els.xpista.textContent = "elige una etapa (reciente → antiguo) o una muestra";
  renderNav();

  let body;
  if (domain.branches?.length) {
    body = domain.branches
      .map((br) => {
        const stages = sortStages(br.stages)
          .map((st) => {
            const samples = (st.samples || [])
              .map(
                (s) =>
                  `<li><button type="button" class="xn xlib" data-sample="${esc(s.id)}">${esc(s.label)} <i>${esc(s.kind || "")}</i></button></li>`
              )
              .join("");
            return `<details open>
              <summary>${esc(st.label)} <i>${esc(st.period || "")}</i></summary>
              <p class="xmeta">${esc(st.summary || "")}</p>
              <ul>${samples}</ul>
            </details>`;
          })
          .join("");
        return `<div class="xent">
          <div class="xhead"><b>${esc(br.label)}</b><span class="xbadge">${esc(br.kicker || "")}</span></div>
          <p class="xres">${esc(br.summary || "")}</p>
          <div class="xtemario xobj">${stages}</div>
        </div>`;
      })
      .join("");
  } else {
    const stages = sortStages(domain.stages)
      .map((st) => {
        const samples = (st.samples || [])
          .map(
            (s) =>
              `<li><button type="button" class="xn xlib" data-sample="${esc(s.id)}">${esc(s.label)} <i>${esc(s.kind || "")}</i></button></li>`
          )
          .join("");
        return `<details open>
          <summary>${esc(st.label)} <i>${esc(st.period || "")}</i></summary>
          <p class="xmeta">${esc(st.summary || "")}</p>
          <ul>${samples}</ul>
        </details>`;
      })
      .join("");
    body = `<div class="xtemario xobj">${stages}</div>`;
  }

  animateBody(`
    <div class="xent">
      <div class="xhead"><b>${esc(domain.label)}</b></div>
      <p class="xres">${esc(domain.summary || "")}</p>
      ${body}
    </div>`);
  openPanel();
}

function collectYears() {
  const map = new Map();
  for (const d of data.domains || []) {
    for (const st of domainStages(d)) {
      const y = st.yearEnd ?? st.yearStart;
      if (y == null) continue;
      if (!map.has(y)) map.set(y, []);
      map.get(y).push({ domain: d, stage: st });
    }
  }
  return [...map.entries()].sort((a, b) => b[0] - a[0]);
}

function renderTimeline() {
  if (!els.timeline) return;
  const years = collectYears();
  els.timeline.innerHTML = `
    <p class="timeline-kicker">Años</p>
    <ol class="timeline-years">
      ${years
        .map(
          ([y, items]) => `
        <li class="timeline-item" data-year="${y}">
          <button type="button" class="timeline-year" data-year="${y}" aria-expanded="false" aria-label="Ir a ${y}">
            <span class="timeline-dot" aria-hidden="true"></span>
            <span class="timeline-num">${y}</span>
          </button>
          <ul class="timeline-hints">
            ${items
              .slice(0, 4)
              .map(
                (it) =>
                  `<li><button type="button" class="timeline-hint" data-stage="${esc(it.stage.id)}">${esc(it.stage.branchLabel ? `${it.stage.branchLabel} · ` : "")}${esc(it.stage.label)}</button></li>`
              )
              .join("")}
          </ul>
        </li>`
        )
        .join("")}
    </ol>`;
}

function domainCard(domain) {
  let body;
  if (domain.branches?.length) {
    body = `<div class="showcase-branches">
      ${domain.branches
        .map((br) => {
          const brAnno = EDIT_MODE
            ? ` data-onto-id="${esc(br.id)}" data-onto-surface="branch" class="showcase-branch is-annotatable" title="Doble clic: comentario ontológico"`
            : ` class="showcase-branch"`;
          return `
        <section id="${esc(br.id)}" style="--branch:${esc(br.color || domain.color || "var(--accent)")}"${brAnno}>
          <header class="showcase-branch-head">
            <p class="airam-kicker">${esc(br.kicker || "Rama")}</p>
            <h3>${esc(br.label)}</h3>
            <p>${esc(br.summary || "")}</p>
          </header>
          ${sortStages(br.stages).map(stageBlockHTML).join("")}
        </section>`;
        })
        .join("")}
    </div>`;
  } else {
    body = sortStages(domain.stages).map(stageBlockHTML).join("");
  }

  const domAnno = EDIT_MODE
    ? ` data-onto-id="${esc(domain.id)}" data-onto-surface="domain" title="Doble clic: comentario ontológico"`
    : "";
  return `
    <article class="showcase-domain${EDIT_MODE ? " is-annotatable" : ""}" id="${esc(domain.id)}" style="--domain:${esc(domain.color || "var(--accent)")}"${domAnno}>
      <header class="showcase-domain-head">
        <p class="airam-kicker">${esc(domain.kicker || "Ámbito")}</p>
        <h3>${esc(domain.label)}</h3>
        <p>${esc(domain.summary || "")}</p>
        <button type="button" class="btn ghost showcase-open-domain" data-domain="${esc(domain.id)}">Abrir en AIRAM</button>
      </header>
      ${body}
    </article>`;
}

function filterQuery(q) {
  const needle = q.trim().toLowerCase();
  if (!needle || !data) return;
  const hits = [];
  for (const d of data.domains || []) {
    for (const st of d.stages || []) {
      for (const s of st.samples || []) {
        const hay = [s.label, s.blurb, s.kind, ...(s.stack || []), d.label, st.label]
          .join(" ")
          .toLowerCase();
        if (hay.includes(needle)) hits.push(s);
      }
    }
  }
  // also search curricula module labels
  if (curricula?.curricula) {
    for (const cur of Object.values(curricula.curricula)) {
      const walk = (nodes) => {
        for (const n of nodes || []) {
          if ((n.label || "").toLowerCase().includes(needle) || (n.code || "").includes(needle)) {
            hits.push({
              id: `curriculum-node:${n.id}`,
              label: `${cur.label}: ${n.label}`,
              _curriculumId: cur.id,
              _nodeId: n.id,
            });
          }
          walk(n.children);
        }
      };
      walk(cur.tree);
    }
  }

  focus = focus || { domain: data.domains[0], stage: null, sample: null };
  const ontoHits = graph ? findEntitiesByLabel(graph, needle) : [];
  if (els.xnav) els.xnav.innerHTML = `<span class="cur">búsqueda</span>`;
  const sampleLis = hits
    .map((s) => {
      if (s._nodeId) {
        return `<li><button type="button" class="xn xlib" data-curriculum="${esc(s._curriculumId)}" data-node="${esc(s._nodeId)}">${esc(s.label)}</button></li>`;
      }
      return `<li><button type="button" class="xn xlib" data-sample="${esc(s.id)}">${esc(s.label)}</button></li>`;
    })
    .join("");
  const ontoLis = ontoHits
    .slice(0, 12)
    .map(
      (e) =>
        `<li><button type="button" class="xn" data-entity="${esc(e.id)}" data-fold="${e.type === "Protocol" || e.type === "Concept" ? "1" : ""}">${esc(e.label)} <i>${esc(e.type)}</i></button></li>`
    )
    .join("");
  animateBody(
    sampleLis || ontoLis
      ? `<div class="xtemario">
          ${sampleLis ? `<details open><summary>Muestras</summary><ul>${sampleLis}</ul></details>` : ""}
          ${ontoLis ? `<details open><summary>Ontología</summary><ul>${ontoLis}</ul></details>` : ""}
        </div>`
      : `<p class="xmeta">Sin coincidencias.</p>`
  );
  openPanel();
}

function openCurriculumNode(curriculumId, nodeId) {
  let hit = null;
  for (const domain of data.domains || []) {
    for (const stage of domainStages(domain)) {
      for (const sample of stage.samples || []) {
        if (sample.curriculumId === curriculumId) {
          hit = { domain, stage, sample };
          break;
        }
      }
      if (hit) break;
    }
    if (hit) break;
  }
  if (!hit) return;
  showSample(hit);
  if (nodeId) showNode(nodeId);
}

function setActiveYear(year, { expand = true } = {}) {
  const y = Number(year);
  els.timeline?.querySelectorAll(".timeline-item").forEach((li) => {
    const on = Number(li.dataset.year) === y;
    li.classList.toggle("is-active", on);
    if (expand) li.classList.toggle("is-open", on);
    const btn = li.querySelector(".timeline-year");
    if (btn) {
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-expanded", on && expand ? "true" : "false");
    }
  });
}

let stageObserver = null;

function bindObservers() {
  const stages = [...document.querySelectorAll(".showcase-stage[data-year-end]")];
  if (!stages.length || !("IntersectionObserver" in window)) return;
  stageObserver?.disconnect();
  let ticking = null;
  stageObserver = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible?.target?.dataset?.yearEnd) return;
      if (timelineYearLock != null) return;
      const y = visible.target.dataset.yearEnd;
      const stageId = visible.target.id || null;
      clearTimeout(ticking);
      ticking = setTimeout(() => {
        /* Scroll: sincroniza timeline + highlight; no recarga AIRAM si hay muestra fijada */
        const keepSample = sync.airamMode === "focus" || sync.airamMode === "preview";
        syncFocus({
          year: y,
          stageId,
          sampleId: keepSample ? sync.sampleId : null,
          source: "scroll",
          airamMode: keepSample ? sync.airamMode : "year",
          renderAiram: !keepSample && !els.xpl?.hidden && sync.airamMode === "year",
        });
      }, 120);
    },
    { rootMargin: "-35% 0px -45% 0px", threshold: [0.15, 0.4] }
  );
  stages.forEach((el) => stageObserver.observe(el));
}

function handleEntityNavigation(el) {
  const entityId = el.dataset.entity;
  const sampleId = el.dataset.sample;
  const fold = el.dataset.fold === "1";

  if (entityId && fold) {
    showOntologyEntity(entityId, { fold: true });
    return;
  }
  if (sampleId && fold) {
    showOntologyEntity(sampleId, { fold: true });
    const hit = findSample(sampleId);
    if (hit) {
      focus = hit;
      document.getElementById(sampleId)?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    return;
  }
  if (entityId) {
    const ent = getEntity(graph, entityId);
    if (ent?.type === "Sample" && ent.pageId) {
      const hit = findSample(ent.pageId);
      if (hit) {
        showSample(hit);
        document.getElementById(ent.pageId)?.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
    }
    showOntologyEntity(entityId, { fold: false });
    return;
  }
  if (sampleId) {
    const hit = findSample(sampleId);
    if (hit) {
      showSample(hit);
      document.getElementById(sampleId)?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }
}

function bind() {
  els.domains?.addEventListener("click", (ev) => {
    const sampleBtn = ev.target.closest("[data-sample]");
    if (sampleBtn) {
      const hit = findSample(sampleBtn.dataset.sample);
      if (hit) {
        showSample(hit);
        if (ev.metaKey || ev.altKey) applyFold(hit.sample.id);
      }
      return;
    }
    const domBtn = ev.target.closest("[data-domain]");
    if (domBtn) {
      const domain = (data.domains || []).find((d) => d.id === domBtn.dataset.domain);
      if (domain) renderDomainOverview(domain);
    }
  });

  els.domains?.addEventListener("pointerover", (ev) => {
    if (EDIT_MODE && document.getElementById("onto-comment-dialog")?.open) return;
    const tile = ev.target.closest(".showcase-tile[data-sample]");
    if (!tile || !graph) return;
    const from =
      ev.relatedTarget instanceof Element
        ? ev.relatedTarget.closest(".showcase-tile[data-sample]")
        : null;
    if (from === tile) return; /* movimiento dentro del mismo chip */
    clearTimeout(hoverTimer);
    hoverTimer = setTimeout(() => {
      const id = tile.dataset.sample;
      if (
        sync.sampleId === id &&
        !els.xpl?.hidden &&
        (sync.airamMode === "preview" || sync.airamMode === "focus")
      ) {
        paintSyncUI();
        return;
      }
      syncFocus({ sampleId: id, source: "hover", airamMode: "preview" });
    }, 160);
  });

  els.fold?.addEventListener("click", (ev) => {
    const sampleBtn = ev.target.closest("[data-sample]");
    if (sampleBtn) {
      const hit = findSample(sampleBtn.dataset.sample);
      if (hit) {
        showSample(hit);
        document.getElementById(hit.sample.id)?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
  });
  els.foldClear?.addEventListener("click", () => clearFold());

  els.xbody?.addEventListener("click", (ev) => {
    const stageBtn = ev.target.closest("[data-stage]");
    if (stageBtn?.dataset.stage) {
      syncFocus({
        sampleId: null,
        stageId: stageBtn.dataset.stage,
        source: "airam",
        airamMode: "stage",
      });
      document.getElementById(stageBtn.dataset.stage)?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    const navEl = ev.target.closest("[data-entity], button.xopen[data-sample], button.xn[data-sample]");
    if (navEl && (navEl.dataset.entity || navEl.dataset.sample)) {
      handleEntityNavigation(navEl);
      return;
    }
    const curBtn = ev.target.closest("[data-curriculum][data-node]");
    if (curBtn) {
      openCurriculumNode(curBtn.dataset.curriculum, curBtn.dataset.node);
      return;
    }
    const nodeBtn = ev.target.closest("[data-node]");
    if (nodeBtn?.dataset.node) showNode(nodeBtn.dataset.node);
  });

  els.xnav?.addEventListener("click", (ev) => {
    const back = ev.target.closest('[data-nav="back"]');
    if (back) {
      navBack();
      return;
    }
    const nodeCrumb = ev.target.closest("[data-nav-node]");
    if (nodeCrumb) {
      showNode(nodeCrumb.dataset.navNode);
      return;
    }
    const btn = ev.target.closest("[data-nav]");
    if (!btn) return;
    if (btn.dataset.nav === "onto-root") {
      animateBody(`
        <div class="xent">
          <div class="xhead"><b>Ontología del muestrario</b></div>
          <p class="xres">Propiedades: usa, parte de, misma familia, evoluciona hacia, relacionado con…</p>
          <p class="xmeta">Ejemplo: BLE (IoT) ↔ misma familia / evoluciona → MQTT → HTTP (HHDD APIs).</p>
          <div class="xtemario"><ul>
            <li><button type="button" class="xn" data-entity="proto:ble" data-fold="1">BLE · plegar relacionados</button></li>
            <li><button type="button" class="xn" data-entity="proto:http" data-fold="1">HTTP · plegar relacionados</button></li>
            <li><button type="button" class="xn" data-entity="concept:connectivity">Conectividad</button></li>
            <li><button type="button" class="xn" data-entity="concept:knowledge-graph">Grafo / ontología</button></li>
          </ul></div>
        </div>`);
      openPanel();
      return;
    }
    if (!focus) return;
    if (btn.dataset.nav === "domain") renderDomainOverview(focus.domain);
    if (btn.dataset.nav === "stage") renderDomainOverview(focus.domain);
    if (btn.dataset.nav === "sample" && focus.sample) showSample(focus);
  });

  els.timeline?.addEventListener("click", (ev) => {
    const hint = ev.target.closest("[data-stage]");
    if (hint) {
      const stageId = hint.dataset.stage;
      const st = findStage(stageId);
      const y = st ? st.stage.yearEnd ?? st.stage.yearStart : null;
      timelineYearLock = y != null ? Number(y) : Date.now();
      syncFocus({
        sampleId: null,
        stageId,
        year: y,
        source: "timeline",
        airamMode: "stage",
      });
      document.getElementById(stageId)?.scrollIntoView({ behavior: "smooth", block: "start" });
      clearTimeout(els._timelineUnlock);
      els._timelineUnlock = setTimeout(() => {
        timelineYearLock = null;
      }, 900);
      return;
    }
    const yearBtn = ev.target.closest(".timeline-year");
    if (yearBtn) {
      const y = yearBtn.dataset.year;
      const item = yearBtn.closest(".timeline-item");
      const closing = item?.classList.contains("is-open") && item?.classList.contains("is-active");
      timelineYearLock = Number(y);
      if (closing) {
        item.classList.remove("is-open");
        yearBtn.setAttribute("aria-expanded", "false");
        timelineYearLock = null;
        return;
      }
      syncFocus({
        sampleId: null,
        stageId: null,
        year: y,
        source: "timeline",
        airamMode: "year",
      });
      const el = document.querySelector(`.showcase-stage[data-year-end="${y}"]`);
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
      clearTimeout(els._timelineUnlock);
      els._timelineUnlock = setTimeout(() => {
        timelineYearLock = null;
      }, 900);
    }
  });

  els.timeline?.addEventListener("pointerleave", () => {
    /* hints se cierran solo al cambiar de año o segundo clic; no al salir el pointer */
  });

  els.xclose?.addEventListener("click", closePanel);
  els.xbtn?.addEventListener("click", () => {
    if (!data?.domains?.[0]) return;
    if (els.xpl?.hidden) renderDomainOverview(data.domains[0]);
    else closePanel();
  });

  els.xq?.addEventListener("input", (ev) => {
    if (ev.target.value.trim().length >= 2) filterQuery(ev.target.value);
  });
  els.xq?.closest("form")?.addEventListener("submit", (ev) => {
    ev.preventDefault();
    filterQuery(els.xq.value);
  });
}

function normalizeShowcaseOrder(showcase) {
  const domainRank = { "domain:hhdd": 0, "domain:iot": 1 };
  showcase.domains = [...(showcase.domains || [])].sort(
    (a, b) => (domainRank[a.id] ?? 99) - (domainRank[b.id] ?? 99)
  );
  for (const d of showcase.domains) {
    if (d.branches?.length) {
      for (const br of d.branches) br.stages = sortStages(br.stages);
      d.stages = d.branches.flatMap((br) => br.stages);
    } else {
      d.stages = sortStages(d.stages);
    }
  }
  return showcase;
}

async function init() {
  if (!els.domains) return;
  const [showcaseFile, cur, onto] = await Promise.all([
    fetch("./data/showcase.json").then((r) => r.json()),
    fetch("./data/curricula.json").then((r) => r.json()),
    fetch("./data/showcase-ontology.json").then((r) => r.json()),
  ]);
  data = normalizeShowcaseOrder(showcaseFile);
  curricula = cur;
  graph = indexOntology(onto);

  els.domains.innerHTML = (data.domains || []).map(domainCard).join("");
  renderTimeline();
  bind();
  bindObservers();
  document.dispatchEvent(new CustomEvent("showcase:rendered"));

  const hash = location.hash.replace(/^#/, "");
  if (hash.startsWith("sample:")) {
    const hit = findSample(hash);
    if (hit) showSample(hit);
  } else if (hash.startsWith("domain:")) {
    const domain = (data.domains || []).find((d) => d.id === hash);
    if (domain) {
      document.getElementById(hash)?.scrollIntoView({ behavior: "smooth" });
      renderDomainOverview(domain);
    }
  } else if (hash.startsWith("stage:")) {
    document.getElementById(hash)?.scrollIntoView({ behavior: "smooth" });
  }
}

init().catch((err) => {
  console.error(err);
  if (els.domains) els.domains.innerHTML = `<p>No se pudo cargar el muestrario.</p>`;
});
