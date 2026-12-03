const els = {
  formation: document.getElementById("cv-formation"),
  axes: document.getElementById("cv-axes"),
  micelio: document.getElementById("cv-micelio"),
};

function formationCard(item) {
  const focus = (item.competencyFocus || [])
    .map((c) => `<li>${c}</li>`)
    .join("");
  return `
    <article class="cv-card">
      <p class="airam-kicker">${item.level} · ${item.familyLabel}</p>
      <h3>${item.officialName}</h3>
      <p class="cv-norm">
        <a href="${item.url}" target="_blank" rel="noopener noreferrer">${item.norm}</a>
        · <code>${item.boeId}</code>
      </p>
      ${item.curriculumNorm ? `<p class="cv-norm">Currículo: ${item.curriculumNorm} · <code>${item.curriculumBoeId}</code></p>` : ""}
      <p class="cv-airam">Import AIRAM: <code>${item.airamImport}</code></p>
      <ul class="cv-focus">${focus}</ul>
    </article>`;
}

function axisCard(axis) {
  return `
    <article class="cv-axis">
      <h4>${axis.label}</h4>
      <p>${axis.shows}</p>
    </article>`;
}

async function initProfile() {
  if (!els.formation) return;
  const profile = await fetch("./data/profile.json").then((r) => r.json());

  els.formation.innerHTML = (profile.formation || []).map(formationCard).join("");
  if (els.axes) {
    els.axes.innerHTML = (profile.professionalAxes || []).map(axisCard).join("");
  }
  if (els.micelio && profile.artisticTechnicalLine) {
    const line = profile.artisticTechnicalLine;
    const comps = (line.competencies || []).map((c) => `<li>${c}</li>`).join("");
    els.micelio.innerHTML = `
      <p class="airam-kicker">${line.kind}</p>
      <h3>${line.label}</h3>
      <p class="cv-role">${line.role}</p>
      <p>${line.summary}</p>
      <ul class="cv-focus">${comps}</ul>
      ${line.demoUrl ? `<a class="btn ghost" href="${line.demoUrl}" target="_blank" rel="noopener noreferrer">Abrir Radio Micelio (campus)</a>` : ""}
      ${line.demoUrlCustom ? `<a class="btn ghost" href="${line.demoUrlCustom}" target="_blank" rel="noopener noreferrer">radiomicelio.es</a>` : ""}
    `;
  }

  const person = profile.person;
  const nameEl = document.getElementById("cv-name");
  const headlineEl = document.getElementById("cv-headline");
  const summaryEl = document.getElementById("cv-summary");
  if (nameEl) nameEl.textContent = person.name;
  if (headlineEl) headlineEl.textContent = person.headline;
  if (summaryEl) summaryEl.textContent = person.summary;
}

initProfile().catch((error) => {
  console.error(error);
  if (els.formation) {
    els.formation.innerHTML = `<p>No se pudo cargar el perfil normativo.</p>`;
  }
});
