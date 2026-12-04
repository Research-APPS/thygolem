/**
 * Página monográfica LEXIMUS — caso de estudio.
 * Datos: data/leximus-case.json. Verbalización por reglas (sin LLM).
 */

import { loadAiramData } from "./airam-guide.js";
import {
  compileYamlAuthoring,
  DEFAULT_ONTOLOGY_YAML,
  DEFAULT_TAXONOMY_YAML,
  renderTreeHtml,
} from "./authoring/yaml-nodes.js";

const STATUS_ES = {
  implemented: "implementado",
  compatible: "compatible",
  proposed: "propuesto",
  mixed: "mixto",
  in_progress: "en curso",
  verified: "verificado",
};

const els = {
  title: document.getElementById("lx-title"),
  tagline: document.getElementById("lx-tagline"),
  summary: document.getElementById("lx-summary"),
  metrics: document.getElementById("lx-metrics"),
  lines: document.getElementById("lx-lines"),
  steps: document.getElementById("lx-steps"),
  airam: document.getElementById("lx-airam"),
  timeline: document.getElementById("lx-timeline"),
  hierarchy: document.getElementById("lx-hierarchy"),
  congress: document.getElementById("lx-congress"),
};

const state = {
  data: null,
  stepId: null,
  airamOn: true,
};

function statusLabel(s) {
  return STATUS_ES[s] || s || "sin clasificar";
}

function statusClass(s) {
  const key = s === "in_progress" ? "compatible" : s === "verified" ? "implemented" : s;
  return `status status-${key || "unknown"}`;
}

function explainStep(step, data) {
  const lines = [
    `Fase «${step.label}» del caso LEXIMUS.`,
    `Estado: ${statusLabel(step.status)}.`,
    data.airamRole,
  ];
  if (step.id === "semantic") {
    lines.push("AIRAM puede verbalizar definiciones y relaciones; no sustituye el pipeline editorial Leximus.");
  }
  if (step.id === "taxonomy") {
    lines.push("La taxonomía JC (126 nodos + ROOT) y el mapeo DLE (99,19 % en Hoja1) son evidencias cuantificadas.");
  }
  if (step.id === "publish") {
    lines.push("IDs persistentes y JSON-LD están diseñados; no presentar como API pública acreditada sin despliegue verificado.");
  }
  return lines;
}

function renderMetrics(metrics) {
  els.metrics.innerHTML = metrics
    .map(
      (m) => `
      <article class="lx-metric">
        <p class="lx-metric-value">${m.value}</p>
        <h3>${m.label}</h3>
        <p class="lx-metric-source">${m.source}</p>
        <span class="${statusClass(m.status)}">${statusLabel(m.status)}</span>
      </article>`
    )
    .join("");
}

function renderLines(lines) {
  els.lines.innerHTML = lines
    .map(
      (line) => `
      <article class="lx-line" data-line="${line.id}">
        <div class="lx-line-top">
          <h3>${line.label}</h3>
          <span class="${statusClass(line.status)}">${statusLabel(line.status)}</span>
        </div>
        <p>${line.competencies}</p>
      </article>`
    )
    .join("");
}

function renderTimeline(items) {
  els.timeline.innerHTML = items
    .map(
      (t) => `
      <li>
        <span class="lx-when">${t.when}</span>
        <span>${t.label}</span>
        <span class="${statusClass(t.status)}">${statusLabel(t.status)}</span>
      </li>`
    )
    .join("");
}

function renderHierarchy(h) {
  const blocks = [
    ["Proyecto insignia", h.flagship],
    ["Motor semántico transversal", h.transversal],
    ["Infraestructura científica", h.infrastructure],
    ["Especialización musical", (h.specialization || []).join(", ")],
    ["Transferencia DH", (h.transfer || []).join(", ")],
    ["Experimentación", (h.experimentation || []).join(", ")],
  ];
  els.hierarchy.innerHTML = blocks
    .map(
      ([label, value]) => `
      <div class="lx-hier-card">
        <p class="lx-hier-label">${label}</p>
        <p class="lx-hier-value"><code>${value}</code></p>
      </div>`
    )
    .join("");
}

function renderSteps() {
  const steps = state.data.workflowSteps || [];
  if (!state.stepId) state.stepId = steps[0]?.id || null;
  els.steps.innerHTML = steps
    .map((step) => {
      const active = step.id === state.stepId ? "active" : "";
      return `
        <button type="button" class="lx-step ${active}" data-step="${step.id}">
          <span class="${statusClass(step.status)}"></span>
          <span>${step.label}</span>
        </button>`;
    })
    .join("");

  els.steps.querySelectorAll("[data-step]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.stepId = btn.getAttribute("data-step");
      renderSteps();
      renderAiram();
    });
  });
}

function renderAiram() {
  if (!state.airamOn) {
    els.airam.hidden = true;
    return;
  }
  const step = (state.data.workflowSteps || []).find((s) => s.id === state.stepId);
  if (!step) {
    els.airam.hidden = true;
    return;
  }
  els.airam.hidden = false;
  const lines = explainStep(step, state.data);
  els.airam.innerHTML = `
    <div class="airam-head">
      <strong>AIRAM</strong>
      <span class="airam-badge">Sin LLM</span>
      <button type="button" class="airam-toggle" id="lx-airam-off">Ocultar</button>
    </div>
    <ul class="airam-lines">${lines.map((l) => `<li>${l}</li>`).join("")}</ul>`;
  document.getElementById("lx-airam-off")?.addEventListener("click", () => {
    state.airamOn = false;
    renderAiram();
  });
}

async function main() {
  const res = await fetch("./data/leximus-case.json");
  state.data = await res.json();
  const project = state.data.project || {};
  els.title.textContent = project.label || "LEXIMUS";
  els.tagline.textContent = project.tagline || "";
  els.summary.textContent = project.summary || "";

  renderMetrics(state.data.metrics || []);
  renderLines(state.data.lines || []);
  renderTimeline(state.data.timeline || []);
  renderHierarchy(state.data.hierarchy || {});
  renderSteps();
  renderAiram();

  const c = state.data.congress;
  if (c) {
    els.congress.innerHTML = `<strong>${c.label}</strong> — ${c.title}. Contribución: ${c.contribution}.`;
  }

  bindYamlAuthoring();

  // Warm AIRAM shared data for future cross-links (constellation / atlas).
  try {
    await loadAiramData();
  } catch {
    /* optional */
  }
}

function bindYamlAuthoring() {
  const input = document.getElementById("lx-yaml-input");
  const tree = document.getElementById("lx-yaml-tree");
  const graph = document.getElementById("lx-yaml-graph");
  const err = document.getElementById("lx-yaml-error");
  if (!input || !tree || !graph) return;

  const paint = () => {
    try {
      const compiled = compileYamlAuthoring(input.value);
      err.hidden = true;
      tree.innerHTML = `
        <p class="cv-norm">${compiled.stats.nodes} nodos · ${compiled.stats.edges} aristas</p>
        ${renderTreeHtml(compiled.taxonomy)}`;
      graph.textContent = JSON.stringify(
        { graph: compiled.graph, taxonomy: compiled.taxonomy },
        null,
        2
      );
    } catch (e) {
      err.hidden = false;
      err.textContent = e.message || String(e);
      tree.innerHTML = "";
      graph.textContent = "";
    }
  };

  document.getElementById("lx-yaml-tax")?.addEventListener("click", () => {
    input.value = DEFAULT_TAXONOMY_YAML;
    paint();
  });
  document.getElementById("lx-yaml-ont")?.addEventListener("click", () => {
    input.value = DEFAULT_ONTOLOGY_YAML;
    paint();
  });
  document.getElementById("lx-yaml-run")?.addEventListener("click", paint);
  input.value = DEFAULT_TAXONOMY_YAML;
  paint();
}

main().catch((err) => {
  els.summary.textContent = `No se pudo cargar el caso Leximus: ${err.message}`;
});
