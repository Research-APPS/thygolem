/**
 * Constelación de nodos ThyGolem — mapa interactivo de proyectos.
 * Layout por familias + aristas de ontology.relations (solo proj↔proj).
 */

import { loadAiramData, labelOf, explain } from "./airam-guide.js";

const FAMILY_TINT = {
  "fam:semantic": "#1f6f5b",
  "fam:music": "#245c6e",
  "fam:ocr_omr": "#c45c26",
  "fam:fair": "#3a4a3f",
  "fam:dh": "#3d6b4f",
  "fam:narrative": "#a34a28",
};

const els = {
  stage: document.getElementById("constellation-stage"),
  svg: document.getElementById("constellation-svg"),
  focus: document.getElementById("constellation-focus"),
  hint: document.getElementById("constellation-hint"),
  airam: document.getElementById("constellation-airam"),
};

const state = {
  ontology: null,
  workflows: null,
  verbs: null,
  nodes: [],
  edges: [],
  selected: null,
  hovered: null,
  width: 0,
  height: 0,
  raf: 0,
  t0: performance.now(),
};

function hash01(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}

function primaryFamily(project) {
  return (project.families && project.families[0]) || "fam:dh";
}

function familyTint(familyId) {
  return FAMILY_TINT[familyId] || "#1f6f5b";
}

function projectEdges(ontology) {
  return (ontology.relations || []).filter((rel) => {
    const a = String(rel.subject || "");
    const b = String(rel.object || "");
    return a.startsWith("proj:") && b.startsWith("proj:");
  });
}

function buildLayout(projects, families, width, height) {
  const cx = width / 2;
  const cy = height / 2;
  const ring = Math.min(width, height) * 0.28;
  const familyCenters = new Map();

  families.forEach((fam, index) => {
    const angle = (Math.PI * 2 * index) / Math.max(families.length, 1) - Math.PI / 2;
    familyCenters.set(fam.id, {
      x: cx + Math.cos(angle) * ring,
      y: cy + Math.sin(angle) * ring * 0.86,
      label: fam.label,
      color: familyTint(fam.id),
    });
  });

  const nodes = projects.map((project) => {
    const famId = primaryFamily(project);
    const hub = familyCenters.get(famId) || { x: cx, y: cy, color: familyTint(famId) };
    const a = hash01(project.id) * Math.PI * 2;
    const r = 42 + hash01(`${project.id}:r`) * 78;
    return {
      id: project.id,
      label: project.label,
      project,
      famId,
      color: hub.color || familyTint(famId),
      x: hub.x + Math.cos(a) * r,
      y: hub.y + Math.sin(a) * r,
      vx: 0,
      vy: 0,
      r:
        project.unificationRole === "proyecto_insignia"
          ? 20
          : project.unificationRole === "capa_transversal"
            ? 16
            : 11,
      phase: hash01(`${project.id}:p`) * Math.PI * 2,
    };
  });

  // Soft separation so labels stay readable.
  for (let iter = 0; iter < 48; iter += 1) {
    for (let i = 0; i < nodes.length; i += 1) {
      for (let j = i + 1; j < nodes.length; j += 1) {
        const a = nodes[i];
        const b = nodes[j];
        let dx = b.x - a.x;
        let dy = b.y - a.y;
        let dist = Math.hypot(dx, dy) || 0.01;
        const min = a.r + b.r + 46;
        if (dist < min) {
          const push = ((min - dist) / dist) * 0.5;
          dx *= push;
          dy *= push;
          a.x -= dx;
          a.y -= dy;
          b.x += dx;
          b.y += dy;
        }
      }
    }
    for (const n of nodes) {
      n.x = Math.min(width - 36, Math.max(36, n.x));
      n.y = Math.min(height - 36, Math.max(36, n.y));
    }
  }

  return { nodes, familyCenters };
}

function relatedProjectIds(ontology, projectId) {
  const out = new Set();
  for (const rel of projectEdges(ontology)) {
    if (rel.subject === projectId) out.add(rel.object);
    if (rel.object === projectId) out.add(rel.subject);
  }
  return [...out];
}

function demoHref(id) {
  return `./demo.html?id=${encodeURIComponent(id)}`;
}

function renderFocus(project) {
  if (!els.focus) return;
  if (!project) {
    els.focus.hidden = true;
    els.focus.innerHTML = "";
    if (els.hint) els.hint.hidden = false;
    if (els.airam) {
      els.airam.hidden = true;
      els.airam.innerHTML = "";
    }
    return;
  }

  if (els.hint) els.hint.hidden = true;
  els.focus.hidden = false;

  const famLabels = (project.families || [])
    .map((id) => state.ontology.concepts?.find((c) => c.id === id)?.label || id)
    .join(" · ");
  const caps = (project.capabilities || [])
    .map((id) => state.ontology.concepts?.find((c) => c.id === id)?.label || id)
    .join(" → ");
  const related = relatedProjectIds(state.ontology, project.id)
    .map((id) => {
      const label = labelOf(state.ontology, state.workflows, id);
      return `<button type="button" class="constel-chip" data-select="${id}">${label}</button>`;
    })
    .join("");

  const roleLabel =
    project.unificationRole === "proyecto_insignia"
      ? "Proyecto insignia"
      : project.unificationRole === "capa_transversal"
        ? "Hilo semántico transversal"
        : famLabels || "Proyecto";
  const caseLink = project.caseStudyUrl
    ? `<a class="btn primary" href="${project.caseStudyUrl}">Caso de estudio</a>`
    : "";
  const localDemo = demoHref(project.id);
  const hasLocalLab = ["proj:chordia", "proj:jazz21", "proj:leximus_app", "proj:iccmu_core", "proj:airam", "proj:mci"].includes(
    project.id
  );
  const primaryDemo = hasLocalLab ? localDemo : project.demoUrl || localDemo;
  const demoLink = `<a class="btn ${project.caseStudyUrl ? "ghost" : "primary"}" href="${primaryDemo}">Abrir demo</a>`;
  const liveLink =
    project.liveDemoUrl && project.liveDemoUrl !== primaryDemo
      ? `<a class="btn ghost" href="${project.liveDemoUrl}" target="_blank" rel="noopener noreferrer">Sitio vivo</a>`
      : "";
  const labsLink =
    project.id === "proj:chordia" || project.id === "proj:jazz21" || project.id === "proj:leximus_app"
      ? `<a class="btn ghost" href="#labs">Labs en CV</a>`
      : "";

  els.focus.innerHTML = `
    <p class="constel-kicker">${roleLabel}</p>
    <h2 class="constel-title">${project.label}</h2>
    <p class="constel-does">${project.does}</p>
    <p class="constel-meta">${caps ? `Ciclo: ${caps}` : ""}</p>
    <div class="constel-actions">
      ${caseLink}
      ${demoLink}
      ${liveLink}
      ${labsLink}
      <a class="btn ghost" href="#cv">Ver formación</a>
      ${related ? `<div class="constel-related">${related}</div>` : ""}
    </div>`;

  if (els.airam && state.verbs) {
    const speech = explain(state.ontology, state.workflows, state.verbs, project.id);
    els.airam.hidden = false;
    els.airam.innerHTML = `
      <div class="airam-bar">
        <div>
          <span class="airam-brand">AIRAM</span>
          <span class="airam-state">Constelación · No LLM</span>
        </div>
      </div>
      <div class="airam-body">
        <p class="airam-kicker">${speech.type || speech.mode}</p>
        <h3 class="airam-title">${speech.title}</h3>
        ${speech.paragraphs.slice(0, 2).map((p) => `<p>${p}</p>`).join("")}
        <a class="airam-more" href="#atlas">Ver en Workflow Explorer</a>
      </div>`;
  }
}

function setSelected(id) {
  state.selected = id;
  const project = (state.ontology.entities || []).find((e) => e.id === id) || null;
  renderFocus(project);
  paint();
}

function paint() {
  if (!els.svg) return;
  const { width, height, nodes, edges, selected, hovered, t0 } = state;
  const t = (performance.now() - t0) / 1000;

  const edgeActive = (edge) =>
    selected && (edge.subject === selected || edge.object === selected);

  const lines = edges
    .map((edge) => {
      const a = nodes.find((n) => n.id === edge.subject);
      const b = nodes.find((n) => n.id === edge.object);
      if (!a || !b) return "";
      const on = edgeActive(edge);
      const dim = selected && !on;
      return `<line
        x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"
        class="constel-edge ${on ? "is-on" : ""} ${dim ? "is-dim" : ""}"
      />`;
    })
    .join("");

  const hubs = [...(state.familyCenters?.entries?.() || [])]
    .map(([id, hub]) => {
      const pulse = 18 + Math.sin(t * 0.7 + hash01(id) * 6) * 2;
      return `
        <g class="constel-hub" transform="translate(${hub.x} ${hub.y})">
          <circle r="${pulse}" fill="${hub.color}" opacity="0.08"></circle>
          <text class="constel-hub-label" text-anchor="middle" dy="4">${hub.label.split(" ")[0]}</text>
        </g>`;
    })
    .join("");

  const dots = nodes
    .map((node) => {
      const driftX = Math.sin(t * 0.55 + node.phase) * 2.2;
      const driftY = Math.cos(t * 0.48 + node.phase) * 2.2;
      const x = node.x + driftX;
      const y = node.y + driftY;
      const isSel = selected === node.id;
      const isHover = hovered === node.id;
      const linked =
        selected &&
        edges.some(
          (e) =>
            (e.subject === selected && e.object === node.id) ||
            (e.object === selected && e.subject === node.id)
        );
      const dim = selected && !isSel && !linked;
      const r = node.r + (isSel || isHover ? 3 : 0);
      return `
        <g class="constel-node ${isSel ? "is-selected" : ""} ${dim ? "is-dim" : ""}"
           transform="translate(${x} ${y})" data-id="${node.id}" tabindex="0" role="button"
           aria-label="${node.label}">
          <circle class="constel-halo" r="${r + 10}" fill="${node.color}"></circle>
          <circle class="constel-core" r="${r}" fill="${node.color}"></circle>
          <text class="constel-label" text-anchor="middle" y="${r + 16}">${node.label}</text>
        </g>`;
    })
    .join("");

  els.svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  els.svg.innerHTML = `
    <defs>
      <radialGradient id="constel-glow" cx="50%" cy="45%" r="55%">
        <stop offset="0%" stop-color="rgba(31,111,91,0.18)" />
        <stop offset="70%" stop-color="rgba(31,111,91,0.04)" />
        <stop offset="100%" stop-color="rgba(31,111,91,0)" />
      </radialGradient>
    </defs>
    <rect width="${width}" height="${height}" fill="url(#constel-glow)"></rect>
    <g class="constel-edges">${lines}</g>
    <g class="constel-hubs">${hubs}</g>
    <g class="constel-nodes">${dots}</g>`;
}

function resize() {
  if (!els.stage || !els.svg) return;
  const rect = els.stage.getBoundingClientRect();
  state.width = Math.max(320, Math.floor(rect.width));
  state.height = Math.max(360, Math.floor(rect.height));
  const projects = state.ontology.entities || [];
  const families = (state.ontology.concepts || []).filter((c) => c.type === "Family");
  const layout = buildLayout(projects, families, state.width, state.height);
  state.nodes = layout.nodes;
  state.familyCenters = layout.familyCenters;
  state.edges = projectEdges(state.ontology);
  paint();
}

function loop() {
  paint();
  state.raf = requestAnimationFrame(loop);
}

function bind() {
  els.svg?.addEventListener("pointermove", (event) => {
    const g = event.target.closest(".constel-node");
    const id = g?.dataset?.id || null;
    if (id !== state.hovered) {
      state.hovered = id;
      paint();
    }
  });

  els.svg?.addEventListener("pointerleave", () => {
    state.hovered = null;
    paint();
  });

  els.svg?.addEventListener("click", (event) => {
    const g = event.target.closest(".constel-node");
    if (!g) {
      setSelected(null);
      return;
    }
    setSelected(g.dataset.id);
  });

  els.svg?.addEventListener("keydown", (event) => {
    const g = event.target.closest(".constel-node");
    if (!g) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setSelected(g.dataset.id);
    }
  });

  els.focus?.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-select]");
    if (btn) setSelected(btn.dataset.select);
  });

  window.addEventListener("resize", () => {
    clearTimeout(state._resizeTimer);
    state._resizeTimer = setTimeout(resize, 120);
  });
}

export async function initConstellation() {
  if (!els.stage || !els.svg) return;
  const { ontology, verbalizations, workflows } = await loadAiramData();
  state.ontology = ontology;
  state.verbs = verbalizations;
  state.workflows = workflows;
  bind();
  resize();
  cancelAnimationFrame(state.raf);
  state.raf = requestAnimationFrame(loop);

  // Deep-link: #constellation? or ?node=proj:airam
  const params = new URLSearchParams(window.location.search);
  const node = params.get("node");
  if (node && node.startsWith("proj:")) setSelected(node);
}

initConstellation().catch((err) => {
  console.error(err);
  if (els.hint) {
    els.hint.textContent = "No se pudo cargar la constelación de proyectos.";
  }
});
