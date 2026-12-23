const els = {
  formation: document.getElementById("cv-formation"),
  experience: document.getElementById("cv-experience"),
  axes: document.getElementById("cv-axes"),
  micelio: document.getElementById("cv-micelio"),
};

function formationCard(item) {
  const focus = (item.competencyFocus || [])
    .map((c) => `<li>${c}</li>`)
    .join("");
  const place = [item.center, item.years].filter(Boolean).join(" · ");
  return `
    <article class="cv-card">
      <p class="airam-kicker">${item.level}${item.familyLabel ? ` · ${item.familyLabel}` : ""}</p>
      <h3>${item.officialName}</h3>
      ${place ? `<p class="cv-norm">${place}</p>` : ""}
      ${item.url ? `<p class="cv-norm"><a href="${item.url}">${item.boeId || "BOE"}</a>${item.norm ? ` · ${item.norm}` : ""}</p>` : ""}
      <ul class="cv-focus">${focus}</ul>
    </article>`;
}

function experienceCard(item) {
  const tech = (item.technologies || [])
    .map((t) => `<span class="tag">${t}</span>`)
    .join("");
  const projects = (item.projects || [])
    .map((p) => `<span class="tag">${p}</span>`)
    .join("");
  return `
    <article class="cv-experience-card">
      <p class="airam-kicker">${item.period || ""}</p>
      <h3>${item.role}</h3>
      <p class="cv-role">${item.organization || ""}</p>
      <p>${item.summary || ""}</p>
      ${item.results ? `<p class="cv-results">${item.results}</p>` : ""}
      <div class="meta">${tech}${projects}</div>
    </article>`;
}

function axisCard(axis) {
  return `
    <article class="cv-axis">
      <h4>${axis.label}</h4>
      <p>${axis.shows}</p>
    </article>`;
}

function byIds(items, ids) {
  if (!ids) return [...items];
  const index = new Map(ids.map((id, i) => [id, i]));
  return items
    .filter((item) => index.has(item.id))
    .sort((a, b) => index.get(a.id) - index.get(b.id));
}

function chosenLens(lentes) {
  const id = new URLSearchParams(location.search).get("oferta") || "general";
  return lentes[id] && lentes[id].id ? lentes[id] : lentes.general;
}

async function initProfile() {
  if (!els.formation) return;
  const profile = await fetch("./data/profile.json").then((r) => r.json());
  const lentes = await fetch("./data/lentes.json").then((r) => r.json());
  const lente = chosenLens(lentes);
  const nav = document.getElementById("cv-lente");
  if (nav) {
    const here = new URL(location.href);
    nav.innerHTML = Object.values(lentes).map((item) => {
      const url = new URL(here);
      if (item.id === "general") url.searchParams.delete("oferta");
      else url.searchParams.set("oferta", item.id);
      const on = item.id === lente.id ? " activa" : "";
      return `<a class="${on.trim()}" href="${url.pathname}${url.search}${url.hash}">${item.label}</a>`;
    }).join("");
  }
  const nota = document.getElementById("cv-lente-nota");
  if (nota) {
    nota.hidden = !lente.nota;
    nota.textContent = lente.nota || "";
  }
  const micelioTitulo = document.getElementById("cv-micelio-titulo");
  const muestraMicelio = lente.micelio !== false;
  if (micelioTitulo) micelioTitulo.hidden = !muestraMicelio;
  if (els.micelio) els.micelio.hidden = !muestraMicelio;

  const formationNewestFirst = byIds(profile.formation || [], lente.formation);
  if (!lente.formation) {
    formationNewestFirst.sort((a, b) => {
      const ya = Number(String(a.years || "").match(/20\d{2}/g)?.slice(-1)?.[0] || 0);
      const yb = Number(String(b.years || "").match(/20\d{2}/g)?.slice(-1)?.[0] || 0);
      return yb - ya;
    });
  }
  els.formation.innerHTML = formationNewestFirst.map(formationCard).join("");

  if (els.experience) {
    const jobs = byIds(profile.experience || [], lente.experience);
    if (!lente.experience) {
      jobs.sort((a, b) => {
        const ya = Number(String(a.period || "").match(/20\d{2}/g)?.slice(-1)?.[0] || 0);
        const yb = Number(String(b.period || "").match(/20\d{2}/g)?.slice(-1)?.[0] || 0);
        return yb - ya;
      });
    }
    if (!jobs.length) {
      els.experience.innerHTML = `<p class="cv-empty">Aún sin fichas de experiencia. Rellena <code>cv-form.md</code> y lo cargamos aquí.</p>`;
    } else {
      els.experience.innerHTML = jobs.map(experienceCard).join("");
    }
  }

  if (els.axes) {
    els.axes.innerHTML = byIds(profile.professionalAxes || [], lente.axes).map(axisCard).join("");
  }
  if (muestraMicelio && els.micelio && profile.artisticTechnicalLine) {
    const line = profile.artisticTechnicalLine;
    const comps = (line.competencies || []).map((c) => `<li>${c}</li>`).join("");
    els.micelio.innerHTML = `
      <p class="airam-kicker">${line.kind}</p>
      <h3>${line.label}</h3>
      <p class="cv-role">${line.role}</p>
      <p>${line.summary}</p>
      <ul class="cv-focus">${comps}</ul>
      ${line.demoUrl ? `<a class="btn ghost" href="${line.demoUrl}" target="_blank" rel="noopener noreferrer">radiomicelio.es</a>` : ""}
    `;
  }

  const person = profile.person;
  const nameEl = document.getElementById("cv-name");
  const headlineEl = document.getElementById("cv-headline");
  const summaryEl = document.getElementById("cv-summary");
  if (nameEl) nameEl.textContent = person.name;
  if (headlineEl) headlineEl.textContent = lente.headline || person.headline;
  if (summaryEl) {
    const bits = [lente.summary || person.summary];
    if (person.email) bits.push(person.email);
    if (person.links?.github) bits.push(person.links.github.replace(/^https?:\/\//, ""));
    if (person.location) bits.push(person.location);
    summaryEl.textContent = bits.filter(Boolean).join(" · ");
  }
}

initProfile().catch((error) => {
  console.error(error);
  if (els.formation) {
    els.formation.innerHTML = `<p>No se pudo cargar el perfil.</p>`;
  }
});
