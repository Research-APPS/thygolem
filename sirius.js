const etapas = [
  {
    etapa: "Primaria",
    titulo: "Educación Artística",
    luz: "alta",
    nota: "Se enciende Educación Artística. El resto de áreas sigue en la misma aula.",
    materias: ["Educación Artística"],
    fuente: "Real Decreto 157/2022",
    url: "https://www.boe.es/buscar/doc.php?id=BOE-A-2022-3296",
    boe: "BOE-A-2022-3296",
  },
  {
    etapa: "ESO",
    titulo: "Educación Plástica, Visual y Audiovisual",
    luz: "alta",
    nota: "Plástica y Música tiran del paseo. Tecnología se queda cerca, porque un escenario también se monta.",
    materias: ["Educación Plástica, Visual y Audiovisual", "Música", "Expresión Artística"],
    cerca: ["Tecnología y Digitalización"],
    fuente: "Real Decreto 217/2022 · Comunidad de Madrid, Decreto 65/2022",
    url: "https://www.boe.es/buscar/doc.php?id=BOE-A-2022-4975",
    boe: "BOE-A-2022-4975",
    extra: { label: "BOCM Decreto 65/2022", url: "https://www.bocm.es/boletin/CM_Orden_BOCM/2022/07/26/BOCM-20220726-2.PDF" },
  },
  {
    etapa: "Bachillerato de Artes",
    titulo: "Plásticas, Imagen y Diseño",
    luz: "alta",
    nota: "La vía de Plásticas, Imagen y Diseño. Dibujo, volumen y cultura audiovisual tiran hacia la dirección de arte. La otra vía de Artes, Música y Artes Escénicas, queda al lado.",
    materias: ["Dibujo Artístico", "Cultura Audiovisual", "Volumen", "Fundamentos Artísticos"],
    fuente: "Real Decreto 243/2022 · Comunidad de Madrid, Decreto 64/2022",
    url: "https://www.boe.es/buscar/doc.php?id=BOE-A-2022-5521",
    boe: "BOE-A-2022-5521",
    extra: { label: "BOCM Decreto 64/2022", url: "https://www.bocm.es/boletin/CM_Orden_BOCM/2022/07/26/BOCM-20220726-1.PDF" },
  },
  {
    etapa: "FP · Imagen y Sonido",
    titulo: "Técnico Superior en Iluminación, Captación y Tratamiento de Imagen",
    luz: "alta",
    nota: "Iluminación, captación y tratamiento de imagen. El propio título habla de iluminar espacios escénicos, audiovisuales y eventos.",
    materias: ["Proyectos de iluminación", "Luminotecnia", "Toma de imagen audiovisual"],
    fuente: "Real Decreto 1686/2011, modificado por el Real Decreto 500/2024",
    url: "https://www.boe.es/buscar/doc.php?id=BOE-A-2011-20274",
    boe: "BOE-A-2011-20274",
    extra: { label: "BOE-A-2024-10685", url: "https://www.boe.es/buscar/doc.php?id=BOE-A-2024-10685" },
  },
  {
    etapa: "FP · realización y escena",
    titulo: "Técnico Superior en Realización de Proyectos de Audiovisuales y Espectáculos",
    luz: "alta",
    nota: "Realización de proyectos audiovisuales y espectáculos. El título incluye regir los procesos técnicos y artísticos de un espectáculo en vivo.",
    materias: ["Procesos de realización en cine y vídeo", "Realización del montaje y postproducción de audiovisuales", "Planificación de la regiduría de espectáculos y eventos"],
    fuente: "Real Decreto 1680/2011",
    url: "https://www.boe.es/buscar/doc.php?id=BOE-A-2011-19599",
    boe: "BOE-A-2011-19599",
  },
];

const puertas = [
  {
    nombre: "Bachillerato de Artes · Música y Artes Escénicas",
    familia: "Bachillerato",
    nota: "Artes Escénicas, Literatura Dramática y el trabajo de escena. El paseo las ve y no las da por cursadas.",
    boe: "BOE-A-2022-5521",
    url: "https://www.boe.es/buscar/doc.php?id=BOE-A-2022-5521",
  },
  {
    nombre: "Vestuario a medida y de espectáculos",
    familia: "Textil, Confección y Piel",
    nota: "Atrezo y vestuario quedan al lado del paseo. No se dan por cursados.",
    boe: "BOE-A-2011-19598",
    url: "https://www.boe.es/buscar/doc.php?id=BOE-A-2011-19598",
  },
  {
    nombre: "Caracterización y maquillaje profesional",
    familia: "Imagen Personal",
    nota: "Otra puerta de escena. El paseo la ve y no la cierra.",
    boe: "BOE-A-2012-5180",
    url: "https://www.boe.es/buscar/doc.php?id=BOE-A-2012-5180",
  },
];

const sitios = [
  {
    nombre: "ECAM",
    nota: "Escuela de Cinematografía y del Audiovisual de la Comunidad de Madrid. El paseo apunta aquí como sitio donde el oficio se aprende haciéndolo. No consta una matrícula.",
    url: "https://ecam.es/",
  },
  {
    nombre: "Madrid Destino",
    nota: "Empresa pública municipal. RADAR ya junta a Sirius con Madrid Destino y la ECAM.",
    url: "https://www.madrid-destino.com/",
  },
  {
    nombre: "Madrid Film Office",
    nota: "Oficina del audiovisual del Ayuntamiento, dentro de Madrid Destino. Sirve para ver rodajes y oficios de la ciudad.",
    url: "https://madridfilmoffice.com/",
  },
];

function etapaCard(item) {
  const materias = item.materias.map((m) => `<span class="tag">${m}</span>`).join("");
  const cerca = (item.cerca || []).map((m) => `<span class="tag">${m}</span>`).join("");
  const extra = item.extra ? ` · <a href="${item.extra.url}">${item.extra.label}</a>` : "";
  return `
    <article class="cv-experience-card">
      <p class="airam-kicker">${item.etapa} · luz ${item.luz}</p>
      <h3>${item.titulo}</h3>
      <p>${item.nota}</p>
      <div class="meta">${materias}${cerca}</div>
      <p class="cv-norm"><a href="${item.url}">${item.boe}</a> · ${item.fuente}${extra}</p>
    </article>`;
}

function puertaCard(item) {
  return `
    <article class="cv-card">
      <p class="airam-kicker">${item.familia}</p>
      <h3>${item.nombre}</h3>
      <p>${item.nota}</p>
      <p class="cv-norm"><a href="${item.url}">${item.boe}</a></p>
    </article>`;
}

function sitioCard(item) {
  return `
    <article class="cv-experience-card">
      <h3><a href="${item.url}">${item.nombre}</a></h3>
      <p>${item.nota}</p>
    </article>`;
}

document.getElementById("sirius-etapas").innerHTML = etapas.map(etapaCard).join("");
document.getElementById("sirius-puertas").innerHTML = puertas.map(puertaCard).join("");
document.getElementById("sirius-formacion").innerHTML = etapas.map((item) => `
  <article class="cv-card">
    <p class="airam-kicker">${item.etapa}</p>
    <h3>${item.titulo}</h3>
    <p>${item.materias.join(" · ")}</p>
    <p class="cv-norm"><a href="${item.url}">${item.boe}</a> · ${item.fuente}</p>
  </article>`).join("");
document.getElementById("sirius-sitios").innerHTML = sitios.map(sitioCard).join("");
