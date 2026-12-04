# PROJECT_INVENTORY — ThyGolem

Auditoría de solo lectura (2026-12-03). Hechos verificados vs hipótesis etiquetados.
Ámbito: 15 directorios de [`repos.md`](../repos.md) / [`nd.md`](../nd.md).

Filosofía transversal observada: **capturar → estructurar → relacionar → interpretar → experiencias interactivas**.

## Resumen

| ID | Nombre | Path | Remoto | Estado | Demo estática |
|----|--------|------|--------|--------|---------------|
| `proj:teatrero_core` | teatrero_core | `…/2026/VELEZ/teatrero_core` | Research-APPS/teatrero_core | Prototipo funcional | Alta (`DEMO/`, `exports/*-demo`) |
| `proj:iccmu_core` | ICCMU CORE | `…/2025/UCM/ICCMU/CORE` | iccmu/CORE | Institucional / prod | Media (export Wagtail) |
| `proj:airam` | AIRAM | `…/2026/AIRAM` | Research-APPS/AIRAM | Librería + prototipo web | Media–alta (fixtures/contratos) |
| `proj:mci` | MCI | `…/CURSO_26_27/MCI` | Research-APPS/MCI | Lab funcional | Baja–media (necesita MIDI/CHORDIA) |
| `proj:chordia` | CHORDIA | `…/2026/CHORDIA` | Research-APPS/CHORDIA | Plataforma avanzada | Alta (web/labs; sin `private/`) |
| `proj:comedia_delia_static` | Comedia (Pages+Supabase) | `…/ITEM/DELIA_DJANGO/comedia_cortesana` | Research-APPS/comedia_cortesana | Mantenimiento estático | Alta (Pages) |
| `proj:comedia_delia_django` | DELIA / Comedia Django | `…/ITEM/COMEDIA26/comedia_cortesana` | Research-APPS/comedia_cortesana | Activo (editor canónico) | Media (+ exporter) |
| `proj:comedia_pages` | Comedia ontology Pages | `…/COMEDIA_CORTESANA_PAGES` | Research-APPS/COMEDIA_CORTESANA_PAGES | Snapshot listo | Excelente |
| `proj:comic_stage` | comic-stage | `…/teatro-comic/comic-stage` | Research-APPS/comic-stage | Muy activo | Baja (app completa) |
| `proj:core_radiomicelio` | CORE Radio Micelio | `…/2026/CORE_RadioMicelio` | iccmu/CORE_RadioMicelio | Esqueleto con tests | Alta (biblioteca estática) |
| `proj:full_story` | FULL_STORY | `…/RADIOMICELIO/FULL_STORY` | Research-APPS/FULL_STORY | Prototipo temprano | Baja–media |
| `proj:jazz21` | jazz21 | `…/CODE/jazz21` | Research-APPS/jazz21 | Librería usable + Pages | Excelente |
| `proj:leximus_app` | LEXIMUS_APP | `…/2026/LEXIMUS_APP` | Research-APPS/LEXIMUS_APP | MVP maduro (Azure) | Baja como estático |
| `proj:suit_fx` | suit-fx | `…/VIDEO_MICELIO/suit-fx` | Research-APPS/suit-fx | Lab enfocado | Excelente (gallery GIFs) |
| `proj:rm_web` | Radio Micelio WEB | `…/RADIO_MICELIO/MIDI/WEB` | Research-APPS/WEB | Activo / producción estática | Excelente (`radiomicelio.es`) |

## Fichas (hechos verificados)

### proj:teatrero_core
- **Problema:** hub Django para mapas teatrales, constelaciones de agentes, festivales y editoriales (sucesor Teatrero/CARTEMAD).
- **Stack:** Django 5.2, SQLite, openpyxl, NetworkX.
- **Evidencia:** `README.md`, `core/models.py`, `constemad_app/`, `DEMO/`, `requirements.txt`.
- **Institución:** Teatrero / CARTEMAD; colaboradores documentados (Julio, Emma, Carmen/Javi).
- **Licencia:** no encontrada.

### proj:iccmu_core
- **Problema:** multi-dominio ICCMU (Fondos, Madmusic, Leximus, research, etc.).
- **Stack:** Django 4.2, Wagtail, DRF, Azure, rdflib, mptt; opcional music21/jazz21.
- **Apps verificadas:** `fondos_app`, `madmusic_app`, `leximus_app`, `leximus_corpus_app`, `research_app`, `chordia_app`, `sonare_app`, `cms`, …
- **Evidencia:** `README.md`, `QUICKSTART.md`, `STATIC_EXPORT_README.md`, `openapi.yaml`, `tests/`.
- **Institución:** ICCMU / UCM (`iccmu/CORE`).
- **Licencia:** no encontrada; restricciones institucionales probables (**hipótesis**).

### proj:airam
- **Problema:** texto castellano → estructuras semánticas trazables **sin LLM generativo** (spaCy + reglas).
- **Stack:** paquete `airam` (spaCy); Django `airam-app` (portal, mapas, terminología, micelio).
- **Módulos:** `parser`, `patterns`, `ontology`, `graph`, `lexicon`, `story`, `theatre`, `conversation`.
- **Evidencia:** `airam/pyproject.toml`, `airam/graph/README.md`, `docs/API_CONTRACT.md`, tests en `airam/tests/`.
- **Autoría:** Iván Simó (`CLAUDE.md`); Leximus/ICCMU en docs.
- **Licencia:** no encontrada.

### proj:mci
- **Problema:** laboratorio MIDI en vivo → cuantización/análisis → entrenamiento armónico vía API CHORDIA.
- **Stack:** Python package (`mido`, `music21`, UI local SSE `:8765`).
- **Evidencia:** `README.md`, `MAIN.md`, `mci/compose_client.py`, `mci/ui/`, `tests/`.
- **Relación:** depende de CHORDIA; verbalización opcional AIRAM (`airam_verbalize.py`).
- **Licencia:** no encontrada.

### proj:chordia
- **Problema:** análisis armónico simbólico + composición interactiva + labs ritmo/frase + pipeline OCR/OMR.
- **Stack:** Django, music21, jazz21, PulseLAB/PhraseLAB, FastAPI `web/`, YOLO pilot, RDF/JSON-LD.
- **Evidencia:** `README.md`, `chordia_app/`, `MODELOS/`, `PulseLAB/`, `PhraseLAB/`, `airam_bridge/`.
- **Contexto:** MUSIF / SyG-2024; LexiMus.
- **Licencia:** no encontrada; `private/` y corpus requieren cuidado de publicación.

### proj:comedia_delia_static / proj:comedia_delia_django / proj:comedia_pages
- **Hecho:** tres superficies del **mismo** ecosistema Comedia cortesana / DELIA (ITEM), no tres logros independientes.
  - Static+Supabase (DELIA_DJANGO) → Pages histórico.
  - Django COMEDIA26 → editor canónico (MIT ITEM).
  - COMEDIA_CORTESANA_PAGES → wiki ontológica estática exportada (`exportar_ontologia_pages`).
- **Meta Pages verificada:** 2606 obras, 79 autores, 219 lugares, 4569 representaciones (`data/meta.json`).

### proj:comic_stage
- **Problema:** estudio local de cómics narrados, zonas/aventuras, CV, IK/3D, export a WEB.
- **Stack:** Django 6, OpenCV, spaCy, Whisper, FFmpeg.
- **Evidencia:** `README.md`, `stage/`, `export` → path `…/MIDI/WEB`.
- **Licencia:** no encontrada.

### proj:core_radiomicelio
- **Problema:** “CORE” semántico Radio Micelio (biblioteca, ontologizar, research, AIRAM sessions) + export Pages.
- **Stack:** Django multi-DB SQLite, mptt, spaCy (path sibling AIRAM).
- **Evidencia:** `README.md`, `AIRAM_V1.md`, `cms_app`, `ontologizar_app`, `airam_app`, `Dockerfile`.
- **Licencia:** no encontrada.

### proj:full_story
- **Problema:** motor de escenas (guion ↔ cámara ↔ mundo) para Radio Micelio.
- **Stack:** Django 6; `sync/engine.py` distancia→tipo de plano.
- **Evidencia:** apps `narrative/world/cinematography/production`, `tests/`, `SIM 1.0.md`.
- **Licencia:** no encontrada.

### proj:jazz21
- **Problema:** capa jazz/lead-sheet sobre music21 (progresiones, guitarra CAGED, Lydian).
- **Stack:** Python lib + site Pyodide + mini Django demo.
- **Licencia:** **MIT** Research-APPS (**verificado**).
- **Demo:** `research-apps.github.io/jazz21`.

### proj:leximus_app
- **Problema:** diccionario colaborativo LexiMus (taxonomía, ontología, propuestas, Azure).
- **Stack:** Django 4.2, PostgreSQL/pgvector, mptt, music21, Ollama/embeddings.
- **Evidencia:** `diccionario/`, `README_AZURE.md`, `SISTEMA_ONTOLOGIA_README.md`.
- **Licencia:** no encontrada; vínculo UCM por materiales (**hipótesis** formal).

### proj:suit_fx
- **Problema:** segmentación HSV de traje + efectos OpenCV para vídeo RM.
- **Evidencia:** `src/suit_fx/`, `docs/gallery/`, presets Sísmico / Vaquero Atómico.
- **Licencia:** no encontrada.

### proj:rm_web
- **Problema:** sitio estático público Radio Micelio (ontología, cómics, labs AIRAM en JS).
- **Stack:** generador Python stdlib → `docs/`; CNAME `www.radiomicelio.es`.
- **Evidencia:** `build_site.py`, `airam_lab/`, `docs/ontology.jsonld`, tests.
- **Licencia:** no encontrada; autoría pública “Sísmico” (`AGENTS.md`).

## Hipótesis abiertas
- MCI: alcance exacto del curso vs producto portfolio.
- Volumen de solapamiento código Comedia DELIA vs COMEDIA26 (remotes compartidos).
- Grado de reutilización real de `airam` empaquetado vs copias de reglas en comic-stage/CORE.
