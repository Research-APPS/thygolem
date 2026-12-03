/**
 * AIRAM guide for ThyGolem Pages — rule-based verbalization, no LLM.
 * Assembles Spanish explanations from ontology.json + verbalizations.json.
 */

function labelOf(graph, id) {
  if (id === "phil:information-cycle") {
    return "el ciclo captura → estructura → relación → interpretación → experiencia";
  }
  if (id === "graph:thygolem-portfolio") return "el grafo del portfolio ThyGolem";
  const pools = [
    graph.entities,
    graph.modules,
    graph.concepts,
    graph.unificationTargets,
  ];
  for (const pool of pools) {
    const hit = (pool || []).find((e) => e.id === id);
    if (hit) return hit.label;
  }
  return id;
}

function findEntity(graph, id) {
  return (
    (graph.entities || []).find((e) => e.id === id) ||
    (graph.modules || []).find((e) => e.id === id) ||
    (graph.concepts || []).find((e) => e.id === id) ||
    (graph.unificationTargets || []).find((e) => e.id === id) ||
    null
  );
}

function relatedEdges(graph, id) {
  return (graph.relations || []).filter(
    (r) => r.subject === id || r.object === id || (Array.isArray(r.object) && r.object.includes(id))
  );
}

function verbalizeEdge(graph, verbs, edge, focusId) {
  const pred = verbs.predicates[edge.predicate];
  if (!pred) {
    return `${labelOf(graph, edge.subject)} —${edge.predicate}→ ${labelOf(graph, edge.object)}`;
  }
  const forward = edge.subject === focusId;
  const template = forward ? pred.template : pred.inverse || pred.template;
  const s = labelOf(graph, edge.subject);
  const o = Array.isArray(edge.object)
    ? edge.object.map((x) => labelOf(graph, x)).join(", ")
    : labelOf(graph, edge.object);
  return template.replaceAll("{s}", s).replaceAll("{o}", o);
}

function introFor(verbs, entity) {
  if (!entity) return "No hay una ficha verbalizable para este nodo.";
  if (entity.type === "Project") return verbs.entityIntros[entity.id] || entity.does || entity.summary;
  if (entity.type === "Module") return verbs.moduleIntros[entity.id] || entity.does || entity.summary;
  if (entity.type === "Capability") return verbs.capabilityIntros[entity.id] || entity.summary;
  if (entity.type === "Family") return entity.summary;
  if (verbs.unificationIntros?.[entity.id]) return verbs.unificationIntros[entity.id];
  return entity.goal || entity.summary || entity.does || entity.label;
}

function sharedModules(graph, projectId) {
  return (graph.modules || []).filter((m) => (m.sharedBy || []).includes(projectId));
}

function unificationRoutes(graph, focusId) {
  return (graph.unificationTargets || []).filter((u) => {
    const inMods = (u.modules || []).includes(focusId);
    const inProjs = (u.projects || []).includes(focusId);
    const entity = findEntity(graph, focusId);
    const viaModule =
      entity?.type === "Project" &&
      (entity.modules || []).some((mid) => (u.modules || []).includes(mid));
    return inMods || inProjs || viaModule;
  });
}

function cyclePlacement(graph, entity) {
  if (!entity) return [];
  const caps = entity.capabilities || [];
  return caps
    .map((cid) => (graph.concepts || []).find((c) => c.id === cid))
    .filter(Boolean)
    .sort((a, b) => (a.cycleStep || 0) - (b.cycleStep || 0));
}

export function explain(graph, verbs, focusId) {
  const entity = findEntity(graph, focusId);
  const edges = relatedEdges(graph, focusId);
  const lines = [];
  const provenance = [];

  lines.push(introFor(verbs, entity));
  provenance.push({ source: "verbalizations.json", kind: "intro", id: focusId });

  if (entity?.does && entity.type === "Project") {
    lines.push(`En términos operativos: ${entity.does}`);
  }

  if (entity?.inputs?.length || entity?.outputs?.length) {
    const inn = (entity.inputs || []).join(", ") || "—";
    const out = (entity.outputs || []).join(", ") || "—";
    lines.push(`Entradas: ${inn}. Salidas: ${out}.`);
  }

  const cycle = cyclePlacement(graph, entity);
  if (cycle.length) {
    lines.push(
      `En el ciclo ThyGolem participa en: ${cycle.map((c) => c.label).join(" → ")}.`
    );
  }

  const edgeLines = edges.slice(0, 6).map((e) => {
    provenance.push({ source: e.evidence || "ontology.relations", kind: "relation", id: e.id });
    return verbalizeEdge(graph, verbs, e, focusId);
  });
  if (edgeLines.length) {
    lines.push("Relaciones verificadas:");
    lines.push(...edgeLines.map((l) => `• ${l}`));
  }

  if (entity?.type === "Project") {
    const shared = sharedModules(graph, focusId);
    if (shared.length) {
      lines.push(
        `Módulos compartidos con otras apps: ${shared.map((m) => m.label).join(", ")}.`
      );
    }
  }

  const routes = unificationRoutes(graph, focusId);
  if (routes.length) {
    lines.push(
      `Rutas de unificación relevantes: ${routes.map((r) => r.label).join("; ")}.`
    );
  }

  return {
    focusId,
    title: entity?.label || focusId,
    type: entity?.type || "Unknown",
    paragraphs: lines,
    provenance,
    suggestions: routes.map((r) => r.id).concat(
      edges
        .flatMap((e) => [e.subject, e.object])
        .filter((id) => typeof id === "string" && id !== focusId)
    ).slice(0, 8),
  };
}

export async function loadAiramData() {
  const [ontology, verbalizations] = await Promise.all([
    fetch("./data/ontology.json").then((r) => r.json()),
    fetch("./data/verbalizations.json").then((r) => r.json()),
  ]);
  return { ontology, verbalizations };
}

export function mountAiramGuide({ ontology, verbalizations, root, onFocus }) {
  const panel = root;
  let enabled = true;
  let focusId = verbalizations.focusSuggestions?.[0] || "proj:airam";

  function render() {
    if (!enabled) {
      panel.innerHTML = `
        <div class="airam-bar">
          <span class="airam-brand">AIRAM</span>
          <button type="button" class="airam-toggle" data-action="enable">Activar guía</button>
        </div>`;
      return;
    }
    const result = explain(ontology, verbalizations, focusId);
    const suggestions = [...new Set(result.suggestions)]
      .slice(0, 6)
      .map((id) => {
        const e = findEntity(ontology, id);
        return `<button type="button" class="airam-chip" data-focus="${id}">${e?.label || id}</button>`;
      })
      .join("");

    panel.innerHTML = `
      <div class="airam-bar">
        <div>
          <span class="airam-brand">AIRAM</span>
          <span class="airam-state">Semantic guide · No LLM</span>
        </div>
        <button type="button" class="airam-toggle" data-action="disable">Ocultar</button>
      </div>
      <div class="airam-body">
        <p class="airam-kicker">${result.type}</p>
        <h3 class="airam-title">${result.title}</h3>
        ${result.paragraphs.map((p) => `<p>${p}</p>`).join("")}
        <div class="airam-provenance">
          <strong>Procedencia:</strong>
          ${result.provenance
            .slice(0, 4)
            .map((p) => `<code>${p.source}</code>`)
            .join(" ")}
        </div>
        <div class="airam-actions">${suggestions}</div>
      </div>`;
  }

  panel.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-action], [data-focus]");
    if (!btn) return;
    if (btn.dataset.action === "disable") {
      enabled = false;
      render();
      return;
    }
    if (btn.dataset.action === "enable") {
      enabled = true;
      render();
      return;
    }
    if (btn.dataset.focus) {
      focusId = btn.dataset.focus;
      onFocus?.(focusId);
      render();
    }
  });

  return {
    setFocus(id) {
      focusId = id;
      render();
    },
    getFocus: () => focusId,
    render,
  };
}
