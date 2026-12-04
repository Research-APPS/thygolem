# AIRAM_CAPABILITIES — ThyGolem

Evaluación para usar AIRAM como **capa transversal** del portfolio en GitHub Pages, sin costes de inferencia LLM.

## Tesis verificada

AIRAM está diseñado como motor de **análisis lingüístico + grafo + verbalización por reglas**, no como chatbot LLM.

Evidencia:
- Paquete `airam` depende de **spaCy** (`pyproject.toml`), no de APIs generativas.
- `airam/theatre/verbalize.py`: verbalización ontológica Constemad → castellano por reglas.
- `airam/graph`: contrato unificado Entity → Relation → Context con adapters (parse, ontology, profile, conversation, story).
- Docs/CHANGELOG y filosofía “rules before ML” (`CLAUDE.md`).

Ollama/embeddings aparecen en **LEXIMUS_APP** y menciones RAG; son **adyacentes**, no el núcleo de AIRAM.

## Capacidades por capa

| Capa | Qué hace | Runtime actual | ¿Browser Pages? | Estrategia demo |
|------|----------|----------------|-----------------|-----------------|
| `parse()` / patterns | Archilexema, patrones léxicos, cláusulas | Python + spaCy | No (pesado) | Prefetch JSON fixtures |
| ontology classifier / discovery | Propiedades / familias | Python | No | Export resultados estáticos |
| lexicon store | Lookup DLE musical | Python + JSON corpus | Parcial | Servir subset JSON |
| graph merge/query | KG unificado | Python | Parcial | Compilar a JSON/JSON-LD |
| theatre verbalize | Explicar grafo teatral | Python reglas | **Sí (portátil)** | Reimplementar reglas en JS o pregenerar |
| story facets | Explorar facetas narrativas | Python | Parcial | Canon JSON + reglas JS |
| conversation analyze | Mensajes → estructuras | Python | No | Fixtures |
| airam_lab JS (RM WEB) | Labs música/story en cliente | JS / Web Audio | **Sí** | Ya existe en WEB |
| Django UIs (airam-app, bridges) | Explorar/micelio | Servidor | No en Pages | Screenshots o export estático |

## Principios de interacción (nd.md) — encaje técnico

| Principio | Viabilidad Pages | Notas |
|-----------|------------------|-------|
| Conocer contexto de app/componente | Alta | Metadatos en `portfolio-inventory.json` + página actual |
| Explicar qué ve el visitante | Alta | Verbalizer + plantillas por `entity_id` |
| Relacionar apps | Alta | `RELATIONSHIP_MAP` compilado a grafo JSON |
| Proponer recorridos | Alta | Registro explícito de operaciones (`allowed_actions`) |
| Navegar entre demos | Alta | Links internos del site |
| Ocultarse | Alta | Toggle UI |
| Mostrar procedencia | Alta | Campo `evidence` / `source_layer` del grafo |
| Sin popups/chat dominante | Alta | Panel lateral discreto (como propone nd.md) |

## Qué puede ejecutarse en el navegador ya

**Verificado en RM WEB `airam_lab/`:** motores JS de piano/armonía, story-lab, schemas, store — útiles como laboratorio, no como el parser spaCy.

**Portable con esfuerzo bajo:**
- Plantillas de verbalización (theatre/story) → JS.
- Navegación facetada sobre JSON precomputado.
- Registro de acciones permitidas por contexto.

**Requiere preproceso Python (offline):**
- `airam.parse()` sobre definiciones Leximus / textos demo.
- Clasificación ontológica masiva.
- Merges de grafos multi-capa.
- Cualquier dependencia de `es_core_news_md`.

## Arquitectura recomendada para ThyGolem Pages

```text
portfolio-inventory.json  ─┐
relationship graph JSON   ─┼─► airam-guide.js (panel)
precomputed explanations  ─┘
        │
        ├─ context = {page, projectId, moduleId}
        ├─ explain() from templates + facts
        ├─ related() from edges
        └─ suggest() from allowed_actions registry
```

No llamar a LLM en runtime. Si en el futuro se añade un modelo, debe ser opcional y explícito.

## Gaps / riesgos

1. **No hay LICENSE** en AIRAM → aclarar antes de extraer código a repo público.
2. Corpus léxico enriquecido puede tener restricciones LexiMus/ICCMU.
3. Evitar vender AIRAM como “ya guía todo el portfolio”: hoy es librería + puentes; la guía universal es **objetivo de diseño**.
4. Tests existen (`airam/tests/`) pero no se ejecutaron en esta auditoría (**no verificado green**).

## Próximo experimento mínimo (propuesta, no implementado aquí)

1. Compilar 20–30 nodos del inventario a JSON-LD.
2. Pregenerar `explain` para módulos OCR, jazz21, Comedia, AIRAM parse.
3. Panel AIRAM On/Off en `research-apps.github.io/thygolem`.
4. Medir: ¿el visitante entiende el hilo captura→experiencia sin chat?
