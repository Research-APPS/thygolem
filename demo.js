import {
  compileYamlAuthoring,
  DEFAULT_ONTOLOGY_YAML,
  DEFAULT_TAXONOMY_YAML,
  renderTreeHtml,
} from "./authoring/yaml-nodes.js";
import {
  EXAMPLE_PROGRESSIONS,
  MODE_LABELS_ES,
  analizarProgresion,
  parseLeadSheet,
  progresionParaUi,
} from "./authoring/jazz21-degrees.js";

const root = document.getElementById("demo-root");
const params = new URLSearchParams(location.search);
const projectId = params.get("id") || "proj:airam";

const MODALITY_ES = {
  real: "Ejecución real",
  replay: "Reproducción de resultados reales precalculados",
  simulation: "Simulación",
  conceptual: "Descripción conceptual",
};

function shell(demo, project, body) {
  const live = demo.liveUrl
    ? `<a class="btn primary" href="${demo.liveUrl}">${demo.caseStudyUrl ? "Caso de estudio" : "Abrir enlace"}</a>`
    : "";
  const axes = (demo.axes || []).map((a) => `<span class="tag">${a}</span>`).join("");
  const modality =
    demo.modalityLabel ||
    MODALITY_ES[demo.modality] ||
    (demo.kind === "process" ? MODALITY_ES.conceptual : MODALITY_ES.simulation);
  return `
    <section class="demo-hero">
      <p class="hero-kicker"><span class="status status-compatible">${modality}</span></p>
      <h1 class="demo-title">${demo.title}</h1>
      <p class="demo-sub">${demo.subtitle}</p>
      ${demo.note ? `<p class="wf-disclaimer">${demo.note}</p>` : ""}
      <div class="meta">${axes}</div>
      <div class="hero-cta">
        ${live}
        <a class="btn ghost" href="./index.html#repos">Volver a proyectos</a>
        <a class="btn ghost" href="./index.html#atlas">Workflows</a>
      </div>
    </section>
    <section class="demo-io">
      <div>
        <p class="airam-kicker">Entrada</p>
        <p>${(demo.inputs || []).join(" · ") || "—"}</p>
      </div>
      <div>
        <p class="airam-kicker">Salida</p>
        <p>${(demo.outputs || []).join(" · ") || "—"}</p>
      </div>
    </section>
    <section class="demo-widget-wrap">
      ${body}
    </section>
    ${demo.attribution ? `<p class="cv-norm">Atribución: ${demo.attribution}</p>` : ""}
    <p class="wf-disclaimer">Modalidad explícita arriba. No sustituye el sistema completo ni implica ejecución real si no está marcada como tal.</p>
  `;
}

function widgetAiram(demo) {
  const options = (demo.fixtureExamples || [])
    .map((ex, i) => `<option value="${i}">${ex.text}</option>`)
    .join("");
  return `
    <div class="demo-card" id="airam-lab">
      <label class="demo-label">Definición
        <select id="airam-select">${options}</select>
      </label>
      <pre class="demo-pre" id="airam-json"></pre>
      <p class="demo-verbal" id="airam-verbal"></p>
    </div>`;
}

function widgetChord(demo) {
  const presets = demo.progressions?.length
    ? demo.progressions
    : EXAMPLE_PROGRESSIONS;
  const buttons = presets
    .map((p, i) => `<button type="button" class="btn ghost" data-prog="${i}">${p.label}</button>`)
    .join("");
  const modes = Object.entries(MODE_LABELS_ES)
    .map(([id, label]) => `<option value="${id}">${label}</option>`)
    .join("");
  return `
    <div class="demo-card authoring-card">
      <p class="cv-norm">Escritura lead-sheet (filosofía jazz21) → análisis de grados por pitch-class. Subconjunto navegable; no sustituye music21.</p>
      <div class="chip-row">${buttons}</div>
      <div class="authoring-controls">
        <label class="demo-label">Tonalidad
          <input id="chord-key" type="text" value="C" maxlength="3" />
        </label>
        <label class="demo-label">Modo
          <select id="chord-mode">${modes}</select>
        </label>
      </div>
      <label class="demo-label">Progresión
        <textarea id="chord-input" class="authoring-input" rows="2" spellcheck="false">| Dm7 | G7 | Cmaj7 |</textarea>
      </label>
      <button type="button" class="btn primary" id="chord-run">Analizar grados</button>
      <div id="chord-out" class="demo-out"></div>
    </div>`;
}

function widgetYaml() {
  return `
    <div class="demo-card authoring-card">
      <p class="cv-norm">Escritura YAML → nodos (filosofía YAML_BASE / taxonomía CORE). El import productivo de Leximus usa JSON; aquí se recupera el autorado legible.</p>
      <div class="chip-row">
        <button type="button" class="btn ghost" data-yaml="ontology">Ontología (Flamenco)</button>
        <button type="button" class="btn ghost" data-yaml="taxonomy">Taxonomía Leximus</button>
      </div>
      <label class="demo-label">YAML
        <textarea id="yaml-input" class="authoring-input" rows="14" spellcheck="false"></textarea>
      </label>
      <button type="button" class="btn primary" id="yaml-run">Compilar nodos</button>
      <p id="yaml-error" class="yaml-error" hidden></p>
      <div class="yaml-split">
        <div id="yaml-tree" class="demo-out"></div>
        <pre class="demo-pre" id="yaml-graph"></pre>
      </div>
    </div>`;
}

function widgetMidi(demo) {
  const keys = (demo.keys || [])
    .map((k) => `<button type="button" class="midi-key" data-note="${k}">${k}</button>`)
    .join("");
  return `
    <div class="demo-card">
      <p>Pulsa notas para simular una captura MCI (sin hardware).</p>
      <div class="midi-row">${keys}</div>
      <button type="button" class="btn primary" id="midi-analyze">Contrastar con CHORDIA (simulado)</button>
      <pre class="demo-pre" id="midi-out">[]</pre>
    </div>`;
}

function widgetLexicon(demo) {
  return `
    <div class="demo-card">
      <label class="demo-label">Buscar lema
        <input type="search" id="lex-q" placeholder="modo, falseta…" />
      </label>
      <div id="lex-out" class="demo-out"></div>
    </div>`;
}

function widgetComedia(demo) {
  return `
    <div class="demo-card">
      <label class="demo-label">Filtrar
        <input type="search" id="comedia-q" placeholder="autor, lugar, título…" />
      </label>
      ${demo.liveUrl ? `<p><a href="${demo.liveUrl}" target="_blank" rel="noopener noreferrer">Wiki ontológica Pages</a></p>` : ""}
      <div id="comedia-out" class="demo-out"></div>
    </div>`;
}

function widgetCore(demo) {
  const apps = (demo.apps || []).map((a) => `<li>${a}</li>`).join("");
  return `
    <div class="demo-card">
      <p>Mapa conceptual de apps alojadas:</p>
      <ul class="cv-focus">${apps}</ul>
    </div>`;
}

function widgetSteps(demo) {
  const steps = (demo.steps || [])
    .map((s, i) => `<li><strong>${i + 1}.</strong> ${s}</li>`)
    .join("");
  return `
    <div class="demo-card">
      <ol class="demo-steps">${steps}</ol>
      ${demo.liveUrl ? `<a class="btn ghost" href="${demo.liveUrl}" target="_blank" rel="noopener noreferrer">Ver superficie pública</a>` : ""}
    </div>`;
}

function widgetCamera(demo) {
  return `
    <div class="demo-card">
      <label class="demo-label">Distancia cámara–sujeto (m)
        <input type="range" id="cam-range" min="1" max="16" step="0.1" value="4.5" />
      </label>
      <p class="demo-verbal"><span id="cam-dist">4.5</span> m → <strong id="cam-shot">Plano medio</strong></p>
    </div>`;
}

function widgetSuit(demo) {
  const effects = (demo.effects || [])
    .map((e) => `<button type="button" class="btn ghost" data-fx="${e}">${e}</button>`)
    .join("");
  return `
    <div class="demo-card suit-demo">
      <div class="chip-row">${effects}</div>
      <div class="suit-stage">
        <div class="suit-body" id="suit-body">
          <div class="suit-mask" id="suit-mask"></div>
        </div>
      </div>
      <p class="cv-norm">Simulación CSS del aislamiento de máscara (no OpenCV).</p>
    </div>`;
}

function widgetExternal(demo) {
  return `
    <div class="demo-card">
      <p>${demo.blurb || "Esta demo vive en un sitio externo."}</p>
      <a class="btn primary" href="${demo.liveUrl}" target="_blank" rel="noopener noreferrer">Entrar</a>
      ${demo.liveUrl ? `<p class="cv-norm"><code>${demo.liveUrl}</code></p>` : ""}
    </div>`;
}

function renderWidget(demo) {
  switch (demo.widget) {
    case "airam-parse":
      return widgetAiram(demo);
    case "chord-lab":
      return widgetChord(demo);
    case "yaml-nodes":
      return widgetYaml();
    case "midi-sim":
      return widgetMidi(demo);
    case "lexicon-search":
      return widgetLexicon(demo);
    case "comedia-filter":
      return widgetComedia(demo);
    case "core-map":
      return widgetCore(demo);
    case "graph-steps":
      return widgetSteps(demo);
    case "camera-sync":
      return widgetCamera(demo);
    case "suit-fx":
      return widgetSuit(demo);
    case "external-frame":
      return widgetExternal(demo);
    default:
      return `<div class="demo-card"><p>Demo en preparación.</p></div>`;
  }
}

function bindAiram(demo) {
  const select = document.getElementById("airam-select");
  const json = document.getElementById("airam-json");
  const verbal = document.getElementById("airam-verbal");
  const paint = () => {
    const ex = demo.fixtureExamples[Number(select.value)];
    json.textContent = JSON.stringify(ex.result, null, 2);
    verbal.textContent = ex.verbalization;
  };
  select.addEventListener("change", paint);
  paint();
}

function bindChord(demo) {
  const out = document.getElementById("chord-out");
  const input = document.getElementById("chord-input");
  const keyEl = document.getElementById("chord-key");
  const modeEl = document.getElementById("chord-mode");
  const presets = demo.progressions?.length ? demo.progressions : EXAMPLE_PROGRESSIONS;

  const paint = () => {
    const tonalidad = (keyEl.value || "C").trim();
    const modo = modeEl.value || "ionian";
    const simbolos = parseLeadSheet(input.value);
    const ui = progresionParaUi(tonalidad, simbolos, modo);
    const analysis = analizarProgresion(tonalidad, simbolos, modo);
    out.innerHTML = `
      <p class="demo-chords">${ui.acordes.map((c) => `<span class="chord">${c.simbolo}</span>`).join(" → ") || "—"}</p>
      <p class="degree-row">${ui.acordes.map((c) => `<span class="tag${c.diatonico ? "" : " tag-muted"}">${c.grado || "?"}</span>`).join(" ")}</p>
      <p class="cv-norm">${ui.acordes
        .map((c) => {
          const bits = [c.simbolo];
          if (c.funcion) bits.push(c.funcion);
          if (c.confianza) bits.push(`(${c.confianza})`);
          return bits.join(" · ");
        })
        .join(" → ")}</p>
      <pre class="demo-pre">${JSON.stringify(
        {
          source: "authoring/jazz21-degrees.js ← jazz21.manifest / scales_catalog",
          tonalidad,
          modo,
          grados: analysis.grados,
          acordes: ui.acordes,
        },
        null,
        2
      )}</pre>`;
  };

  document.querySelectorAll("[data-prog]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = presets[Number(btn.dataset.prog)];
      if (!p) return;
      if (p.leadsheet) {
        input.value = p.leadsheet;
        keyEl.value = p.tonalidad || "C";
        modeEl.value = p.modo || "ionian";
      } else if (p.chords) {
        input.value = `| ${p.chords.join(" | ")} |`;
        keyEl.value = p.tonalidad || keyEl.value;
        modeEl.value = p.modo || modeEl.value;
      }
      paint();
    });
  });
  document.getElementById("chord-run")?.addEventListener("click", paint);
  input?.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") paint();
  });
  paint();
}

function bindYaml(demo) {
  const input = document.getElementById("yaml-input");
  const tree = document.getElementById("yaml-tree");
  const graph = document.getElementById("yaml-graph");
  const err = document.getElementById("yaml-error");

  const paint = () => {
    try {
      const compiled = compileYamlAuthoring(input.value);
      err.hidden = true;
      tree.innerHTML = `
        <p class="cv-norm">${compiled.stats.nodes} nodos · ${compiled.stats.edges} aristas</p>
        ${renderTreeHtml(compiled.taxonomy)}`;
      graph.textContent = JSON.stringify(
        {
          source: "authoring/yaml-nodes.js ← YAML_BASE / taxonomía CORE",
          graph: compiled.graph,
          jsonLd_context: compiled.jsonLd["@context"],
        },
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

  document.querySelectorAll("[data-yaml]").forEach((btn) => {
    btn.addEventListener("click", () => {
      input.value =
        btn.dataset.yaml === "taxonomy" ? DEFAULT_TAXONOMY_YAML : DEFAULT_ONTOLOGY_YAML;
      paint();
    });
  });
  document.getElementById("yaml-run")?.addEventListener("click", paint);
  input.value =
    demo.yamlPreset === "ontology" ? DEFAULT_ONTOLOGY_YAML : DEFAULT_TAXONOMY_YAML;
  paint();
}

function bindMidi() {
  const out = document.getElementById("midi-out");
  const notes = [];
  document.querySelectorAll("[data-note]").forEach((btn) => {
    btn.addEventListener("click", () => {
      notes.push({ note: btn.dataset.note, t: notes.length * 0.25 });
      out.textContent = JSON.stringify(notes, null, 2);
    });
  });
  document.getElementById("midi-analyze")?.addEventListener("click", () => {
    const pcs = [...new Set(notes.map((n) => n.note))];
    out.textContent = JSON.stringify(
      {
        take: notes,
        pitch_classes: pcs,
        simulated_call: "POST /chordia/api/compose/chords",
        hint: pcs.includes("C") && pcs.includes("G") ? "posible centro C / dominante G" : "centro tonal indeterminado (demo)",
      },
      null,
      2
    );
  });
}

function bindLexicon(demo) {
  const out = document.getElementById("lex-out");
  const paint = (q = "") => {
    const query = q.trim().toLowerCase();
    const hits = (demo.entries || []).filter(
      (e) => !query || e.lemma.includes(query) || e.sense.toLowerCase().includes(query)
    );
    out.innerHTML = hits
      .map(
        (e) => `<article class="lex-hit"><strong>${e.lemma}</strong><span class="tag">${e.tax}</span><p>${e.sense}</p></article>`
      )
      .join("") || "<p>Sin coincidencias en la muestra.</p>";
  };
  document.getElementById("lex-q")?.addEventListener("input", (e) => paint(e.target.value));
  paint();
}

function bindComedia(demo) {
  const out = document.getElementById("comedia-out");
  const paint = (q = "") => {
    const query = q.trim().toLowerCase();
    const hits = (demo.obras || []).filter((o) =>
      !query ||
      [o.titulo, o.autor, o.lugar, o.siglo].join(" ").toLowerCase().includes(query)
    );
    out.innerHTML = hits
      .map(
        (o) => `<article class="lex-hit"><strong>${o.titulo}</strong><p>${o.autor} · ${o.lugar} · s. ${o.siglo}</p></article>`
      )
      .join("") || "<p>Sin coincidencias.</p>";
  };
  document.getElementById("comedia-q")?.addEventListener("input", (e) => paint(e.target.value));
  paint();
}

function bindCamera(demo) {
  const range = document.getElementById("cam-range");
  const dist = document.getElementById("cam-dist");
  const shot = document.getElementById("cam-shot");
  const shots = [...(demo.shots || [])].sort((a, b) => a.distance - b.distance);
  const paint = () => {
    const v = Number(range.value);
    dist.textContent = v.toFixed(1);
    let label = shots[shots.length - 1]?.label || "Plano";
    for (const s of shots) {
      if (v <= s.distance) {
        label = s.label;
        break;
      }
    }
    shot.textContent = label;
  };
  range?.addEventListener("input", paint);
  paint();
}

function bindSuit() {
  const mask = document.getElementById("suit-mask");
  document.querySelectorAll("[data-fx]").forEach((btn) => {
    btn.addEventListener("click", () => {
      mask.className = "suit-mask";
      mask.classList.add(`fx-${btn.dataset.fx}`);
    });
  });
}

async function init() {
  const [demosDoc, ontology] = await Promise.all([
    fetch("./data/demos.json").then((r) => r.json()),
    fetch("./data/ontology.json").then((r) => r.json()),
  ]);
  const demo = demosDoc.demos[projectId];
  const project = (ontology.entities || []).find((e) => e.id === projectId);
  if (!demo) {
    root.innerHTML = `<p>No hay demo para <code>${projectId}</code>. <a href="./index.html#repos">Volver</a></p>`;
    return;
  }
  document.title = `${demo.title} — ThyGolem`;
  root.innerHTML = shell(demo, project, renderWidget(demo));

  if (demo.widget === "airam-parse") bindAiram(demo);
  if (demo.widget === "chord-lab") bindChord(demo);
  if (demo.widget === "yaml-nodes") bindYaml(demo);
  if (demo.widget === "midi-sim") bindMidi(demo);
  if (demo.widget === "lexicon-search") bindLexicon(demo);
  if (demo.widget === "comedia-filter") bindComedia(demo);
  if (demo.widget === "camera-sync") bindCamera(demo);
  if (demo.widget === "suit-fx") bindSuit();
}

init().catch((error) => {
  console.error(error);
  root.innerHTML = `<p>Error cargando la demo.</p>`;
});
