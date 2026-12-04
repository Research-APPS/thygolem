# ThyGolem portfolio inventory (read-only)

**Scope:** only the five listed directories.  
**Convention:** **Verified** = evidenced by files; **Hypothesis** = inferred, not proven by runtime.

---

## 1. teatrero_core

| Field | Content |
|---|---|
| **Name** | teatrero_core / CORE_TEATRERO (CONSTEMAD / CARTEMAD successor) |
| **Path** | `/Users/ivansimo/Documents/2026/VELEZ/teatrero_core` |
| **Problem** | Replace/extend Teatrero + CARTO maps with a Django hub: cartographic search, agent graph (constellations), festivals, publishers, TCE-SXXI datasets. |
| **Methods** | Excel/Sheets ETL → Django models; OSM maps; NetworkX graph viz; soft-delete + field curation; static HTML demos. |
| **Technologies** | Django 5.2, SQLite (`db.sqlite3`), openpyxl, networkx, dj-database-url, python-dotenv; PostgreSQL planned (commented). |
| **Inputs / outputs** | In: Zapier/Excel exports, Sheets (festivals/editorials), Emma constellation tables. Out: map UIs, graph/node views, curated CRUD, static demos under `DEMO/` and `exports/`. |
| **Implemented features (verified)** | Multi-app Django: `core`, `teatro_map`, `constemad_app`, `festivales`, `editoriales`, `cuentas`; models `Lugar`/`Obra`/`Persona`/`Critico` + graph `TipoRelacion`/`Relacion`/`Propiedad`; ETL helpers respecting `campos_curados`; security reports; static demo hub. |
| **Status** | **Functional prototype / staging** — live SQLite, known UX bug documented (`PROBLEMA-capa-vs-centro.md`); subprojects 1–5 documented; `6_TEATROXVI` legacy NLP tagging notebooks. |
| **Evidence files** | `README.md`, `requirements.txt`, `core_teatrero/settings.py`, `core/models.py`, `core/etl.py`, `constemad_app/{models,ontologia,grafo_viz}.py`, `DEMO/README.md`, `exports/*-demo`, `manage.py` |
| **Authorship / institution** | Teatrero / CARTEMAD; collaborators Julio, Emma, Carmen/Javi (docs); remote `Research-APPS/teatrero_core`; commits as `thygolem` / iccmu noreply. UCM email in `JAVI_DOCS/`. |
| **License** | **No project LICENSE found.** Only third-party licenses inside local `.venv`s. |
| **Demo potential** | **High** — `DEMO/` (static HTTP server) + `exports/{teatro-map,constemad,festivales,editoriales,core}-demo`. |
| **Related modules** | `1_TCE_SXXI`…`5_MAPA_*` data folders; `6_TEATROXVI` (Ollama tagging notebooks); AIRAM mentioned in exports (`airam.html`). |

**Distinctive tech identity:** cartography (OSM/CARTO migration), knowledge graph of theatre agents, editorial curation workflow.

**Hypotheses:** Production target DigitalOcean/dinahosting (`deploy/`); intended `core.teatrero.com` hub from DEMO copy.

---

## 2. ICCMU CORE

| Field | Content |
|---|---|
| **Name** | ICCMU_PROYECTOS / CORE (`core.iccmu.es`) |
| **Path** | `/Users/ivansimo/Documents/2025/UCM/ICCMU/CORE` |
| **Problem** | Single Django multi-domain deployment for ICCMU project webs (Fondos, Madmusic, Leximus, research, etc.) without breaking existing Azure `fondos_v1`. |
| **Methods** | Host-based URLConf; path-prefixed apps on `core.iccmu.es`; Wagtail CMS; DRF/OpenAPI; corpus NLP sidecars (CoNLL-U); static Wagtail export; 2FA (django-otp). |
| **Technologies** | Django 4.2, Wagtail 7.3, DRF + drf-spectacular, PostgreSQL/psycopg2, Azure storages/email, Pillow, rdflib, mptt, BeautifulSoup/lxml; optional music21/jazz21 (`requirements-chordia.txt`). |
| **Inputs / outputs** | In: XLSX imports, corpus text/CoNLL-U, Azure Blob media, Madmusic scrape config. Out: multi-site HTML, FAIR-ish corpus APIs, OpenAPI (`openapi.yaml`), static site exports. |
| **Implemented features (verified)** | Apps: `core`, `fondos_app`, `madmusic_app`, `leximus_app`, `leximus_corpus_app`, `research_app`, `logs_app`, `conciertos_app`, `sonare_app`, `chordia_app`, `chordia_simbologia`, `cms`, `test_app`; Leximus taxonomy/ontology; Leximus Corpus KWIC/cadenas/ontology; research projects/theses; concerts geocode; ~92 tests under `tests/`; Azure `startup.sh`. |
| **Status** | **Production-oriented / institutional** — README describes live host routing; rich ops docs; coverage artifacts present. |
| **Evidence files** | `README.md`, `requirements.txt`, `proyectos/settings.py`, `docs/LEXIMUS_CORPUS.md`, `CORE_RESEARCH_SPEC.md`, `STATIC_EXPORT_README.md`, `openapi.yaml`, `Makefile` |
| **Authorship / institution** | **ICCMU** (UCM); remote `iccmu/CORE`; Leximus / Fondos / Madmusic brand. |
| **License** | **No project LICENSE.** Institutional/Azure deployment implies publication constraints (**hypothesis:** not freely redistributable as-is). Corpus PDFs explicitly not in repo. |
| **Demo potential** | **Medium** — Wagtail static export system; local index of apps; heavy deps/Azure for full fidelity. |
| **Related modules** | Embedded/optional CHORDIA; `MAEZTU` research import; AIRAM/Leximus ontology line; `canonical/`, `scripts/`. |

**Distinctive tech identity:** multi-tenant institutional CMS; lexicographic ontology (MPTT); musicology corpus (CoNLL-U + RAE deep-links); RDF (`rdflib`).

**Hypotheses:** Some apps partially migrated or feature-flagged (`CORE_APPS_DESACTIVADAS` pattern mentioned for Chordia).

---

## 3. AIRAM

| Field | Content |
|---|---|
| **Name** | AIRAM (+ Leximus-oriented NLP; airam-app portal) |
| **Path** | `/Users/ivansimo/Documents/2026/AIRAM` |
| **Problem** | Turn Spanish lexicographic (and other patterned) text into traceable semantic structures without generative LLMs. |
| **Methods** | spaCy `es_core_news_md`; explicit pattern rules (archilexema, clause/discourse); optional ontology property discovery; domain packs (lexicon, geo, theatre, narrative/story). |
| **Technologies** | Python ≥3.11 library (`airam/pyproject.toml`: spaCy); Django 5.2 app suite (`airam-app/requirements.txt`); H3 maps; BS4/lxml crawler; numpy + Ollama embeddings noted for chat RAG; conda `environment.yml`. |
| **Inputs / outputs** | In: definitions / narrative / place text. Out: `ParseResult.to_dict()` JSON (archilexema, patterns, clauses, discourse, confidence); profiles/knowledge graphs; Django UIs. |
| **Implemented features (verified)** | `airam.parse()` API; modules `patterns`, `syntax`, `entities`, `ontology`, `theatre`, `story`, `geo_entities`, `conversation`; CHANGELOG 0.2.0 clauses/discourse + `docs/API_CONTRACT.md`; Django apps: `airamCore`, `terminologia_app`, `mapas_app`, `micelio_ia_app`, `crawler_app`, `obras_app`, `portal_app`, etc.; tests (~15 `test_*.py`). |
| **Status** | **Research library + functional prototype web** — documented as v0.4.0 in `CLAUDE.md`; philosophy: rules before ML. |
| **Evidence files** | `CLAUDE.md`, `leeme.md`, `contexto.md`, `airam/pyproject.toml`, `airam-app/requirements.txt`, `docs/AIRAM-ONTO.md`, `docs/API_CONTRACT.md`, `CHANGELOG.md` |
| **Authorship / institution** | **Iván Simó** (`CLAUDE.md`); Leximus / **ICCMU** (`docs/AIRAM-ONTO.md`); remote `Research-APPS/AIRAM`. |
| **License** | **No project LICENSE.** |
| **Demo potential** | **Medium–high** — explore UI / Bootstrap prototype from brief; static screenshots (`ejemplo1.png`); contract fixtures for offline demos. |
| **Related modules** | Consumed by CHORDIA (`airam_app`, `airam_bridge`); Leximus; FULL-STORY / Radio Micelio; teatrero export references. |

**Distinctive tech identity:** rule-based Spanish NLP → ontology discovery (AIRAM-ONTO); multi-domain semantic extraction.

---

## 4. MCI

| Field | Content |
|---|---|
| **Name** | MCI — Music Controller Interpreter |
| **Path** | `/Users/ivansimo/Documents/CURSO_26_27/MCI` |
| **Problem** | Live MIDI keyboard lab: record/quantize performance and train harmony against CHORDIA compose APIs. |
| **Methods** | MIDI I/O (mido/rtmidi), MIDI Learn for transport, metronome/quantize, music21 analysis helpers, HTTP client to CHORDIA compose endpoints, local HTML/JS UI + SSE. |
| **Technologies** | Python ≥3.10 package (`pyproject.toml`): mido, music21, numpy, sounddevice; pytest; no Django in-repo. |
| **Inputs / outputs** | In: MIDI notes/CC, CHORDIA API. Out: takes, scores, training UI at `:8765/training`, catalog/exercise artifacts. |
| **Implemented features (verified)** | CLI `mci` (`mci.cli:main`); modules `ports`, `transport`, `recorder`, `quantize`, `compose_client`, `coach`, `session`, `ui_server`, `temas`, `ejercicios`, `ontology`; rich UI (`mci/ui/*`); extensive tests (`tests/test_*.py`); CHORDIA API docs/catalog committed. |
| **Status** | **Functional lab / course-linked** (path under `CURSO_26_27`); v0.1.0. |
| **Evidence files** | `README.md`, `MAIN.md`, `pyproject.toml`, `mci/`, `CHORDIA_API_DOCS.md`, `CHORDIA_KNOWLEDGE_CATALOG.json`, `tests/` |
| **Authorship / institution** | ThyGolem / Research-APPS (`Research-APPS/MCI`); hard-coded local `CHORDIA_ROOT` / `AIRAM_ROOT` defaults in README. |
| **License** | **No project LICENSE.** |
| **Demo potential** | **Low–medium without hardware** — UI can run; full demo needs MIDI + running CHORDIA. Stress fixtures help scripted demos. |
| **Related modules** | Depends on CHORDIA compose API; optional AIRAM verbalization (`airam_verbalize.py`). |

**Distinctive tech identity:** real-time MIDI → symbolic harmony training loop.

---

## 5. CHORDIA

| Field | Content |
|---|---|
| **Name** | ChordIA / ChordIA-CM (`django-chordia`) |
| **Path** | `/Users/ivansimo/Documents/2026/CHORDIA` |
| **Problem** | Computational harmonic analysis (Scarlatti early opera corpus + jazz/extensions) and interactive research web for theory, composition, rhythm, guitar/TAB, OMR pipelines. |
| **Methods** | 6-module score pipeline (ms3/music21); FastAPI legacy viz (`web/`); Django app with ~205 URL routes / large REST surface; PulseLAB/PhraseLAB catalogs; OCR→OMR→solfeo/TAB model layers; YOLO pilot (`solfeo-train-pilot`). |
| **Technologies** | Django ≥4.2, music21, jazz21 (local path), fretsy, spaCy, mido; ms3/pandas for MuseScore; FastAPI+OSMD+Chart.js (`web/`); Node/Playwright capture kit; Ultralytics/torch for train pilot; uv.lock; RDF/JSON-LD ontologies. |
| **Inputs / outputs** | In: `.mscz`/MusicXML/MIDI, falsetas pages, curated progresiones. Out: `outputs/*_slices.json`, MusicXML/MIDI APIs, site ontology JSON-LD, guitar diagrams, OMR supervision APIs. |
| **Implemented features (verified)** | Pipeline scripts under `scripts/`; Django `chordia_app` (compose, pulselab, phraselab, falsetas/OMR, simbología DCML/jazz21, conversation-lab); `airam_app` + `airam_bridge`; `chordia_temas`; `MODELOS/` A–D; `PulseLAB/`, `PhraseLAB/`; `solfeo-capture-kit` (`private: true` npm); corpus inventories; large `db.sqlite3`. |
| **Status** | **Research + advanced functional platform** — README reports 25/26 arias analyzed; Django is primary app; FastAPI `web/` still present. |
| **Evidence files** | `README.md`, `pyproject.toml`, `requirements.txt`, `chordia_app/urls.py`, `scripts/*.py`, `MODELOS/README.md`, `PulseLAB/README.md`, `PhraseLAB/README.md`, `docs/SITE_ONTOLOGY.md`, `CLAUDE.md`, `web/app.py` |
| **Authorship / institution** | **MUSIF / SyG-2024** (`README.md`); LexiMus corpus coupling; remote `Research-APPS/CHORDIA`; ThyGolem commits. |
| **License** | **No project LICENSE.** `private/` gitignored (e.g. `falsetas_leiva`); capture kit marked private; PDFs of corpus noted as included — **publication care required**. Jazz `public-domain/` subtree exists. |
| **Demo potential** | **High** — FastAPI corpus/aria pages; Django compose/PulseLAB/PhraseLAB; static ontology docs; avoid shipping private/falsetas weights. |
| **Related modules** | MCI client; AIRAM bridge; ICCMU CORE optional `chordia_app`; jazz21; LexiMus. |

**Distinctive tech identity:** music analysis (harmony/voice-leading/cadence), symbolic composition APIs, rhythm/progression labs, OCR/OMR for flamenco falsetas/solfeo+TAB, tonal ontologies (RDF/JSON-LD).

---

## Cross-project map (verified links)

```text
AIRAM ──parse/API──► CHORDIA (airam_app / airam_bridge)
CHORDIA compose API ◄── MCI
CHORDIA / Leximus patterns ◄── ICCMU CORE (leximus_*, optional chordia)
teatrero_core ──theatre data/graph── (AIRAM theatre domain; separate product)
```

| Project | Stack core | Maturity | Best static demo |
|---|---|---|---|
| teatrero_core | Django maps/graph | Functional prototype | `DEMO/`, `exports/*-demo` |
| ICCMU CORE | Django multi-domain + Wagtail | Institutional / prod-oriented | Wagtail static export docs |
| AIRAM | spaCy library + Django | Research + prototype | Explore UI / contract fixtures |
| MCI | MIDI CLI + local UI | Functional lab | Limited without MIDI/CHORDIA |
| CHORDIA | Analysis pipeline + Django | Advanced research platform | `web/` + selected Django labs |

**License flag (all five):** no top-level open-source LICENSE; remotes mix `Research-APPS/*` and `iccmu/CORE`. Treat as **all rights reserved / institutional** until clarified.

**Not verified in this pass:** live deploy health, test suite greenness, completeness of every API against docs, or legal status of corpus PDFs/Sheets.