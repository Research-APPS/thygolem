import {
  loadAiramData,
  mountAiramGuide,
  inventoryBlurb,
  labelOf,
  findWorkflow,
  findStep,
} from "./airam-guide.js";

const els = {
  workflowList: document.getElementById("workflow-list"),
  stepRail: document.getElementById("workflow-steps"),
  stage: document.getElementById("workflow-stage"),
  status: document.getElementById("workflow-status"),
  airamRoot: document.getElementById("airam-guide"),
  inventory: document.getElementById("inventory-grid"),
  inventoryDetail: document.getElementById("inventory-detail"),
};

const state = {
  workflowId: "wf:documentary",
  stepId: null,
  ontology: null,
  workflows: null,
  verbs: null,
  guide: null,
};

function statusClass(status) {
  return `status status-${status || "unknown"}`;
}

function renderWorkflowList() {
  els.workflowList.innerHTML = (state.workflows.workflows || [])
    .map((wf) => {
      const active = wf.id === state.workflowId ? "active" : "";
      return `
        <button type="button" class="wf-tab ${active}" data-workflow="${wf.id}">
          <span class="wf-tab-label">${wf.label}</span>
          <span class="${statusClass(wf.implementationStatus)}">${wf.implementationStatus}</span>
        </button>`;
    })
    .join("");
}

function renderStepRail(wf) {
  const steps = [...(wf.steps || [])].sort((a, b) => a.order - b.order);
  if (!state.stepId) state.stepId = steps[0]?.id || null;
  els.stepRail.innerHTML = steps
    .map((step, index) => {
      const active = step.id === state.stepId ? "active" : "";
      return `
        <button type="button" class="wf-step ${active}" data-step="${step.id}">
          <span class="wf-step-num">${index + 1}</span>
          <span class="wf-step-label">${step.label}</span>
          <span class="${statusClass(step.status)}"></span>
        </button>`;
    })
    .join("");
}

function renderStage(wf) {
  const found = findStep(state.workflows, state.stepId);
  const step = found?.step;
  if (!step) {
    els.stage.innerHTML = `<p>Selecciona una fase.</p>`;
    return;
  }
  const total = (wf.steps || []).length;
  const consumes = (step.consumes || [])
    .map((id) => `<button type="button" class="artifact-chip" data-focus="${id}">${labelOf(state.ontology, state.workflows, id)}</button>`)
    .join(" ");
  const produces = (step.produces || [])
    .map((id) => `<button type="button" class="artifact-chip" data-focus="${id}">${labelOf(state.ontology, state.workflows, id)}</button>`)
    .join(" ");
  const apps = (step.implementedBy || [])
    .map((id) => `<button type="button" class="artifact-chip" data-focus="${id}">${labelOf(state.ontology, state.workflows, id)}</button>`)
    .join(" ");
  const mods = (step.usesModule || [])
    .map((id) => `<button type="button" class="artifact-chip" data-focus="${id}">${labelOf(state.ontology, state.workflows, id)}</button>`)
    .join(" ");
  const evidence = (step.evidence || []).map((e) => `<li><code>${e}</code></li>`).join("");

  const prev = (wf.steps || []).find((s) => s.order === step.order - 1);
  const next = (wf.steps || []).find((s) => s.order === step.order + 1);

  els.status.textContent = `Los recorridos combinan enlaces implementados, compatibles y propuestos. No asumas un pipeline único si el estado no lo confirma.`;

  els.stage.innerHTML = `
    <p class="wf-phase">Fase ${step.order} de ${total} · <span class="${statusClass(step.status)}">${step.status}</span></p>
    <h3 class="wf-stage-title">${step.label}</h3>
    <div class="wf-io">
      <div>
        <p class="airam-kicker">Operación</p>
        <p class="wf-io-value">${step.operation}</p>
      </div>
      <div>
        <p class="airam-kicker">Transformación</p>
        <p class="wf-io-value">${step.transformation}</p>
      </div>
    </div>
    <div class="wf-io">
      <div>
        <p class="airam-kicker">Consume</p>
        <div class="chip-row">${consumes || "—"}</div>
      </div>
      <div>
        <p class="airam-kicker">Produce</p>
        <div class="chip-row">${produces || "—"}</div>
      </div>
    </div>
    <div class="wf-io">
      <div>
        <p class="airam-kicker">Implementado por</p>
        <div class="chip-row">${apps || "—"}</div>
      </div>
      <div>
        <p class="airam-kicker">Módulos</p>
        <div class="chip-row">${mods || "—"}</div>
      </div>
    </div>
    <p class="wf-why"><strong>Por qué:</strong> ${step.why}</p>
    <div class="wf-evidence">
      <p class="airam-kicker">Evidencias</p>
      <ul>${evidence || "<li>Sin evidencia listada</li>"}</ul>
    </div>
    <div class="wf-nav">
      <button type="button" class="btn ghost" data-step="${prev?.id || ""}" ${prev ? "" : "disabled"}>Anterior</button>
      <button type="button" class="btn primary" data-step="${next?.id || ""}" ${next ? "" : "disabled"}>Siguiente fase</button>
    </div>`;
}

function renderInventory() {
  if (!els.inventory) return;
  const projects = state.ontology.entities || [];
  els.inventory.innerHTML = projects
    .map((p) => {
      const inst = (p.institution || []).join(" · ");
      return `
        <button type="button" class="atlas-card" data-inventory="${p.id}">
          <span class="atlas-card-kicker">proyecto</span>
          <strong>${p.label}</strong>
          <span class="atlas-card-copy">${p.does}</span>
          <span class="meta">${inst ? `<span class="tag">${inst}</span>` : ""}</span>
        </button>`;
    })
    .join("");
}

function showInventoryDetail(id) {
  const blurb = inventoryBlurb(state.ontology, id);
  if (!blurb || !els.inventoryDetail) return;
  const inst = (blurb.meta.institution || []).join(", ");
  els.inventoryDetail.hidden = false;
  els.inventoryDetail.innerHTML = `
    <p class="airam-kicker">${blurb.type}</p>
    <h3>${blurb.title}</h3>
    <p>${blurb.summary}</p>
    ${inst ? `<p><strong>Atribución:</strong> ${inst}</p>` : ""}
    <p class="wf-why">Ficha de inventario (metadatos). La guía AIRAM explica el rol en procesos, sin repetir este texto.</p>
    <button type="button" class="btn ghost" data-focus="${id}">Ver rol en procesos</button>`;
}

function setWorkflow(workflowId) {
  state.workflowId = workflowId;
  const wf = findWorkflow(state.workflows, workflowId);
  state.stepId = [...(wf?.steps || [])].sort((a, b) => a.order - b.order)[0]?.id || null;
  renderWorkflowList();
  if (wf) {
    renderStepRail(wf);
    renderStage(wf);
  }
  state.guide?.setFocus(state.stepId || workflowId);
}

function setStep(stepId) {
  if (!stepId) return;
  state.stepId = stepId;
  const wf = findWorkflow(state.workflows, state.workflowId);
  if (wf) {
    renderStepRail(wf);
    renderStage(wf);
  }
  state.guide?.setFocus(stepId);
}

async function initAtlas() {
  if (!els.workflowList) return;
  const { ontology, verbalizations, workflows } = await loadAiramData();
  state.ontology = ontology;
  state.verbs = verbalizations;
  state.workflows = workflows;

  state.guide = mountAiramGuide({
    ontology,
    workflows,
    verbalizations,
    root: els.airamRoot,
    onFocus(id) {
      if (id.startsWith("wf:")) setWorkflow(id);
      else if (id.startsWith("step:")) {
        const found = findStep(workflows, id);
        if (found) {
          state.workflowId = found.workflow.id;
          setStep(id);
          renderWorkflowList();
        }
      }
    },
  });

  setWorkflow(state.workflowId);
  renderInventory();
  state.guide.render();

  document.getElementById("atlas")?.addEventListener("click", (event) => {
    const wfBtn = event.target.closest("[data-workflow]");
    if (wfBtn) {
      setWorkflow(wfBtn.dataset.workflow);
      return;
    }
    const stepBtn = event.target.closest("[data-step]");
    if (stepBtn && stepBtn.dataset.step) {
      setStep(stepBtn.dataset.step);
      return;
    }
    const focusBtn = event.target.closest("[data-focus]");
    if (focusBtn) {
      state.guide.setFocus(focusBtn.dataset.focus);
      return;
    }
    const invBtn = event.target.closest("[data-inventory]");
    if (invBtn) {
      showInventoryDetail(invBtn.dataset.inventory);
    }
  });
}

initAtlas().catch((error) => {
  console.error(error);
  if (els.stage) {
    els.stage.innerHTML = `<p>No se pudo cargar el Workflow Atlas.</p>`;
  }
});
