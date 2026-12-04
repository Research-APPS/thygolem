# ThyGolem portfolio audit (read-only)

Scope limited to the five listed directories. **Verified** = observed in files/git. **Hypothesis** = inferred relationship or status not fully proven from those trees alone.

---

## Cross-project map (verified)

| Cluster | Relationship |
|--------|----------------|
| **Comedia** | `COMEDIA26/comedia_cortesana` (Django editor) **exports** JSON-LD into `COMEDIA_CORTESANA_PAGES` via `exportar_ontologia_pages` |
| **Comedia** | `DELIA_DJANGO/comedia_cortesana` and `COMEDIA26/...` share remotes `Research-APPS/comedia_cortesana` + upstream `thygolem/comedia_cortesana`, and many identical docs/scripts filenames |
| **Radio Micelio** | `comic-stage` **exports** adventures to a sibling `RADIO_MICELIO_WEB` path (`…/MIDI/WEB`) for radiomicelio.es; narrative code cites CORE/LexiMus `chains.py` |
| **Radio Micelio** | `CORE_RadioMicelio` is a separate multi-DB Django “CORE” with static Pages export; remote `iccmu/CORE_RadioMicelio` |

No evidence that Comedia and Radio Micelio share codebases beyond conceptual ontology/AIRAM branding.

---

## 1. `/Users/ivansimo/Documents/2025/ITEM/DELIA_DJANGO/comedia_cortesana`

### Identity
- **Verified:** Static web app for Teatro Español / Comedia cortesana catalog; live URL documented as `https://comediacortesana.github.io/comedia_cortesana/` (`README.md`).
- **Verified remotes:** `origin` → `Research-APPS/comedia_cortesana`; `upstream` → `thygolem/comedia_cortesana`. Last commit: `2025-12-18`.
- **Institution:** ITEM implied by parent path `…/ITEM/DELIA_DJANGO` and sibling Django README; this folder’s README brands “Sistema Completo - Teatro Español…”.
- **License:** **No `LICENSE` file** in this directory (verified absent).

### Top-level structure (excl. venv/caches)
- Docs: many `*.md` ops guides (`ARQUITECTURA_SUPABASE_PRINCIPAL.md`, `GITHUB_PAGES_*`, `GUIA_SUPABASE_*`, etc.)
- UI: `index.html` (~5.8k lines), `index_con_comentarios.html`
- Data: `datos_obras.json` (~2.4MB), backups, `obras_completas.csv`
- Automation: `sheets-github-sync*.gs`, `BACKUP_real_appscipt.gs`, `supabase_*.sql`, `supabase_frontend_code.js`
- Tooling: `environment.yml`, `scripts/`, `.github/workflows/`
- **Not present:** Django `apps/`, `manage.py` (verified)

### Dependencies
- `environment.yml` — Conda env `delia`, Python 3.11: supabase, selenium, Google API clients, pydantic, jsonschema…
- `scripts/requirements.txt` — same script stack (no Django)

### Architecture / modules
| Layer | Evidence |
|------|----------|
| Static UI + filters | `index.html` |
| Data file | `datos_obras.json` |
| Sheets → GitHub sync | `sheets-github-sync.gs`, `AUTOMATIZACION_SHEETS_GITHUB.md` |
| Auth/comments/edits | Supabase SQL + JS (`supabase_schema.sql`: `obras`, `comentarios`, `validaciones`, RLS helpers) |
| Ops scripts | `scripts/sync_to_supabase.py`, `sync_to_sheets.py`, `validate.py`, `diagnosticar_carga_datos.py`, tests under `scripts/` |
| CI | `.github/workflows/main_comedia-cortesana.yml` |

### Algorithms / models / APIs / UI / tests
- **Models:** Supabase tables (not Django). README tables referencing `apps/obras/models.py` describe a **Django schema that is not in this folder** (doc drift / copy from Django sibling).
- **APIs:** client-side Supabase; no local REST server.
- **UI:** single-page HTML filters/export/auth.
- **Tests:** `scripts/test_edicion_persistencia.py`, `ejecutar_tests.sh`, JSON test reports at root.

### Duplication / relationships
- **Verified:** Large filename overlap with COMEDIA26 (docs, `.gs`, `datos_obras*`, `scripts/` names). Same GitHub remotes as COMEDIA26.
- **Hypothesis:** This tree is the **GitHub Pages + Supabase** lineage / snapshot; Django moved/grew under COMEDIA26 while remotes stayed shared.

### Demo-static / status
- **Demo-static:** **High** — already Pages-oriented; needs hosted JSON + optional Supabase keys.
- **Status:** Docs/commits stop at **Dec 2025**; appears maintenance/ops-heavy static deploy, not the active editor.

---

## 2. `/Users/ivansimo/Documents/2025/ITEM/COMEDIA26/comedia_cortesana`

### Identity
- **Verified:** Django platform **DELIA** — FUENTESIX + CATCOM (+ O’Connor) for ITEM (`README.md`).
- **License:** **MIT**, Copyright 2025 ITEM (`LICENSE`).
- **Remotes:** same as #1 (`Research-APPS` / `thygolem`). Last commit: `2026-11-03`.
- **Deploy hint:** `Procfile` → `gunicorn teatro_espanol.wsgi`.

### Top-level structure
- Django: `manage.py`, `teatro_espanol/`, `apps/`, `templates/`, `static/`, `media/`, `db.sqlite3`
- Data/ETL: `data/`, `scripts/`, `NUEVOS_CORPUS_PRE_ETL/`, `GEMINI/`, large `datos_obras.json*`
- Legacy static: root `comedia.html`, `estadisticas.html`, `filtro_basico/`, `frontend/github-pages/`
- Docs: many root `*.md` + `docs/` (`WIKI_ONTOLOGIA_PAGES.md`, deployment)
- Config: `requirements.txt`, `requirements-dev.txt`, `environment.yml`, `env.example`, `.github/`

### Dependencies
- `requirements.txt`: Django 4.2, DRF, spectacular, cors, filter, psycopg2, celery/redis, pandas/numpy/plotly, Pillow, BS4, pypdf, gunicorn, whitenoise…
- `environment.yml` also present (conda path documented in `docs/deployment/`)

### Architecture / modules
| App | Role (models evidence) |
|-----|------------------------|
| `apps.obras` | `Obra`, taxonomies, PDF pages, comments, proposals, O’Connor, fusion/normalization, ontology export |
| `apps.autores` | `Autor`, `IdentidadExterna`, Zenodo export commands |
| `apps.lugares` | `Lugar`, space normalization |
| `apps.representaciones` | `Representacion`, `AutorComedias` |
| `apps.bibliografia` | `ReferenciaBibliografica` |
| `apps.usuarios` | custom `Usuario`, sessions/roles middleware |
| `apps.informes` | `Hallazgo`, `PropuestaEntidad` |

**APIs (verified in `teatro_espanol/urls.py`):** `/api/` (DRF apps), `/api/catalogo/`, `/api/datos-obras/`, plus HTML portals `/obras/`, `/autores/`, `/usuarios/`, `/informes/`, legacy `/legacy/`.

**Ontology Pages bridge:** `apps/obras/export_ontologia.py` + `management/commands/exportar_ontologia_pages.py` → default dest `~/Documents/CURSO_26_27/COMEDIA_CORTESANA_PAGES`.

**Algorithms / pipelines (commands):** import/normalize CATCOM & FUENTESIX, O’Connor load/link, UID generation, catalog CSV/JSON publish (`publicar_github.py`), identity enrichment, hallazgo generation, PDF page association scripts.

### UI / tests / scripts
- Django templates + admin; legacy static under `frontend/github-pages/` and `filtro_basico/`.
- Tests: `teatro_espanol/tests_urls.py`; script-level tests in `scripts/`; no large `tests/` package spotted at root.
- `scripts/`: import/merge/export/sync utilities (dozens of files).

### Duplication / relationships
- **Verified producer** of project #3.
- **Verified** retains / mirrors static Sheets-era assets also in #1 (`filtro_basico/`, sync `.gs`, shared docs).
- **Hypothesis:** COMEDIA26 is the **canonical editor**; DELIA folder is the older static+Supabase surface sharing history/remotes.

### Demo-static / status
- **Demo-static:** **Medium** — full app needs Django/Postgres; static slices exist (`frontend/github-pages/`, export to #3).
- **Status:** **Active** relative to #1 (commits into Nov 2026; rich management commands).

---

## 3. `/Users/ivansimo/Documents/CURSO_26_27/COMEDIA_CORTESANA_PAGES`

### Identity
- **Verified:** Static “wiki ontológica” for GitHub Pages; data exported from Django editor (`README.md`).
- **Remote:** `Research-APPS/COMEDIA_CORTESANA_PAGES`. Initial commit `2026-11-12`.
- **License:** none found.
- **Institution:** Comedia/ITEM ecosystem via docs + export namespace.

### Top-level structure
- `index.html`, `assets/app.js`, `assets/style.css`
- `data/{ontology,graph,index,meta}.json(ld)` (+ `.gitkeep`)
- `backups/` (local dated copies; gitignored per README)
- `config.example.js` / `config.local.js` (demo password gate)

### Dependencies
- None (static HTML/JS). Served via any static server / Pages.

### Architecture
- CATCOM-like search UI over exported graph (`README.md`).
- `data/meta.json` (**verified**): 2606 obras, 79 autores, 219 lugares, 4569 representaciones; sources `fuentesix`, `catcom`, `oconnor`; generated `2026-11-12`.

### Relationships
- **Verified consumer** of #2 (`exportar_ontologia_pages`, `docs/WIKI_ONTOLOGIA_PAGES.md` in COMEDIA26).

### Demo-static / status
- **Demo-static:** **Excellent** (purpose-built). Password gate is cosmetic, not real auth (`README.md`).
- **Status:** Snapshot ready; depends on re-export from Django for updates.

---

## 4. `/Users/ivansimo/Documents/CURSO_26_27/RADIO_MICELIO/teatro-comic/comic-stage`

### Identity
- **Verified:** Local Django “Comic Stage” prototype — narrated comics, adventures/zones, 3D/IK labs, export to radiomicelio.es (`README.md`, `AGENTS.md`).
- **Remote:** `Research-APPS/comic-stage`. Last commit `2026-11-27`.
- **License:** none found.
- **Institution:** Radio Micelio (path + `radiomicelio.es` wiring); not ITEM.

### Top-level structure
- `manage.py`, `comicstage/`, `stage/` (large app), `docs/`, `media/`, `db.sqlite3` (+ backups)
- `index.html`, `server.py`, `export_video.py`, `requirements.txt`
- `copias/` (local copies; treat as bulk/non-core)
- `AGENTS.md`, `CLAUDE.md`

### Dependencies
- `requirements.txt`: Django≥6, faster-whisper, OpenCV, spaCy + `es_core_news_md`, yt-dlp, sherpa-onnx; system FFmpeg/Poppler (README).

### Architecture / modules (`stage/`)
| Area | Files |
|------|--------|
| Media/timeline | `models.py` (`Scene`, `Narration*`, `TimelineClip`, `Resource`, `Folder`…), `editor_views.py`, `comic_video.py`, `speech.py`, `transcribe.py` |
| Adventures/ontology | `adventures.py`, `adventure_views.py`, `comic_vision.py` (OpenCV), `universe.py`, `ontology.py`, `narrative.py` |
| Export | `web_export.py` → `RADIO_MICELIO_WEB` (`comicstage/settings.py`: `…/MIDI/WEB`) |
| 3D / IK / gait | `ik.py`, `limbs.py`, `gait_lab*.py`, `mesh3d*`, `people3d*`, `pose.py`, `perspective3d.py` |
| Lore/quiz/FX | `lore*`, `quizzes*`, `fx/`, `effects.py` |
| Commands | `exportar_web`, `import_resources`, `traer_utilidades`, `copia_seguridad`, etc. |

### Algorithms
- OpenCV zone proposals/GrabCut (`comic_vision.py`); spaCy entity/relation extraction (`narrative.py`); local Whisper transcription; FABRIK/CCD IK (`ik.py`); noise-gate avatars (`speech.py` / README).
- **Verified** comment link to CORE: `narrative.py` mirrors LexiMus/`chains.py` rules (algorithm kinship, not a package import of CORE_RadioMicelio in-tree).

### APIs / UI / tests
- UI: Django templates + heavy static JS under `stage/static/`; root server on `:8766`.
- Tests: many `stage/test_*.py` (adventures, IK, mesh, gait, quizzes, YouTube…).
- AIRAM UI affordance documented in README (web dump / process panel)—local product chrome, not CORE’s Django AIRAM app.

### Relationships
- **Verified** coupling to radiomicelio.es web repo via path setting (sibling under `RADIO_MICELIO`, **outside** this audit folder).
- **Hypothesis:** conceptual AIRAM/ontology continuity with CORE; **no** direct import of `CORE_RadioMicelio` observed in settings.

### Demo-static / status
- **Demo-static:** **Low** for full product (Whisper/OpenCV/media/DB). Possible thin static demos of exported comic JSON only after web build.
- **Status:** **Very active** (late Nov 2026), large feature surface, local SQLite + media.

---

## 5. `/Users/ivansimo/Documents/2026/CORE_RadioMicelio`

### Identity
- **Verified:** “CORE Radio Micelio” — semantic library + research notebooks; Django local vs GitHub Pages static (`README.md`).
- **Remote:** `iccmu/CORE_RadioMicelio`. Last commit `2026-07-17` (docs-focused).
- **License:** none found.
- **Institution:** Radio Micelio / ICCMU (remote org); configurable `CORE_INSTITUTE_NAME` (`core_micelio/settings.py`, `docs/INSTANCE_CONTRACT.md`).

### Top-level structure
- Project: `manage.py`, `core_micelio/`, apps: `airam_app`, `cms_app`, `corpus_app`, `logs_app`, `ontologizar_app`, `research_app`
- Multi-DB sqlite files: `db_default|research|ontologizar|knowledge.sqlite3`
- Static export: `dist/`, `dist-ci-test/`, `index.html` redirect stub
- Ops: `Dockerfile`, `docker-compose.yml`, `requirements.txt`, `.github/workflows/deploy-pages.yml`, `scripts/`, `docs/`, `tests/`, `OntoArquetipos/`, `core_ontologia_musica_v0.1.jsonld`

### Dependencies
- Django 4.2.x, django-mptt, DRF, psycopg2, dotenv, gunicorn, spaCy (notes sibling `../AIRAM` package on `sys.path` in settings).

### Architecture
| Module | Role |
|--------|------|
| `cms_app` | Public biblioteca + `export_static_site` |
| `ontologizar_app` | Subjects, taxonomies (MPTT), concepts/relations; own DB router |
| `research_app` | Projects, markers, activities, notebooks; own DB |
| `airam_app` | Semantic graph `/airam/`, sessions/temario (local) |
| `corpus_app` | Corpus import (e.g. Quijote commands) |
| `logs_app` | Analytics/logging |

**URLs (`core_micelio/urls.py`):** `/biblioteca/`, `/cms/`, `/research/`, `/airam/`, `/ontologizar/`, `/logs/`, admin.

### Algorithms / data
- Wiki-link isolation by subject; attributed relations; curriculum seed (`seed_curriculum`); JSON-LD namespace `https://core.radiomicelio/ns/`; music ontology JSON-LD artifact at root.

### Tests / scripts
- Broad pytest/Django tests under `tests/{airam,cms,ontologizar,research,logs}_app/`.
- `scripts/build-static-site.sh`; CI deploy workflow documented in README.

### Relationships
- Sibling NLP path `../AIRAM` (outside audited dir).
- Shared product family with comic-stage via Radio Micelio / AIRAM naming; **no verified code dependency** on `comic-stage`.
- Unrelated to Comedia/ITEM trees except portfolio-level ownership.

### Demo-static / status
- **Demo-static:** **High** for biblioteca (`export_static_site` → `dist/` / `gh-pages`); CMS/research/AIRAM sessions stay Django-only.
- **Status:** Feature-complete skeleton with tests/Docker; last git activity mid-2026 (may be quieter than comic-stage).

---

## Portfolio notes (concise)

| Project | Stack | Institution | License | Static demo | Likely role |
|---------|-------|-------------|---------|-------------|-------------|
| DELIA `comedia_cortesana` | HTML + Sheets + Supabase | ITEM (path/docs) | — | Yes (live Pages) | Public/static+collab layer |
| COMEDIA26 `comedia_cortesana` | Django 4.2 + DRF + PG/SQLite | ITEM | MIT | Partial (+exporter) | Canonical catalog editor |
| `COMEDIA_CORTESANA_PAGES` | Static JSON-LD wiki | ITEM/Comedia | — | Yes | Read-only ontology backup/demo |
| `comic-stage` | Django 6 + CV/NLP/AV | Radio Micelio | — | Poor (full app) | Local creation studio → web |
| `CORE_RadioMicelio` | Django multi-DB + Pages export | Radio Micelio / ICCMU | — | Yes (biblioteca) | Semantic library “CORE” |

**Hypotheses only:** DELIA folder vs COMEDIA26 may be two checkouts/lineages of one GitHub project at different evolutionary stages; comic-stage↔CORE share design language more than code.