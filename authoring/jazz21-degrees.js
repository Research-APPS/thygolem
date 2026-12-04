/**
 * Escritura de acordes + análisis de grados (filosofía jazz21 / CHORDIA).
 * Subconjunto navegable sin music21: pitch-class, modos, V/X, SubV, backdoor.
 * Fuente: jazz21.scales_catalog._MODE_DEGREES + manifest.analizar_progresion.
 */

const NOTE_TO_PC = Object.freeze({
  C: 0, "B#": 0,
  "C#": 1, Db: 1,
  D: 2,
  "D#": 3, Eb: 3,
  E: 4, Fb: 4,
  F: 5, "E#": 5,
  "F#": 6, Gb: 6,
  G: 7,
  "G#": 8, Ab: 8,
  A: 9,
  "A#": 10, Bb: 10,
  B: 11, Cb: 11,
});

const PC_TO_NOTE_SHARP = Object.freeze([
  "C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B",
]);
const PC_TO_NOTE_FLAT = Object.freeze([
  "C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B",
]);
const FLAT_ROOTS = new Set(["F", "Bb", "Eb", "Ab", "Db", "Gb"]);

/** Grados romanos por semitono desde la tónica (jazz21._MODE_DEGREES). */
export const MODE_DEGREES = Object.freeze({
  ionian: { 0: "I", 2: "II", 4: "III", 5: "IV", 7: "V", 9: "VI", 11: "VII" },
  dorian: { 0: "I", 2: "II", 3: "bIII", 5: "IV", 7: "V", 9: "VI", 10: "bVII" },
  phrygian: { 0: "I", 1: "bII", 3: "bIII", 5: "IV", 7: "V", 8: "bVI", 10: "bVII" },
  lydian: { 0: "I", 2: "II", 4: "III", 6: "#IV", 7: "V", 9: "VI", 11: "VII" },
  mixolydian: { 0: "I", 2: "II", 4: "III", 5: "IV", 7: "V", 9: "VI", 10: "bVII" },
  aeolian: { 0: "I", 2: "II", 3: "bIII", 5: "IV", 7: "V", 8: "bVI", 10: "bVII" },
  locrian: { 0: "I", 1: "bII", 3: "bIII", 5: "IV", 6: "bV", 8: "bVI", 10: "bVII" },
  pentatonic_major: { 0: "I", 2: "II", 4: "III", 7: "V", 9: "VI" },
  pentatonic_minor: { 0: "I", 3: "bIII", 5: "IV", 7: "V", 10: "bVII" },
  melodic_minor: { 0: "I", 2: "II", 3: "bIII", 5: "IV", 7: "V", 9: "VI", 11: "VII" },
  harmonic_minor: { 0: "I", 2: "II", 3: "bIII", 5: "IV", 7: "V", 8: "bVI", 11: "VII" },
});

const MODE_INTERVALS = Object.freeze({
  ionian: [0, 2, 4, 5, 7, 9, 11],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  phrygian: [0, 1, 3, 5, 7, 8, 10],
  lydian: [0, 2, 4, 6, 7, 9, 11],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
  aeolian: [0, 2, 3, 5, 7, 8, 10],
  locrian: [0, 1, 3, 5, 6, 8, 10],
  pentatonic_major: [0, 2, 4, 7, 9],
  pentatonic_minor: [0, 3, 5, 7, 10],
  melodic_minor: [0, 2, 3, 5, 7, 9, 11],
  harmonic_minor: [0, 2, 3, 5, 7, 8, 11],
});

/** Funciones estáticas (jazz21._FUNCTIONAL_MODES). */
const FUNCTIONAL_MODES = Object.freeze({
  ionian: {
    0: ["I", "Tónica"],
    2: ["II", "Subdominante"],
    4: ["III", "Tónica"],
    5: ["IV", "Subdominante"],
    7: ["V", "Dominante"],
    9: ["VI", "Tónica"],
    11: ["VII", "Dominante"],
  },
  aeolian: {
    0: ["I", "Tónica"],
    2: ["II", "Subdominante"],
    3: ["bIII", "Tónica paralela"],
    5: ["IV", "Subdominante"],
    7: ["V", "Dominante débil"],
    8: ["bVI", "Subdominante"],
    10: ["bVII", "Modal"],
  },
  harmonic_minor: {
    0: ["I", "Tónica"],
    2: ["II", "Subdominante"],
    3: ["bIII", null],
    5: ["IV", "Subdominante"],
    7: ["V", "Dominante"],
    8: ["bVI", "Subdominante"],
    11: ["VII", "Dominante"],
  },
  melodic_minor: {
    0: ["I", "Tónica"],
    2: ["II", "Subdominante"],
    3: ["bIII", null],
    5: ["IV", "Subdominante"],
    7: ["V", "Dominante"],
    9: ["VI", "Subdominante"],
    11: ["VII", "Dominante"],
  },
});

const TARGET_MINOR_INTERVALS = Object.freeze({
  ionian: new Set([2, 4, 9]),
  dorian: new Set([0, 2, 4, 9]),
  phrygian: new Set([0, 1, 5, 8]),
  lydian: new Set([0, 2, 4, 9]),
  mixolydian: new Set([0, 2, 4, 9]),
  aeolian: new Set([0, 2, 5, 7]),
  locrian: new Set([0, 1, 3, 5, 6, 8, 10]),
  pentatonic_major: new Set([2, 9]),
  pentatonic_minor: new Set([0, 3, 10]),
  melodic_minor: new Set([0, 2, 3, 5]),
  harmonic_minor: new Set([0, 2, 3, 5, 8]),
});

/** Intervalos relativos a la raíz para calidades frecuentes. */
const QUALITY_PCS = Object.freeze({
  "": [0, 4, 7],
  maj: [0, 4, 7],
  M: [0, 4, 7],
  m: [0, 3, 7],
  min: [0, 3, 7],
  "-": [0, 3, 7],
  dim: [0, 3, 6],
  aug: [0, 4, 8],
  "+": [0, 4, 8],
  "7": [0, 4, 7, 10],
  maj7: [0, 4, 7, 11],
  M7: [0, 4, 7, 11],
  Δ: [0, 4, 7, 11],
  "Δ7": [0, 4, 7, 11],
  m7: [0, 3, 7, 10],
  min7: [0, 3, 7, 10],
  "-7": [0, 3, 7, 10],
  mmaj7: [0, 3, 7, 11],
  dim7: [0, 3, 6, 9],
  m7b5: [0, 3, 6, 10],
  ø: [0, 3, 6, 10],
  ø7: [0, 3, 6, 10],
  "9": [0, 4, 7, 10, 2],
  m9: [0, 3, 7, 10, 2],
  maj9: [0, 4, 7, 11, 2],
  "13": [0, 4, 7, 10, 9],
  "6": [0, 4, 7, 9],
  m6: [0, 3, 7, 9],
  sus2: [0, 2, 7],
  sus4: [0, 5, 7],
  sus: [0, 5, 7],
  "7sus4": [0, 5, 7, 10],
  add9: [0, 4, 7, 2],
});

const ROOT_RE = /^([A-Ga-g])(bb|##|b|#|x)?(.*)$/u;

export const MODE_LABELS_ES = Object.freeze({
  ionian: "Jónico / mayor",
  dorian: "Dórico",
  phrygian: "Frigio",
  lydian: "Lidio",
  mixolydian: "Mixolidio",
  aeolian: "Eólico / menor",
  locrian: "Locrio",
  harmonic_minor: "Menor armónica",
  melodic_minor: "Menor melódica",
  pentatonic_major: "Pentatónica mayor",
  pentatonic_minor: "Pentatónica menor",
});

export function noteToPc(name) {
  const n = String(name || "").trim();
  if (NOTE_TO_PC[n] != null) return NOTE_TO_PC[n];
  const up = n[0].toUpperCase() + n.slice(1);
  return NOTE_TO_PC[up] ?? null;
}

function pcToNote(pc, preferFlat) {
  const table = preferFlat ? PC_TO_NOTE_FLAT : PC_TO_NOTE_SHARP;
  return table[((pc % 12) + 12) % 12];
}

function normalizeSuffix(raw) {
  let t = String(raw || "").replace(/\s+/g, "");
  t = t
    .replace(/♭/g, "b")
    .replace(/♯/g, "#")
    .replace(/[°º]/g, "dim")
    .replace(/[øØ]/g, "ø")
    .replace(/[△Δ]/g, "maj");
  if (t === "-7") return "m7";
  if (t === "-") return "m";
  if (/^mb57$/i.test(t) || /^m7b5$/i.test(t) || /^min7b5$/i.test(t)) return "m7b5";
  if (/^o7$/i.test(t) || t === "ø7") return "m7b5";
  if (/^o$/i.test(t) || t === "ø") return "m7b5";
  if (/^maj\s*7$/i.test(t) || /^maj7$/i.test(t) || t === "M7") return "maj7";
  if (/^min7$/i.test(t)) return "m7";
  if (/^min$/i.test(t)) return "m";
  if (t === "+") return "aug";
  if (/^sus$/i.test(t)) return "sus4";
  return t;
}

/**
 * Parsea un símbolo de acorde jazz → raíz, calidad, pitch-classes.
 * @param {string} symbol
 */
export function parseChordSymbol(symbol) {
  const raw = String(symbol || "").trim();
  if (!raw || /^N\.?C\.?$/i.test(raw) || raw === "%") {
    return null;
  }
  const slash = raw.indexOf("/");
  const head = slash >= 0 ? raw.slice(0, slash).trim() : raw;
  const bass = slash >= 0 ? raw.slice(slash + 1).trim() : null;
  const match = head.match(ROOT_RE);
  if (!match) return null;
  const letter = match[1].toUpperCase();
  let acc = match[2] || "";
  if (acc === "x") acc = "##";
  let rootPc = noteToPc(letter);
  if (rootPc == null) return null;
  if (acc === "#") rootPc = (rootPc + 1) % 12;
  else if (acc === "b") rootPc = (rootPc + 11) % 12;
  else if (acc === "##") rootPc = (rootPc + 2) % 12;
  else if (acc === "bb") rootPc = (rootPc + 10) % 12;

  const quality = normalizeSuffix(match[3] || "");
  const rel = QUALITY_PCS[quality];
  if (!rel) {
    const fallback =
      QUALITY_PCS[quality.replace(/add\d+/i, "")] ||
      (quality.startsWith("7") ? QUALITY_PCS["7"] : null) ||
      (quality.startsWith("9") ? QUALITY_PCS["9"] : null) ||
      (quality.startsWith("m") ? QUALITY_PCS.m7 : null);
    if (!fallback) {
      const rootLabel = letter + (acc || "");
      return {
        input: raw,
        root: rootLabel,
        rootPc,
        quality,
        pitches: [pcToNote(rootPc, FLAT_ROOTS.has(rootLabel) || acc === "b")],
        pitchClasses: new Set([rootPc]),
        bass,
        error: `Calidad no cubierta en el subconjunto: ${quality || "(vacía)"}`,
      };
    }
    return buildChord(raw, letter, acc, quality, rootPc, fallback, bass);
  }
  return buildChord(raw, letter, acc, quality, rootPc, rel, bass);
}

function buildChord(raw, letter, acc, quality, rootPc, rel, bass) {
  const preferFlat = FLAT_ROOTS.has(letter + (acc === "b" ? "b" : "")) || acc === "b" || letter === "F";
  const rootLabel = letter + (acc === "#" || acc === "b" ? acc : acc === "##" ? "##" : acc === "bb" ? "bb" : "");
  const pcs = new Set(rel.map((iv) => (rootPc + iv) % 12));
  const pitches = [...pcs].map((pc) => pcToNote(pc, preferFlat || FLAT_ROOTS.has(rootLabel)));
  return {
    input: raw,
    root: rootLabel,
    rootPc,
    quality,
    pitches,
    pitchClasses: pcs,
    bass,
  };
}

/** Lead-sheet `| Dm7 | G7 | Cmaj7 |` o lista separada por espacios/comas. */
export function parseLeadSheet(text) {
  const raw = String(text || "").trim();
  if (!raw) return [];
  if (raw.includes("|")) {
    return raw
      .split("|")
      .map((cell) => cell.trim())
      .filter(Boolean)
      .flatMap((cell) => cell.split(/\s+/).filter(Boolean));
  }
  return raw.split(/[\s,]+/).filter(Boolean);
}

function scalePcs(tonicPc, modo) {
  const ivls = MODE_INTERVALS[modo] || MODE_INTERVALS.ionian;
  return new Set(ivls.map((i) => (tonicPc + i) % 12));
}

function isDom7(rootPc, chordPcs) {
  return chordPcs.has((rootPc + 4) % 12) && chordPcs.has((rootPc + 10) % 12);
}

function isTonicCenter(rootPc, chordPcs) {
  if (chordPcs.has((rootPc + 3) % 12)) return false;
  if (!chordPcs.has((rootPc + 4) % 12)) return false;
  if (chordPcs.has((rootPc + 10) % 12)) return false;
  return true;
}

function romanForVOf(degree, targetInterval, modo) {
  const minors = TARGET_MINOR_INTERVALS[modo] || TARGET_MINOR_INTERVALS.ionian;
  if (!minors.has(targetInterval)) return degree;
  let prefix = "";
  let roman = degree;
  if (degree && (degree[0] === "b" || degree[0] === "#")) {
    prefix = degree[0];
    roman = degree.slice(1);
  }
  return prefix + roman.toLowerCase();
}

function qualityRomanSuffix(quality) {
  if (!quality || quality === "maj" || quality === "M") return "";
  if (quality === "m" || quality === "min" || quality === "-") return "";
  if (quality === "7") return "7";
  if (quality === "maj7" || quality === "M7" || quality === "Δ" || quality === "Δ7") return "maj7";
  if (quality === "m7" || quality === "min7" || quality === "-7") return "7";
  if (quality === "m7b5" || quality === "ø" || quality === "ø7") return "ø7";
  if (quality === "dim" || quality === "dim7") return quality === "dim7" ? "°7" : "°";
  if (quality === "9" || quality === "13") return quality;
  if (quality === "m9") return "9";
  return quality;
}

function formatDegreeLabel(grado, quality) {
  if (!grado) return "?";
  const suf = qualityRomanSuffix(quality);
  let base = grado;
  const minorQ =
    quality === "m" ||
    quality === "m7" ||
    quality === "min" ||
    quality === "min7" ||
    quality === "m9" ||
    quality === "m7b5" ||
    quality === "ø" ||
    quality === "ø7";
  if (minorQ) {
    const m = base.match(/^([b#]?)(.*)$/);
    if (m) base = m[1] + m[2].toLowerCase();
  }
  return suf ? `${base}${suf}` : base;
}

function analyzeByResolution(rootPc, chordPcs, tonicPc, degreeMap, modo, scale, siguiente) {
  const next = parseChordSymbol(siguiente);
  if (!next || next.error) return null;
  if (!isDom7(rootPc, chordPcs)) return null;

  const nextPc = next.rootPc;
  const nextPcs = next.pitchClasses;
  const halfStepDown = (rootPc - nextPc + 12) % 12;

  if (halfStepDown === 1) {
    if (nextPc === tonicPc) {
      return {
        label: "SubV",
        detalle: `SubV→${degreeMap[0] || "I"} (½ tono)`,
        tipo: "tritone_substitution",
      };
    }
    if (isDom7(nextPc, nextPcs)) {
      return {
        label: null,
        detalle: "Cadena cromática de dominantes",
        tipo: null,
      };
    }
  }

  if (
    modo === "ionian" &&
    (rootPc - tonicPc + 12) % 12 === 10 &&
    nextPc === tonicPc &&
    (nextPc - rootPc + 12) % 12 === 2
  ) {
    return {
      label: "Backdoor",
      detalle: "Dominante backdoor (bVII7→I)",
      tipo: "backdoor_dominant",
    };
  }

  if (nextPc === (rootPc + 5) % 12) {
    const targetInterval = (nextPc - tonicPc + 12) % 12;
    const nextDiatonic =
      targetInterval in degreeMap && [...nextPcs].every((pc) => scale.has(pc));

    if (nextDiatonic && targetInterval !== 0) {
      const rootInterval = (rootPc - tonicPc + 12) % 12;
      if (rootInterval !== 0) {
        const targetDegree = romanForVOf(degreeMap[targetInterval], targetInterval, modo);
        return {
          label: `V/${targetDegree}`,
          detalle: `Dominante secundaria → ${targetDegree}`,
          tipo: "dominante_secundaria",
        };
      }
    }

    if (!nextDiatonic && isTonicCenter(nextPc, nextPcs)) {
      return {
        label: null,
        detalle: "Dominante hacia nuevo centro tonal",
        tipo: "cambio_tonal",
      };
    }
  }

  return null;
}

function staticSecondary(rootPc, chordPcs, tonicPc, degreeMap, modo) {
  const interval = (rootPc - tonicPc + 12) % 12;

  // V mayor no diatónico (p.ej. E en la eólica / andaluz): sensible fuera de escala
  if (interval === 7 && chordPcs.has((rootPc + 4) % 12)) {
    return {
      label: "Dominante",
      detalle: isDom7(rootPc, chordPcs)
        ? "V7 principal"
        : "Dominante principal (menor armónico)",
      tipo: "tonal",
    };
  }

  if (!isDom7(rootPc, chordPcs)) return null;

  for (const [ivl, degree] of Object.entries(degreeMap)) {
    const target = Number(ivl);
    if (target === 0) continue;
    const targetPc = (tonicPc + target) % 12;
    if (rootPc === (targetPc + 7) % 12) {
      const td = romanForVOf(degree, target, modo);
      return {
        label: `V/${td}`,
        detalle: `Dominante secundaria → ${td}`,
        tipo: "dominante_secundaria",
      };
    }
  }

  if (interval === 1) {
    return {
      label: "SubV",
      detalle: `Sustitución de tritono de V7→${degreeMap[0] || "I"}`,
      tipo: "tritone_substitution",
    };
  }
  void modo;
  return null;
}

/**
 * Analiza un acorde en tonalidad/modo (subconjunto de analizar_en_tonalidad).
 */
export function analizarEnTonalidad(tonalidad, simbolo, modo = "ionian", { siguiente = null } = {}) {
  const tonicPc = noteToPc(tonalidad);
  const chord = parseChordSymbol(simbolo);
  const entry = {
    simbolo,
    notas: chord?.pitches || [],
    intervalos: [],
  };
  if (tonicPc == null) {
    return { ...entry, diatonico: false, error: "Tonalidad no reconocida", hints: [] };
  }
  if (!chord || chord.error) {
    return {
      ...entry,
      diatonico: false,
      error: chord?.error || "Símbolo no reconocido",
      hints: [],
    };
  }

  const degreeMap = MODE_DEGREES[modo] || MODE_DEGREES.ionian;
  const scale = scalePcs(tonicPc, modo);
  const interval = (chord.rootPc - tonicPc + 12) % 12;
  const chordPcs = chord.pitchClasses;
  const notasFuera = [...chordPcs]
    .filter((pc) => !scale.has(pc))
    .map((pc) => pcToNote(pc, FLAT_ROOTS.has(tonalidad)));

  if (interval in degreeMap && [...chordPcs].every((pc) => scale.has(pc))) {
    const grado = degreeMap[interval];
    const fnMap = FUNCTIONAL_MODES[modo];
    const funcion = fnMap && fnMap[interval] ? fnMap[interval][1] : null;
    const label = formatDegreeLabel(grado, chord.quality);
    return {
      ...entry,
      diatonico: true,
      grado,
      grado_label: label,
      funcion,
      tipo_funcion: funcion ? "tonal" : null,
      confianza: "alta",
      notas_fuera: [],
      hints: [],
      quality: chord.quality,
    };
  }

  const rootGrado = degreeMap[interval] || null;
  let sec = null;
  if (siguiente) {
    sec = analyzeByResolution(
      chord.rootPc,
      chordPcs,
      tonicPc,
      degreeMap,
      modo,
      scale,
      siguiente
    );
  }
  if (!sec) {
    sec = staticSecondary(chord.rootPc, chordPcs, tonicPc, degreeMap, modo);
  }

  const funcion = sec?.label || null;
  const roman = formatDegreeLabel(rootGrado || "?", chord.quality);
  return {
    ...entry,
    diatonico: false,
    grado: rootGrado,
    // Preferir romano en la etiqueta; V/X y SubV van como grado_label cuando no hay romano diatónico útil
    grado_label:
      funcion && (/^V\//.test(funcion) || funcion === "SubV" || funcion === "Backdoor")
        ? funcion
        : roman,
    funcion,
    funcion_detalle: sec?.detalle || null,
    tipo_funcion: sec?.tipo || null,
    confianza: sec && siguiente ? "alta" : sec ? "media" : null,
    notas_fuera: notasFuera,
    hints: [],
    quality: chord.quality,
  };
}

/**
 * Analiza una progresión completa (filosofía analizar_progresion).
 * @param {string} tonalidad
 * @param {string[]} acordes
 * @param {string} [modo]
 */
export function analizarProgresion(tonalidad, acordes, modo = "ionian") {
  const list = Array.isArray(acordes) ? acordes : parseLeadSheet(acordes);
  const analizados = list.map((sym, i) =>
    analizarEnTonalidad(tonalidad, sym, modo, {
      siguiente: i < list.length - 1 ? list[i + 1] : null,
    })
  );
  return {
    tonalidad,
    modo,
    simbolos: list,
    acordes: analizados,
    grados: analizados.map((a) => a.grado_label || a.grado || "?"),
  };
}

export function progresionParaUi(tonalidad, acordes, modo = "ionian", nombre = "") {
  const prog = analizarProgresion(tonalidad, acordes, modo);
  return {
    nombre,
    tonalidad,
    modo,
    acordes: prog.simbolos.map((sym, i) => {
      const a = prog.acordes[i];
      return {
        simbolo: sym,
        notas: a.notas,
        grado: a.grado_label || a.grado,
        funcion: a.funcion,
        tipo_funcion: a.tipo_funcion,
        diatonico: a.diatonico,
        confianza: a.confianza,
        hints: a.hints || [],
      };
    }),
  };
}

export const DEFAULT_LEADSHEET = "| Dm7 | G7 | Cmaj7 |";
export const EXAMPLE_PROGRESSIONS = Object.freeze([
  {
    label: "ii–V–I en C",
    tonalidad: "C",
    modo: "ionian",
    leadsheet: "| Dm7 | G7 | Cmaj7 |",
  },
  {
    label: "Andaluz (por arriba)",
    tonalidad: "A",
    modo: "aeolian",
    leadsheet: "| Am | G | F | E |",
  },
  {
    label: "V/V en C",
    tonalidad: "C",
    modo: "ionian",
    leadsheet: "| D7 | G7 | Cmaj7 |",
  },
  {
    label: "Modal Dorian",
    tonalidad: "D",
    modo: "dorian",
    leadsheet: "| Dm7 | Em7 | Dm7 | G7 |",
  },
]);
