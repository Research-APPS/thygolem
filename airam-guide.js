/**
 * AIRAM process guide — rule-based verbalization of workflows/steps.
 * Does not repeat static inventory blurbs; explains transformations.
 */

const STATUS_LABEL = {
  implemented: "implementado",
  compatible: "compatible (aún no cableado como pipeline único)",
  proposed: "propuesto",
  mixed: "mixto",
};

function pools(ontology, workflows) {
  return [
    ontology.entities || [],
    ontology.modules || [],
    ontology.concepts || [],
    ontology.unificationTargets || [],
    workflows.workflows || [],
    workflows.artifacts || [],
    (workflows.workflows || []).flatMap((w) => w.steps || []),
  ];
}

export function labelOf(ontology, workflows, id) {
  if (id === "phil:information-cycle") {
    return "el ciclo capturar → estructurar → relacionar → interpretar → interactuar";
  }
  for (const pool of pools(ontology, workflows)) {
    const hit = pool.find((e) => e.id === id);
    if (hit) return hit.label;
  }
  return id;
}

export function findNode(ontology, workflows, id) {
  for (const pool of pools(ontology, workflows)) {
    const hit = pool.find((e) => e.id === id);
    if (hit) return hit;
  }
  return null;
}

export function findWorkflow(workflows, workflowId) {
  return (workflows.workflows || []).find((w) => w.id === workflowId) || null;
}

export function findStep(workflows, stepId) {
  for (const wf of workflows.workflows || []) {
    const step = (wf.steps || []).find((s) => s.id === stepId);
    if (step) return { workflow: wf, step };
  }
  return null;
}

function statusPhrase(status) {
  return STATUS_LABEL[status] || status || "sin clasificar";
}

export function explainWorkflow(ontology, workflows, verbs, workflowId) {
  const wf = findWorkflow(workflows, workflowId);
  if (!wf) {
    return {
      mode: "workflow",
      focusId: workflowId,
      title: workflowId,
      paragraphs: ["No hay un workflow con ese identificador."],
      provenance: [],
      suggestions: [],
    };
  }
  const steps = [...(wf.steps || [])].sort((a, b) => a.order - b.order);
  const path = steps.map((s) => s.label).join(" → ");
  const implemented = (wf.edges || []).filter((e) => e.status === "implemented").length;
  const proposed = (wf.edges || []).filter((e) => e.status === "proposed").length;
  const compatible = (wf.edges || []).filter((e) => e.status === "compatible").length;

  const paragraphs = [
    verbs.workflowIntros?.[wf.id] || wf.summary,
    `Problema que aborda: ${wf.problem}`,
    `Recorrido de operaciones: ${path}.`,
    `Estado global: ${statusPhrase(wf.implementationStatus)}. Enlaces entre fases: ${implemented} implementados, ${compatible} compatibles, ${proposed} propuestos.`,
    "No interprets este recorrido como un único ejecutable si los enlaces no están marcados como implementados.",
  ];

  return {
    mode: "workflow",
    focusId: wf.id,
    title: wf.label,
    type: "Workflow",
    paragraphs,
    provenance: [{ source: "data/workflows.json", kind: "workflow", id: wf.id }],
    suggestions: steps.map((s) => s.id).slice(0, 6),
  };
}

export function explainStep(ontology, workflows, verbs, stepId) {
  const found = findStep(workflows, stepId);
  if (!found) {
    return {
      mode: "step",
      focusId: stepId,
      title: stepId,
      paragraphs: ["Paso no encontrado."],
      provenance: [],
      suggestions: [],
    };
  }
  const { workflow, step } = found;
  const consumes = (step.consumes || []).map((id) => labelOf(ontology, workflows, id));
  const produces = (step.produces || []).map((id) => labelOf(ontology, workflows, id));
  const modules = (step.usesModule || []).map((id) => labelOf(ontology, workflows, id));
  const apps = (step.implementedBy || []).map((id) => labelOf(ontology, workflows, id));

  const paragraphs = [
    `En el workflow «${workflow.label}», la fase ${step.order} ejecuta la operación «${step.operation}».`,
    step.transformation,
    `Por qué interviene aquí: ${step.why}`,
    `Consume: ${consumes.join(", ") || "—"}. Produce: ${produces.join(", ") || "—"}.`,
    `Responsables: ${apps.join(", ") || "—"}${modules.length ? `. Módulos: ${modules.join(", ")}` : ""}.`,
    `Estado de esta fase: ${statusPhrase(step.status)}.`,
  ];

  const next = (workflow.steps || [])
    .filter((s) => s.order === step.order + 1)
    .map((s) => s.id);
  const prev = (workflow.steps || [])
    .filter((s) => s.order === step.order - 1)
    .map((s) => s.id);

  return {
    mode: "step",
    focusId: step.id,
    title: step.label,
    type: "WorkflowStep",
    workflowId: workflow.id,
    paragraphs,
    provenance: (step.evidence || []).map((e) => ({ source: e, kind: "evidence", id: step.id })),
    suggestions: [...next, ...prev, workflow.id, ...(step.implementedBy || []), ...(step.usesModule || [])].slice(0, 8),
  };
}

export function explainTransformation(ontology, workflows, verbs, stepId) {
  const base = explainStep(ontology, workflows, verbs, stepId);
  const found = findStep(workflows, stepId);
  if (!found) return base;
  const { step, workflow } = found;
  const edgeOut = (workflow.edges || []).filter((e) => e.source === step.id);
  const edgeIn = (workflow.edges || []).filter((e) => e.target === step.id);

  const connectionLines = [
    ...edgeIn.map((e) => explainConnection(ontology, workflows, verbs, e.source, e.target).paragraphs[0]),
    ...edgeOut.map((e) => explainConnection(ontology, workflows, verbs, e.source, e.target).paragraphs[0]),
  ].filter(Boolean);

  return {
    ...base,
    mode: "transformation",
    paragraphs: [
      `Transformación activa: ${step.transformation}`,
      `Entrada operativa → ${ (step.consumes || []).map((id) => labelOf(ontology, workflows, id)).join(", ") || "sin artefacto declarado" }.`,
      `Salida operativa → ${ (step.produces || []).map((id) => labelOf(ontology, workflows, id)).join(", ") || "sin artefacto declarado" }.`,
      ...(connectionLines.length ? ["Conexiones de proceso:", ...connectionLines.map((l) => `• ${l}`)] : []),
      `Esta explicación describe la acción, no el catálogo del módulo.`,
    ],
  };
}

export function explainConnection(ontology, workflows, verbs, sourceId, targetId) {
  let edge = null;
  let workflow = null;
  for (const wf of workflows.workflows || []) {
    edge = (wf.edges || []).find((e) => e.source === sourceId && e.target === targetId);
    if (edge) {
      workflow = wf;
      break;
    }
  }
  const s = labelOf(ontology, workflows, sourceId);
  const t = labelOf(ontology, workflows, targetId);
  if (!edge) {
    return {
      mode: "connection",
      focusId: `${sourceId}->${targetId}`,
      title: `${s} → ${t}`,
      paragraphs: [`No hay un enlace de proceso declarado entre ${s} y ${t}.`],
      provenance: [],
      suggestions: [sourceId, targetId],
    };
  }
  const pred = edge.predicate;
  const template =
    verbs.processPredicates?.[pred] ||
    `{s} se conecta con {t} (${pred}).`;
  const line = template.replaceAll("{s}", s).replaceAll("{t}", t);
  return {
    mode: "connection",
    focusId: `${sourceId}->${targetId}`,
    title: `${s} → ${t}`,
    type: "Connection",
    paragraphs: [
      line,
      `Estado del enlace: ${statusPhrase(edge.status)}.`,
      workflow ? `Forma parte del workflow «${workflow.label}».` : "",
    ].filter(Boolean),
    provenance: [{ source: "data/workflows.json#edges", kind: "edge", id: `${sourceId}->${targetId}` }],
    suggestions: [sourceId, targetId, workflow?.id].filter(Boolean),
  };
}

export function suggestNextSteps(ontology, workflows, context = {}) {
  const { workflowId, stepId } = context;
  if (stepId) {
    const found = findStep(workflows, stepId);
    if (!found) return [];
    const { workflow, step } = found;
    const next = (workflow.steps || []).filter((s) => s.order > step.order).sort((a, b) => a.order - b.order);
    const viaEdges = (workflow.edges || [])
      .filter((e) => e.source === step.id)
      .map((e) => e.target);
    return [...new Set([...viaEdges, ...next.map((s) => s.id)])].slice(0, 5);
  }
  if (workflowId) {
    const wf = findWorkflow(workflows, workflowId);
    return (wf?.steps || []).slice(0, 3).map((s) => s.id);
  }
  return (workflows.workflows || []).slice(0, 3).map((w) => w.id);
}

/** Compact entity note for inventory cards — not used as AIRAM process speech */
export function inventoryBlurb(ontology, id) {
  const node =
    (ontology.entities || []).find((e) => e.id === id) ||
    (ontology.modules || []).find((e) => e.id === id) ||
    (ontology.concepts || []).find((e) => e.id === id) ||
    (ontology.unificationTargets || []).find((e) => e.id === id);
  if (!node) return null;
  return {
    title: node.label,
    type: node.type || "Entity",
    summary: node.does || node.summary || node.goal || "",
    meta: {
      institution: node.institution || [],
      status: node.status || node.maturity || "",
      modules: node.modules || [],
      sharedBy: node.sharedBy || [],
    },
  };
}

export function explain(ontology, workflows, verbs, focusId) {
  if ((focusId || "").startsWith("wf:")) {
    return explainWorkflow(ontology, workflows, verbs, focusId);
  }
  if ((focusId || "").startsWith("step:")) {
    return explainTransformation(ontology, workflows, verbs, focusId);
  }
  if ((focusId || "").startsWith("art:")) {
    const art = (workflows.artifacts || []).find((a) => a.id === focusId);
    return {
      mode: "artifact",
      focusId,
      title: art?.label || focusId,
      type: "Artifact",
      paragraphs: [
        art?.summary || "Artefacto de proceso.",
        `Tipo de artefacto: ${art?.kind || "n/d"}.`,
        "Selecciona una fase del workflow para ver cómo se produce o consume.",
      ],
      provenance: [{ source: "data/workflows.json#artifacts", kind: "artifact", id: focusId }],
      suggestions: suggestNextSteps(ontology, workflows, {}),
    };
  }

  // Entity focus: speak only about process role, not duplicate inventory card text.
  const node = findNode(ontology, workflows, focusId);
  const relatedSteps = (workflows.workflows || []).flatMap((wf) =>
    (wf.steps || [])
      .filter(
        (s) =>
          (s.implementedBy || []).includes(focusId) ||
          (s.usesModule || []).includes(focusId)
      )
      .map((s) => ({ wf, s }))
  );
  const paragraphs = [
    node
      ? `Rol en procesos: ${node.unificationRole || node.type || "nodo"} — ${node.label}.`
      : `Nodo ${focusId}.`,
    relatedSteps.length
      ? `Interviene en fases: ${relatedSteps
          .slice(0, 5)
          .map(({ wf, s }) => `${s.label} (${wf.label}, ${statusPhrase(s.status)})`)
          .join("; ")}.`
      : "Todavía no está anclado como responsable de una fase de workflow.",
    "Abre un Workflow para oír la transformación completa; esta guía no repite la ficha de inventario.",
  ];
  return {
    mode: "entity-process-role",
    focusId,
    title: node?.label || focusId,
    type: node?.type || "Entity",
    paragraphs,
    provenance: [{ source: "workflows×ontology join", kind: "role", id: focusId }],
    suggestions: relatedSteps.map(({ s }) => s.id).slice(0, 6),
  };
}

export async function loadAiramData() {
  const [ontology, verbalizations, workflows] = await Promise.all([
    fetch("./data/ontology.json").then((r) => r.json()),
    fetch("./data/verbalizations.json").then((r) => r.json()),
    fetch("./data/workflows.json").then((r) => r.json()),
  ]);
  return { ontology, verbalizations, workflows };
}

export function mountAiramGuide({ ontology, workflows, verbalizations, root, onFocus }) {
  const panel = root;
  let enabled = true;
  let focusId = "wf:documentary";

  function render() {
    if (!enabled) {
      panel.innerHTML = `
        <div class="airam-bar">
          <span class="airam-brand">AIRAM</span>
          <button type="button" class="airam-toggle" data-action="enable">Activar guía</button>
        </div>`;
      return;
    }
    const result = explain(ontology, workflows, verbalizations, focusId);
    const next = suggestNextSteps(ontology, workflows, {
      workflowId: result.workflowId || (focusId.startsWith("wf:") ? focusId : null),
      stepId: focusId.startsWith("step:") ? focusId : null,
    });
    const chips = [...new Set([...(result.suggestions || []), ...next])]
      .slice(0, 7)
      .map((id) => {
        const label = labelOf(ontology, workflows, id);
        return `<button type="button" class="airam-chip" data-focus="${id}">${label}</button>`;
      })
      .join("");

    panel.innerHTML = `
      <div class="airam-bar">
        <div>
          <span class="airam-brand">AIRAM</span>
          <span class="airam-state">Guía de procesos · No LLM</span>
        </div>
        <button type="button" class="airam-toggle" data-action="disable">Ocultar</button>
      </div>
      <div class="airam-body">
        <p class="airam-kicker">${result.type || result.mode}</p>
        <h3 class="airam-title">${result.title}</h3>
        ${result.paragraphs.map((p) => `<p>${p}</p>`).join("")}
        <div class="airam-provenance">
          <strong>Procedencia:</strong>
          ${(result.provenance || [])
            .slice(0, 4)
            .map((p) => `<code>${p.source}</code>`)
            .join(" ")}
        </div>
        <div class="airam-actions">${chips}</div>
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
