/**
 * Escritura YAML → nodos / aristas (filosofía YAML_BASE · Leximus/CORE).
 * Subconjunto de YAML suficiente para ontologías y taxonomías anidadas.
 * Grafo serializable + árbol HTML (sin js-yaml ni vis-network).
 */

/**
 * Parseador YAML mínimo: mapas por indentación, listas `-`, escalares.
 * @param {string} text
 * @returns {unknown}
 */
export function parseYamlSubset(text) {
  const rawLines = String(text || "")
    .replace(/\t/g, "  ")
    .split(/\r?\n/);

  const lines = [];
  for (const line of rawLines) {
    const cleaned = line.replace(/\s+$/, "");
    if (!cleaned.trim() || /^\s*#/.test(cleaned)) continue;
    lines.push(cleaned);
  }
  if (!lines.length) return {};

  let i = 0;

  function indentOf(line) {
    const m = line.match(/^ */);
    return m ? m[0].length : 0;
  }

  function parseScalar(raw) {
    const s = raw.trim();
    if (s === "" || s === "null" || s === "~") return null;
    if (s === "true") return true;
    if (s === "false") return false;
    if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s);
    if (
      (s.startsWith('"') && s.endsWith('"')) ||
      (s.startsWith("'") && s.endsWith("'"))
    ) {
      return s.slice(1, -1);
    }
    return s;
  }

  function peekIndent() {
    return i < lines.length ? indentOf(lines[i]) : -1;
  }

  function parseValue(baseIndent) {
    if (i >= lines.length) return null;
    const ind = peekIndent();
    if (ind < baseIndent) return null;
    const line = lines[i];
    const body = line.slice(ind);

    if (body.startsWith("- ")) {
      return parseList(baseIndent);
    }
    return parseMap(baseIndent);
  }

  function parseMap(baseIndent) {
    const map = {};
    while (i < lines.length) {
      const ind = peekIndent();
      if (ind < baseIndent) break;
      if (ind > baseIndent) {
        throw new Error(`Indentación inesperada: ${lines[i].trim()}`);
      }
      const body = lines[i].slice(ind);
      if (body.startsWith("- ")) {
        throw new Error("Se esperaba clave de mapa, hay ítem de lista");
      }
      const colon = body.indexOf(":");
      if (colon < 0) throw new Error(`Falta ':' en: ${body}`);
      const key = body.slice(0, colon).trim();
      const inline = body.slice(colon + 1).trim();
      i += 1;
      if (inline !== "") {
        map[key] = parseScalar(inline);
      } else if (peekIndent() > baseIndent) {
        map[key] = parseValue(peekIndent());
      } else {
        map[key] = null;
      }
    }
    return map;
  }

  function parseList(baseIndent) {
    const list = [];
    while (i < lines.length) {
      const ind = peekIndent();
      if (ind < baseIndent) break;
      if (ind > baseIndent) {
        throw new Error(`Indentación inesperada en lista: ${lines[i].trim()}`);
      }
      const body = lines[i].slice(ind);
      if (!body.startsWith("- ")) {
        throw new Error("Se esperaba ítem de lista (- )");
      }
      const rest = body.slice(2).trim();
      i += 1;

      if (rest === "") {
        if (peekIndent() > baseIndent) {
          list.push(parseValue(peekIndent()));
        } else {
          list.push(null);
        }
        continue;
      }

      // "- Bulería:" o "- Bulería: algo"
      if (rest.includes(":")) {
        const colon = rest.indexOf(":");
        const k = rest.slice(0, colon).trim();
        const inline = rest.slice(colon + 1).trim();
        const item = {};
        if (inline !== "") {
          item[k] = parseScalar(inline);
        } else if (peekIndent() > baseIndent) {
          item[k] = parseValue(peekIndent());
        } else {
          item[k] = null;
        }
        // Atributos hermanos al mismo indent+2 bajo el ítem (YAML_BASE style)
        // ya consumidos dentro de parseValue del valor.
        list.push(item);
      } else {
        list.push(parseScalar(rest));
      }
    }
    return list;
  }

  const rootIndent = indentOf(lines[0]);
  return parseValue(rootIndent);
}

/**
 * Misma filosofía que YAML_BASE.convertToGraph: árbol → { nodes, edges }.
 * @param {unknown} data
 * @param {string|null} [parentId]
 */
export function convertToGraph(data, parentId = null) {
  const nodes = [];
  const edges = [];
  let counter = 0;

  function processItem(key, value, parent) {
    counter += 1;
    const nodeId = parent ? `${parent}_${slug(key)}_${counter}` : `${slug(key)}_${counter}`;
    nodes.push({ id: nodeId, label: String(key), shape: "box" });
    if (parent) {
      edges.push({ from: parent, to: nodeId, label: "contains" });
    }

    if (value !== null && typeof value === "object") {
      if (Array.isArray(value)) {
        value.forEach((item, index) => {
          if (item !== null && typeof item === "object" && !Array.isArray(item)) {
            Object.entries(item).forEach(([k, v]) => processItem(k, v, nodeId));
          } else {
            const itemId = `${nodeId}_item_${counter}_${index}`;
            nodes.push({ id: itemId, label: String(item), shape: "box" });
            edges.push({ from: nodeId, to: itemId, label: "contains" });
          }
        });
      } else {
        Object.entries(value).forEach(([k, v]) => processItem(k, v, nodeId));
      }
    } else if (value !== undefined && value !== null) {
      const valueId = `${nodeId}_value_${counter}`;
      nodes.push({ id: valueId, label: String(value), shape: "box" });
      edges.push({ from: nodeId, to: valueId, label: "contains" });
    }
  }

  if (data !== null && typeof data === "object" && !Array.isArray(data)) {
    Object.entries(data).forEach(([k, v]) => processItem(k, v, parentId));
  } else if (Array.isArray(data)) {
    processItem("root", data, parentId);
  } else {
    processItem("value", data, parentId);
  }

  return { nodes, edges };
}

/**
 * Forma cercana a taxonomía CORE/Leximus: nodos con children[].
 * @param {unknown} data
 * @param {string} [rootLabel]
 */
export function toTaxonomyTree(data, rootLabel = "ROOT") {
  const leafKeys = new Set([
    "description",
    "compás",
    "compas",
    "type",
    "role",
    "name",
    "year",
    "style",
    "birthYear",
    "deathYear",
  ]);

  function walk(label, value) {
    const node = { name: String(label), children: [] };
    if (value !== null && typeof value === "object") {
      if (Array.isArray(value)) {
        value.forEach((item) => {
          if (item !== null && typeof item === "object" && !Array.isArray(item)) {
            Object.entries(item).forEach(([k, v]) => node.children.push(walk(k, v)));
          } else {
            node.children.push({ name: String(item), children: [] });
          }
        });
      } else {
        Object.entries(value).forEach(([k, v]) => {
          if (leafKeys.has(k) && (v === null || typeof v !== "object")) {
            node[k] = v;
          } else {
            node.children.push(walk(k, v));
          }
        });
      }
    } else if (value != null) {
      node.value = value;
    }
    return node;
  }

  if (data !== null && typeof data === "object" && !Array.isArray(data)) {
    const keys = Object.keys(data);
    if (keys.length === 1) {
      const k = keys[0];
      return walk(k, data[k]);
    }
    return walk(rootLabel, data);
  }
  return walk(rootLabel, data);
}

/** JSON-LD ligero (YAML_BASE.convertToJsonLd): context + datos. */
export function convertToJsonLd(data) {
  return {
    "@context": {
      name: "http://schema.org/name",
      description: "http://schema.org/description",
      contains: "http://purl.org/dc/terms/hasPart",
    },
    ...((data && typeof data === "object" && !Array.isArray(data)) ? data : { data }),
  };
}

/**
 * Render árbol anidado (sin vis-network).
 * @param {{ name: string, children?: any[] }} tree
 */
export function renderTreeHtml(tree) {
  function li(node) {
    const kids = Array.isArray(node.children) ? node.children : [];
    const meta = [];
    if (node.description) {
      meta.push(`<span class="yaml-meta">${escapeHtml(node.description)}</span>`);
    }
    if (node.value != null && typeof node.value !== "object") {
      meta.push(`<span class="yaml-meta">${escapeHtml(String(node.value))}</span>`);
    }
    const nested = kids.length
      ? `<ul class="yaml-tree">${kids.map(li).join("")}</ul>`
      : "";
    return `<li><span class="yaml-node">${escapeHtml(node.name)}</span>${meta.join(" ")}${nested}</li>`;
  }
  return `<ul class="yaml-tree yaml-tree-root">${li(tree)}</ul>`;
}

/**
 * Pipeline completo: YAML texto → grafo + taxonomía + JSON-LD.
 * @param {string} yamlText
 */
export function compileYamlAuthoring(yamlText) {
  const data = parseYamlSubset(yamlText);
  const graph = convertToGraph(data);
  const taxonomy = toTaxonomyTree(data);
  const jsonLd = convertToJsonLd(data);
  return {
    data,
    graph,
    taxonomy,
    jsonLd,
    stats: {
      nodes: graph.nodes.length,
      edges: graph.edges.length,
    },
  };
}

export const DEFAULT_ONTOLOGY_YAML = `Flamenco:
  description: Género musical y danza tradicional de Andalucía
  subGenres:
    - Bulería:
        description: Palo flamenco festero y rápido
        compás: 12 tiempos
    - Soleá:
        description: Palo flamenco profundo y solemne
        compás: 12 tiempos
    - Seguiriya:
        description: Palo flamenco dramático
        compás: 5 tiempos
  instruments:
    - Guitarra Flamenca:
        type: Cordófono
    - Cajón Flamenco:
        type: Percusión
  musicalElements:
    - Compás:
        description: Estructura rítmica fundamental
    - Falseta:
        description: Interludio instrumental de guitarra
    - Palmas:
        description: Acompañamiento rítmico con las manos
`;

export const DEFAULT_TAXONOMY_YAML = `Los nombres de la música:
  La faceta eventiva:
    Instrumentos:
      Cordófonos: null
      Aerófonos: null
      Membranófonos: null
    Géneros:
      Flamenco: null
      Jazz: null
  La faceta teórica:
    Intervalos: null
    Modos: null
    Compás: null
`;

function slug(s) {
  return String(s).replace(/[^\wÀ-ÿ]+/g, "_").replace(/^_|_$/g, "") || "n";
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
