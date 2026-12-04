/**
 * Labs mínimos embebidos en el CV (index): YAML→nodos y lead-sheet→grados.
 */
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

function mountYamlLab(root) {
  root.innerHTML = `
    <div class="lab-panel">
      <div class="lab-head">
        <h3>YAML → nodos</h3>
        <p>Taxonomía / ontología legible (filosofía CORE · YAML_BASE).</p>
      </div>
      <div class="chip-row">
        <button type="button" class="btn ghost" data-yaml="taxonomy">Taxonomía</button>
        <button type="button" class="btn ghost" data-yaml="ontology">Flamenco</button>
        <a class="btn ghost" href="./demo.html?id=proj:leximus_app">Lab completo</a>
      </div>
      <label class="demo-label">YAML
        <textarea class="authoring-input" rows="8" spellcheck="false" data-yaml-input></textarea>
      </label>
      <button type="button" class="btn primary" data-yaml-run>Compilar</button>
      <p class="yaml-error" data-yaml-error hidden></p>
      <div class="yaml-split lab-split">
        <div data-yaml-tree class="demo-out"></div>
        <pre class="demo-pre" data-yaml-graph></pre>
      </div>
    </div>`;

  const input = root.querySelector("[data-yaml-input]");
  const tree = root.querySelector("[data-yaml-tree]");
  const graph = root.querySelector("[data-yaml-graph]");
  const err = root.querySelector("[data-yaml-error]");

  const paint = () => {
    try {
      const compiled = compileYamlAuthoring(input.value);
      err.hidden = true;
      tree.innerHTML = `
        <p class="cv-norm">${compiled.stats.nodes} nodos · ${compiled.stats.edges} aristas</p>
        ${renderTreeHtml(compiled.taxonomy)}`;
      graph.textContent = JSON.stringify(
        {
          nodes: compiled.graph.nodes.slice(0, 12),
          edges: compiled.graph.edges.slice(0, 12),
          truncated: compiled.graph.nodes.length > 12,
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

  root.querySelectorAll("[data-yaml]").forEach((btn) => {
    btn.addEventListener("click", () => {
      input.value =
        btn.dataset.yaml === "ontology" ? DEFAULT_ONTOLOGY_YAML : DEFAULT_TAXONOMY_YAML;
      paint();
    });
  });
  root.querySelector("[data-yaml-run]")?.addEventListener("click", paint);
  input.value = DEFAULT_TAXONOMY_YAML;
  paint();
}

function mountChordLab(root) {
  const modes = Object.entries(MODE_LABELS_ES)
    .map(([id, label]) => `<option value="${id}">${label}</option>`)
    .join("");
  const presets = EXAMPLE_PROGRESSIONS.map(
    (p, i) => `<button type="button" class="btn ghost" data-prog="${i}">${p.label}</button>`
  ).join("");

  root.innerHTML = `
    <div class="lab-panel">
      <div class="lab-head">
        <h3>Lead-sheet → grados</h3>
        <p>Análisis jazz21 (pitch-class) en el navegador — CHORDIA / jazz21.</p>
      </div>
      <div class="chip-row">${presets}</div>
      <div class="authoring-controls">
        <label class="demo-label">Tonalidad
          <input type="text" maxlength="3" value="C" data-chord-key />
        </label>
        <label class="demo-label">Modo
          <select data-chord-mode>${modes}</select>
        </label>
      </div>
      <label class="demo-label">Progresión
        <textarea class="authoring-input" rows="2" spellcheck="false" data-chord-input>| Dm7 | G7 | Cmaj7 |</textarea>
      </label>
      <button type="button" class="btn primary" data-chord-run>Analizar</button>
      <div data-chord-out class="demo-out"></div>
      <p class="cv-norm"><a href="./demo.html?id=proj:chordia">Lab CHORDIA</a> · <a href="./demo.html?id=proj:jazz21">Lab jazz21</a></p>
    </div>`;

  const input = root.querySelector("[data-chord-input]");
  const keyEl = root.querySelector("[data-chord-key]");
  const modeEl = root.querySelector("[data-chord-mode]");
  const out = root.querySelector("[data-chord-out]");

  const paint = () => {
    const tonalidad = (keyEl.value || "C").trim();
    const modo = modeEl.value || "ionian";
    const simbolos = parseLeadSheet(input.value);
    const ui = progresionParaUi(tonalidad, simbolos, modo);
    const analysis = analizarProgresion(tonalidad, simbolos, modo);
    out.innerHTML = `
      <p class="demo-chords">${ui.acordes.map((c) => `<span class="chord">${c.simbolo}</span>`).join(" → ") || "—"}</p>
      <p class="degree-row">${ui.acordes
        .map((c) => `<span class="tag${c.diatonico ? "" : " tag-muted"}">${c.grado || "?"}</span>`)
        .join(" ")}</p>
      <p class="cv-norm">${ui.acordes
        .map((c) => `${c.simbolo}${c.funcion ? ` · ${c.funcion}` : ""}`)
        .join(" → ")}</p>
      <pre class="demo-pre">${JSON.stringify({ grados: analysis.grados, modo, tonalidad }, null, 2)}</pre>`;
  };

  root.querySelectorAll("[data-prog]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = EXAMPLE_PROGRESSIONS[Number(btn.dataset.prog)];
      if (!p) return;
      input.value = p.leadsheet;
      keyEl.value = p.tonalidad;
      modeEl.value = p.modo;
      paint();
    });
  });
  root.querySelector("[data-chord-run]")?.addEventListener("click", paint);
  input.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") paint();
  });
  paint();
}

function init() {
  const yamlRoot = document.getElementById("lab-yaml");
  const chordRoot = document.getElementById("lab-chords");
  if (yamlRoot) mountYamlLab(yamlRoot);
  if (chordRoot) mountChordLab(chordRoot);
}

init();
