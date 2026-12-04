# TECHNOLOGY_MAP — ThyGolem

Mapa de tecnologías observadas en los 15 directorios auditados.  
Categoría portfolio (nd.md): **Humanidades Digitales** como dominio de aplicación; la especialización técnica es transversal.

## Capas técnicas

```text
Captura          Estructura           Relación            Interpretación       Experiencia
MIDI/OCR/OMR  →  modelos/ETL/JSON  →  grafos/ontología →  parse/verbalize   →  demos/UI/Pages
CV/Sheets/PDF →  Django/SQLite/PG  →  JSON-LD/RDF/MPTT →  spaCy/rules/labs  →  maps/comics/FX
```

## Stack por familia

| Familia | Tecnologías verificadas | Proyectos |
|---------|-------------------------|-----------|
| Web apps | Django 4.2–6, DRF, Wagtail, templates, WhiteNoise | CORE, CHORDIA, LEXIMUS, Comedia, teatrero, comic-stage, FULL_STORY, CORE_RM, AIRAM-app |
| Estático / Pages | HTML/JS, generadores Python, JSON-LD | Comedia Pages, RM WEB, jazz21 site, teatrero DEMO, CORE static export |
| NLP | spaCy `es_core_news_md`, patrones, (Ollama/embeddings en Leximus) | AIRAM, comic-stage, CORE_RM, LEXIMUS |
| Música simbólica | music21, jazz21, ms3, MusicXML, MIDI (mido/rtmidi) | CHORDIA, MCI, jazz21, Leximus ontology |
| Visión / AV | OpenCV, YOLO/Ultralytics (pilot), Whisper, FFmpeg | CHORDIA MODELOS, comic-stage, suit-fx |
| Datos / FAIR | PostgreSQL, SQLite multi-DB, openpyxl, pandas, pgvector | CORE, Leximus, Comedia ETL |
| Semántica | rdflib, JSON-LD, MPTT taxonomías, SKOS-ish | CORE, AIRAM graph, WEB ontology, Comedia export |
| Infra | Azure, Docker, GitHub Actions, Supabase, Sheets Apps Script | CORE, Leximus, Comedia, CORE_RM |
| Front labs | Web Audio, Pyodide, Chart.js/OSMD (CHORDIA web) | jazz21, RM WEB, CHORDIA `web/` |

## Competencias demostrables (evidencia → claim)

| Competencia | Evidencia fuerte | Claim seguro para portfolio |
|-------------|------------------|-----------------------------|
| Ingeniería de software científica | CHORDIA + jazz21 + tests | Diseño de pipelines y librerías musicales |
| NLP / semántica sin LLM | AIRAM parse + ontology + tests | Extracción estructurada y verbalización por reglas |
| Ontologías / grafos | AIRAM graph, WEB JSON-LD, Comedia ontology | Modelado Entity–Relation–Context y publicación JSON-LD |
| ETL / interoperabilidad | Comedia imports, Leximus CSV, Fondos | Normalización de corpus heterogéneos |
| Visión artificial aplicada | suit-fx, comic_vision, OMR pilots | Segmentación y pipelines documentales (piloto OMR) |
| Sistemas interactivos | MCI MIDI, RM labs, comic-stage | Interfaces de experimentación en vivo |
| Publicación estática | WEB, Comedia Pages, jazz21, demos | Demos sin servidor / GitHub Pages |
| Infra Azure / ops | CORE, Leximus startup/workflows | Despliegue institucional (atribuir ICCMU/UCM) |

## Taxonomía de navegación propuesta (ThyGolem)

Alineada con nd.md, no con “carpeta = categoría”:

1. **Semantic Knowledge Engine** — AIRAM, ontologías, verbalización  
2. **Computational Music Engine** — CHORDIA, jazz21, MCI, Pulse/Phrase  
3. **OCR / OMR Lab** — MODELOS v00–v03, comic-stage GT  
4. **FAIR Data & Interoperability** — Fondos, exports, APIs, JSON-LD wikis  
5. **Digital Humanities applications** — Comedia, teatrero, Leximus (dominio)  
6. **Narrative & audiovisual systems** — FULL_STORY, comic-stage, suit-fx, RM WEB  
7. **Infrastructure & Automation** — Azure, Docker, Sheets sync, static exporters  

## Huecos tecnológicos (no inventar capacidades)
- No hay evidencia de computación cuántica / HPC en estos 15 paths.
- OMR completo a MusicXML de falsetas: **parcial / planned** (v03).
- AIRAM en navegador puro: parcial (labs JS + fixtures); motor spaCy es Python.
- LLM: presente en Leximus/Ollama como **opcional**; no es el núcleo filosófico de AIRAM.
