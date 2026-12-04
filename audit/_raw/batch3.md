# ThyGolem portfolio inventory — local audit (read-only)

Scope limited to the five listed directories. **Verified** = observed in files/git. **Hypothesis** = inferred, not proven from these trees alone.

---

## 1. FULL_STORY  
`/Users/ivansimo/Documents/2026/RADIOMICELIO/FULL_STORY`

### Top-level structure (excl. `.git`, caches)
| Path | Role |
|------|------|
| `rm_project/` | Django project (`settings.py`, `urls.py`) |
| `narrative/`, `world/`, `cinematography/`, `production/` | Django apps |
| `sync/` | Bidirectional scene↔script sync engine |
| `templates/`, `static/{css,js}/` | UI |
| `tests/` | Project tests |
| `tools/pygame_rm/` | Prototype |
| `ideas/`, `SIM 1.0.md` | Design notes / exported scene JSON |
| `seed_data.py`, `manage.py`, `requirements.txt`, `db.sqlite3` | Ops / local DB |

No root `README.md` (**verified**).

### Dependencies
- `requirements.txt`: Django 6.0.5, pillow, asgiref, sqlparse (**verified**).
- Remote: `https://github.com/Research-APPS/FULL_STORY.git`; last commit `2026-05-18` (**verified**).

### Architecture & modules
**Verified:** Django monorepo for Radio Micelio “full story” production: hierarchy Project → Season → Episode → Scene (`narrative/models.py`), agents/places (`world/models.py`), cameras/shots (`cinematography/models.py`), sound/light/assets (`production/models.py`).

**Algorithm (verified):** `sync/engine.py` `SceneSyncEngine` maps camera–target distance ↔ shot types (`SHOT_DISTANCES` / canonical distances).

**API (verified):** `narrative/api_urls.py` — scene data/duration, agent/camera keyframes, shot update, scene export; also `api/personaje/<id>/` in `rm_project/urls.py`.

**UI (verified):** Templates under `templates/guion/` (`scene.html`, `scene_map.html`, `scene_terminal.html`) and `templates/personajes/`; home redirects to `/guion/`.

**Narrative/story (verified):** `NarrativeBlock`, `StoryDocument`/`StoryParagraph`, `TechnicalScript`; seed scene “Piloto — El bosque de sensores” in `seed_data.py`. Design dump in `SIM 1.0.md` (schema_version `1.0` scene JSON with cameras/keyframes).

**Tests/scripts (verified):** `tests/test_{narrative,cinematography,sync,timeline,serialization}.py`; `seed_data.py`; `tools/pygame_rm/rm_prototype.py`.

### Specialty tags
Narrative/story systems, cinematography sync — **yes**. Music/MIDI/NLP/lexicography/video-FX — **not present** in this tree (**verified** absence of those stacks).

### License / institution / demo-static / status
| Field | Assessment |
|-------|------------|
| License | **No LICENSE file** (**verified**). |
| Institution | **Hypothesis:** Research-APPS / Radio Micelio personal research; no university license text here. |
| Demo-static | **Low as pure static** (Django + SQLite). **Medium** via screenshots / exported JSON (`SIM 1.0.md`) / short recorded walkthrough of scene map. |
| Status | Early/internal prototype with tests + seeded RM content; DEBUG defaults; last remote activity May 2026 (**verified**). |

---

## 2. jazz21  
`/Users/ivansimo/Documents/CODE/jazz21`

### Top-level structure
| Path | Role |
|------|------|
| `src/jazz21/` | Library package |
| `tests/` | Pytest suite |
| `site/` | Static/Pyodide docs site (GitHub Pages) |
| `web/` | Small Django demo apps (`library`, `lydian`) |
| `scripts/` | Build helpers |
| `README.md`, `pyproject.toml`, `LICENSE`, `lydian_approach.md` | Docs/packaging |
| Large PDFs (Ron Miller / Zappa Lydian) | Reference corpora (not code) |

### Dependencies
- `pyproject.toml`: Python ≥3.10; `music21>=9.0`; optional `pytest`, `fretsy` (**verified**). Version **0.2.0**.
- `web/requirements.txt`: `django>=5.0,<6.0` (**verified**).
- Remote: `https://github.com/Research-APPS/jazz21.git`; CI + Pages workflows (**verified**). Last commit `2026-09-17`.

### Architecture & modules
**Verified** (README + `src/jazz21/`):
- `notation/` — lead-sheet parse, American chords → music21, MusicXML, **`progression_to_midi_bytes`**
- `symbols.py` — chord normalizer
- `guitar/` — CAGED shapes, SVG diagrams
- `lydian/` — Lydian chromatic / modal layer
- `manifest.py`, `scales_catalog.py`, `tonic_resolution.py`, `diatonic_tables.py`, `concepts.py`, `functional_labels.py`

Public API exports in `src/jazz21/__init__.py` (Spanish-oriented helpers: `analizar_progresion`, `notas_audio_de`, etc.).

**UI (verified):** Interactive guides at `site/` (Pyodide); public URL documented as `research-apps.github.io/jazz21`. Django under `web/` for library/lydian apps.

**Tests (verified):** Broad suite (`test_compose_engine`, `test_lydian_system`, `test_guitar_*`, `test_site_demos`, …).

### Specialty tags
Music processing, MIDI (export bytes), jazz harmony, guitar notation — **core**. Lexicography/narrative/video — **no**.

### License / institution / demo-static / status
| Field | Assessment |
|-------|------------|
| License | **MIT**, Copyright 2026 Research-APPS (`LICENSE`) (**verified**). |
| Institution | **Research-APPS** org; Intended Audience Education / Spanish classifiers in packaging (**verified**). **Hypothesis:** academic/research tooling for CHORDIA (README). |
| Demo-static | **Excellent** — already ships Pages + wheels + Spanish guides. |
| Status | Early-stage but tested; CI badges; reusable library layer (**verified** from README). |

---

## 3. LEXIMUS_APP  
`/Users/ivansimo/Documents/2026/LEXIMUS_APP`

### Top-level structure (code-focused; many root `.md` design docs)
| Path | Role |
|------|------|
| `leximus_project/` | Django settings (local/Azure/production) |
| `diccionario/` | Main app (models, views, templates, tasks, cache) |
| `accounts/` | Auth backends / templates |
| `OLLAMA/` | Taxonomy JSON + local LLM notes |
| `CORE/`, `DATA/`, `DATOS_DEFINITIVOS/`, `media/` | Data/docs/media (large) |
| `CONGRESO/` | Conference deck/scripts |
| `requirements.txt`, `docker-compose.yml`, `manage.py`, `startup.sh`, `web.config` | Deploy |
| Dozens of analysis/implementation `.md` | Design history |

### Dependencies
- `requirements.txt`: Django 4.2.7, DRF, CORS, PostgreSQL/`psycopg2`, **`pgvector`**, WhiteNoise, Azure email, **`music21`**, Pillow, openpyxl, django-mptt, django-q2, gunicorn, debug tooling (**verified**).
- `docker-compose.yml`: `pgvector/pgvector:pg16` (**verified**).
- Remote: `https://github.com/Research-APPS/LEXIMUS_APP.git`; Azure GH Action `main_leximus-app.yml`; last commit `2026-06-09` (**verified**).

### Architecture & modules
**Verified:** Collaborative lexicographic Django app for LexiMus: words/definitions, multi-dictionary, investigations, editorial proposals, hierarchical taxonomy (MPTT), ontology/JSON-LD export, AI classification batches, geo-temporal events, **harmonic progression ontology** models (`ProgresionArmonica`, `RolEnProgresion`, … in `diccionario/models.py`).

**APIs/UI (verified):** Template-heavy URLs in `diccionario/urls.py` (search, UUID word pages, JSON-LD export, user/role flows). DRF in deps; Azure production path documented in `README.md` / `README_AZURE.md`.

**NLP / AI (verified):** `OLLAMA/` taxonomy pipeline; management commands `describir_categorias_ollama.py`, `generar_embeddings_categorias.py`, `clasificar_definiciones_batch.py`; `claude_service.py`, django-q2 tasks; docs on semantic classification / ontological properties.

**Music + lexicography (verified):** `music21` dependency; commands `crear_acordes_ontologia.py`, `crear_progresiones_ontologia.py`; design docs `DISEÑO_SISTEMA_CLASES_MUSICALES.md`; taxonomy “Los nombres de la música” (`OLLAMA/LEEME.md`).

**Tests/scripts (verified):** `diccionario/tests.py`, `ejecutar_tests_mvp.sh`, many one-off import/classify/perf scripts at repo root.

### Specialty tags
Lexicography, ontology/SKOS-ish export, NLP/LLM classification, musical taxonomy — **yes**. Narrative video/FX site — **no** (congress PPTX only).

### License / institution / demo-static / status
| Field | Assessment |
|-------|------------|
| License | **No LICENSE** in tree (**verified**). |
| Institution | LexiMus research stack; **UCM** evidenced by `OLLAMA/Correo de Universidad Complutense de Madrid - Multimodal agents with Qwen3.5.pdf` (**verified** filename/presence). **Hypothesis:** LexiMus ≈ UCM-linked lexicography project (not a formal LICENSE affiliation statement). |
| Demo-static | **Poor as static site** (DB + auth + Azure). **Good narrative demo** via `CONGRESO/` materials + curated screenshots of word/ontology UI. |
| Status | Mature MVP beyond scaffold: Azure deploy, large model surface, performance/cache docs; active through mid-2026 (**verified**). |

---

## 4. suit-fx  
`/Users/ivansimo/Documents/CURSO_26_27/VIDEO_MICELIO/suit-fx`

### Top-level structure
```
configs/hsv_range.json
presets/{sismico,vaquero_atomico}.json
scripts/{calibrate_hsv,make_effects,gallery}.py
src/suit_fx/{mask,presets,effects/{registry,library}}.py
docs/{EFFECTS.md,gallery/,sample/}
README.md, requirements.txt
```

### Dependencies
- `requirements.txt`: `opencv-python>=4.9`, `numpy>=1.26` (**verified**).
- Remote: `https://github.com/Research-APPS/suit-fx.git`; last commit `2026-09-15` (**verified**).

### Architecture & modules
**Verified** (README + `docs/EFFECTS.md`):
1. HSV suit segmentation + morphological cleanup + temporal EMA (`mask.MaskTracker`)
2. `@effect` registry (`effects/registry.py`)
3. OpenCV effect library (`effects/library.py`)
4. Character presets as JSON chains (`presets.py`)
5. CLI render/gallery scripts

**Effects catalog (verified):** `heat_distortion`, `energy_trail`, `pixel_armor`, `aura`, `iridescent`, `rgb_split`, `noise_mask`, `radioactive_glitch` (+ gallery GIFs). Roadmap: GLSL via ModernGL (**documented, not implemented**).

**Tests:** None found (**verified**).

### Specialty tags
Video/FX, character suit segmentation (Radio Micelio “Vaquero Atómico” / Sísmico) — **yes**. MIDI/lexicography/NLP — **no**.

### License / institution / demo-static / status
| Field | Assessment |
|-------|------------|
| License | **No LICENSE** (**verified**). |
| Institution | Course path `CURSO_26_27/VIDEO_MICELIO`; Research-APPS remote. **Hypothesis:** teaching/lab for RM video pipeline. |
| Demo-static | **Excellent** — `docs/gallery/*.gif` + sample before/mask/after already portfolio-ready. |
| Status | Focused lab, small surface, documented gallery; GLSL pending (**verified**). |

---

## 5. MIDI/WEB (Radio Micelio static site)  
`/Users/ivansimo/Documents/CURSO_26_27/RADIO_MICELIO/MIDI/WEB`

### Top-level structure
| Path | Role |
|------|------|
| `build_site.py`, `*_pages.py`, `*_data.py`, `entities.py` | Static site generator (stdlib Python) |
| `content/` | `personajes.json`, `ontologia.json`, comics, perspectiva-3d |
| `assets_src/` | CSS/JS/images sources |
| `airam_lab/` | Client music/game/story labs (JS) |
| `docs/` | Generated GitHub Pages output (`CNAME` → `www.radiomicelio.es`) |
| `serve_local.py`, `editor_pages.py`, `ontology_editor.py` | Local editor (no Node/Django) |
| `tests/` | unittest suite |
| `README.md`, `AGENTS.md` | Ops + agent rules |

**Note (verified):** Path segment `MIDI` is parent folder naming; this repo is the **Radio Micelio public static WEB**, not a MIDI-file server. Music labs use Web Audio / MIDI pitch classes.

### Dependencies
- **No package manifest** — Python 3.9+ stdlib only for build/serve (**verified** README).
- Remote: `https://github.com/Research-APPS/WEB.git`; last commit `2026-11-08` (**verified**).

### Architecture & modules
**Verified:**
- Content → validate (`project_data.py`) → generate (`build_site.py`, `project_pages.py`, `comic_pages.py`, `utilidades_pages.py`) → `docs/`
- Ontology: Schema.org + `rm:` vocab + JSON-LD (`ontology_data.py`, `/ontologia/`)
- Local editor persists `content/*.json` + regenerates `docs/` (`serve_local.py`)
- Comics import contract from Comic Stage (`comic_pages.py`, `content/comic/`)
- Labs: chess, go, story-lab, piano/harmony (`airam_lab/piano_engine.js`, `harmonic_world.js`, `chord_voice.js`, `score_planner.js`, `musical_horizon.js`, …)
- Tecnologia page references **jazz21** / MCI (`README.md`)
- Perspective-3D utility is **source of truth** for rm_prod copies (`AGENTS.md`)

**Music/MIDI (verified):** Soundfont piano engine (CDN); chord/score planners build MIDI note lists; not Web MIDI hardware API as primary focus (**hypothesis:** pedagogical pitch-class MIDI, not DAW I/O).

**Tests (verified):** `tests/test_{project,editor,comic,utilidades}.py`.

### Specialty tags
Narrative/world site, ontology, comics, music pedagogy labs, light game labs — **yes**. Lexicography Django — **no**. Video FX — **linked thematically to RM**, code lives in suit-fx.

### License / institution / demo-static / status
| Field | Assessment |
|-------|------------|
| License | **No LICENSE** (**verified**). Public authorship rule: **Sísmico** only (`AGENTS.md`). |
| Institution | Radio Micelio / Research-APPS; live domain `www.radiomicelio.es` (**verified** CNAME). |
| Demo-static | **Best of the five** — already production static Pages; editor + labs runnable offline. |
| Status | Actively maintained (Nov 2026); dual sync with Django Comic Stage (**verified** docs). |

---

## Cross-project map (portfolio angles)

| Theme | Strongest evidence |
|-------|-------------------|
| Narrative / story systems | FULL_STORY (Django scene engine); WEB comics/story-lab |
| Music / MIDI / harmony | jazz21 (library + MIDI bytes); WEB airam_lab; Leximus musical ontology |
| Lexicography / NLP | LEXIMUS_APP (+ Ollama/embeddings/taxonomy) |
| Video / FX | suit-fx |
| Ontology / knowledge graphs | WEB JSON-LD; Leximus JSON-LD/UUID refs; FULL_STORY intent notes toward per-character ontology (**hypothesis** from `SIM 1.0.md` / ideas) |

**Shared org (verified):** all five remotes under `Research-APPS` on GitHub.

**License hygiene:** only **jazz21** has an explicit MIT license in-tree; others need clarification for portfolio redistribution.