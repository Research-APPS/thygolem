/**
 * Grafo ontológico del muestrario — entidades, propiedades, vecinos.
 */

export function indexOntology(onto) {
  const entities = new Map();
  for (const e of onto.entities || []) entities.set(e.id, e);

  const props = new Map();
  for (const p of onto.properties || []) props.set(p.id, p);

  const adj = new Map();
  const add = (from, edge) => {
    if (!adj.has(from)) adj.set(from, []);
    adj.get(from).push(edge);
  };

  for (const r of onto.relations || []) {
    const prop = props.get(r.prop) || { id: r.prop, label: r.prop };
    add(r.from, { to: r.to, prop: r.prop, label: prop.label, dir: "out" });
    const inv = prop.inverse || (prop.symmetric ? r.prop : null);
    if (inv) {
      const invProp = props.get(inv) || { id: inv, label: inv };
      add(r.to, { to: r.from, prop: inv, label: invProp.label, dir: "in" });
    } else if (prop.symmetric) {
      add(r.to, { to: r.from, prop: r.prop, label: prop.label, dir: "out" });
    }
  }

  return { onto, entities, props, adj };
}

export function getEntity(graph, id) {
  return graph.entities.get(id) || null;
}

export function neighbors(graph, id, { hops = 1, types = null } = {}) {
  const seen = new Set([id]);
  let frontier = [id];
  const edges = [];

  for (let h = 0; h < hops; h++) {
    const next = [];
    for (const cur of frontier) {
      for (const edge of graph.adj.get(cur) || []) {
        if (seen.has(edge.to)) continue;
        const ent = graph.entities.get(edge.to);
        if (types && ent && !types.includes(ent.type)) {
          // still traverse through non-matching? for hop collection skip add but allow bridge
        }
        seen.add(edge.to);
        edges.push({ from: cur, ...edge, entity: ent });
        next.push(edge.to);
      }
    }
    frontier = next;
  }

  if (types) {
    return edges.filter((e) => e.entity && types.includes(e.entity.type));
  }
  return edges;
}

export function relatedSampleIds(graph, seedId, { hops = 2 } = {}) {
  const ids = new Set();
  if (graph.entities.get(seedId)?.type === "Sample") ids.add(seedId);

  const edges = neighbors(graph, seedId, { hops });
  for (const e of edges) {
    if (e.entity?.type === "Sample" && e.entity.pageId) ids.add(e.entity.pageId);
    // if we landed on protocol/tech, one more hop to samples
    if (e.entity && ["Protocol", "Technology", "Concept"].includes(e.entity.type)) {
      for (const e2 of neighbors(graph, e.to, { hops: 1, types: ["Sample"] })) {
        if (e2.entity?.pageId) ids.add(e2.entity.pageId);
      }
    }
  }
  return [...ids];
}

export function entitiesForSample(graph, sampleId) {
  return neighbors(graph, sampleId, { hops: 1 });
}

export function propLabel(graph, propId) {
  return graph.props.get(propId)?.label || propId;
}

export function findEntitiesByLabel(graph, q) {
  const needle = q.trim().toLowerCase();
  if (needle.length < 2) return [];
  const hits = [];
  for (const e of graph.entities.values()) {
    const aliases = (e.aliases || []).join(" ").toLowerCase();
    if (
      e.label.toLowerCase().includes(needle) ||
      e.id.toLowerCase().includes(needle) ||
      aliases.includes(needle) ||
      (e.summary || "").toLowerCase().includes(needle)
    ) {
      hits.push(e);
    }
  }
  return hits;
}
