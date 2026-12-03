const root = document.getElementById("demo-root");
const params = new URLSearchParams(location.search);
const projectId = params.get("id") || "proj:airam";

function shell(demo, project, body) {
  const live = demo.liveUrl
    ? `<a class="btn primary" href="${demo.liveUrl}" target="_blank" rel="noopener noreferrer">Abrir demo viva</a>`
    : "";
  const axes = (demo.axes || []).map((a) => `<span class="tag">${a}</span>`).join("");
  return `
    <section class="demo-hero">
      <p class="hero-kicker">${demo.kind} · ${project?.status || "demo"}</p>
      <h1 class="demo-title">${demo.title}</h1>
      <p class="demo-sub">${demo.subtitle}</p>
      <div class="meta">${axes}</div>
      <div class="hero-cta">
        ${live}
        <a class="btn ghost" href="./index.html#inventory">Volver a proyectos</a>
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
    <p class="wf-disclaimer">Demo estática de portfolio. No sustituye el sistema completo ni implica pipelines no marcados como implementados.</p>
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
  const buttons = (demo.progressions || [])
    .map((p, i) => `<button type="button" class="btn ghost" data-prog="${i}">${p.label}</button>`)
    .join("");
  return `
    <div class="demo-card">
      <div class="chip-row">${buttons}</div>
      <div id="chord-out" class="demo-out"></div>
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
  const paint = (p) => {
    out.innerHTML = `
      <p class="demo-chords">${p.chords.map((c) => `<span class="chord">${c}</span>`).join(" → ")}</p>
      <p>${p.analysis.map((a) => `<span class="tag">${a}</span>`).join(" ")}</p>
      <p class="cv-norm">${p.note}</p>`;
  };
  document.querySelectorAll("[data-prog]").forEach((btn) => {
    btn.addEventListener("click", () => paint(demo.progressions[Number(btn.dataset.prog)]));
  });
  paint(demo.progressions[0]);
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
    root.innerHTML = `<p>No hay demo para <code>${projectId}</code>. <a href="./index.html#inventory">Volver</a></p>`;
    return;
  }
  document.title = `${demo.title} — ThyGolem`;
  root.innerHTML = shell(demo, project, renderWidget(demo));

  if (demo.widget === "airam-parse") bindAiram(demo);
  if (demo.widget === "chord-lab") bindChord(demo);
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
