# MODULE_INVENTORY — ThyGolem

Componentes con identidad tecnológica propia (no 1:1 con repositorio).  
`status`: `functional` | `prototype` | `research` | `gt` | `planned`.

## Módulos transversales (filosofía nd.md)

| ID | Módulo | Proyectos de origen | Estado | Evidencia |
|----|--------|---------------------|--------|-----------|
| `mod:ocr_hybrid` | OCR híbrido (página→texto+bboxes) | CHORDIA `MODELOS/v00` | functional / GT-supporting | `MODELOS/v00_falsetas_ocr_hibrido/DESCRIPCION.md` |
| `mod:layout_zones` | Extracción de zonas tipadas | CHORDIA v01 + comic-stage | gt | `MODELOS/v01_…/DESCRIPCION.md`, comic-stage adventures |
| `mod:omr_regions` | Clasificación regiones + OMR ligero | CHORDIA v02, solfeo-train-pilot | research / pilot | `MODELOS/v02_…`, `solfeo-train-pilot/` |
| `mod:symbolic_tab` | Transcripción solfeo/TAB → MusicXML/ChordIA | CHORDIA v03 | prototype / parcial | `MODELOS/v03_…/DESCRIPCION.md` |
| `mod:semantic_engine` | Motor semántico no generativo | AIRAM (+ bridges) | functional library | `airam/parser.py`, `ontology/`, `graph/` |
| `mod:verbalizer` | Verbalización por reglas | AIRAM theatre/story; MCI | prototype–functional | `airam/theatre/verbalize.py`, `mci/airam_verbalize.py` |
| `mod:kg_contract` | KnowledgeGraph Entity–Relation–Context | AIRAM graph | functional | `airam/graph/README.md` |
| `mod:fair_interop` | FAIR / APIs / export estático | ICCMU CORE, CORE_RM, Comedia Pages | functional (parcial) | `STATIC_EXPORT_README.md`, OpenAPI, JSON-LD exports |
| `mod:music_engine` | Motor musical simbólico | CHORDIA, jazz21, MCI | functional | compose APIs, `jazz21`, MIDI loop |
| `mod:infra_automation` | Infra / sync / deploy | Comedia Sheets sync, Azure, Docker | functional | `.gs`, Azure workflows, Dockerfiles |

## Módulos por dominio

### Computación musical
| ID | Nombre | Origen | I/O | Estado | Evidencia |
|----|--------|--------|-----|--------|-----------|
| `mod:chordia_compose` | Compose API (acordes, diatónico, inversión) | CHORDIA | HTTP JSON | functional | `CHORDIA_API_DOCS.md` (MCI), `chordia_app` |
| `mod:pulselab` | PulseLAB ritmo / catálogo | CHORDIA/PulseLAB | corpus → patrones | research | `PulseLAB/chordia_pulselab/` |
| `mod:phraselab` | PhraseLAB progresiones | CHORDIA/PhraseLAB | catálogo progresiones | research | `PhraseLAB/` |
| `mod:jazz21_notation` | Lead-sheet / MIDI bytes / guitarra | jazz21 | symbols → music21/MIDI/SVG | functional | `src/jazz21/` |
| `mod:jazz21_lydian` | Sistema Lydian cromático | jazz21 | análisis modal | functional | `src/jazz21/lydian/` |
| `mod:mci_midi_loop` | Captura MIDI + training UI | MCI | MIDI → takes/score | functional lab | `mci/recorder.py`, `mci/ui/` |
| `mod:web_harmony_lab` | Labs armonía en navegador | RM WEB `airam_lab` | Web Audio / pitch classes | prototype | `airam_lab/piano_engine.js`, `harmonic_world.js` |

### Lexicografía / NLP
| ID | Nombre | Origen | Estado | Evidencia |
|----|--------|--------|--------|-----------|
| `mod:airam_parse` | Parser definiciones (archilexema, patrones) | AIRAM | functional | `airam/parser.py`, `patterns.py`, tests |
| `mod:airam_ontology_discover` | Descubrimiento de propiedades ontológicas | AIRAM | research | `airam/ontology/` |
| `mod:airam_lexicon_store` | Store léxico DLE musical | AIRAM lexicon | functional fase 1 | `airam/lexicon/` |
| `mod:leximus_dict` | App diccionario colaborativo | LEXIMUS_APP | functional MVP | `diccionario/` |
| `mod:leximus_taxonomy` | Taxonomía MPTT + embeddings | LEXIMUS_APP | functional | OLLAMA cmds, mptt models |
| `mod:leximus_corpus_kwic` | Corpus KWIC / CoNLL-U | ICCMU CORE | functional | `leximus_corpus_app`, docs |

### Humanidades Digitales / teatro
| ID | Nombre | Origen | Estado | Evidencia |
|----|--------|--------|--------|-----------|
| `mod:constemad_graph` | Grafo agentes/obras teatrales | teatrero_core | prototype | `constemad_app/` |
| `mod:teatro_map` | Mapa cartográfico lugares | teatrero_core | prototype | `teatro_map/`, DEMO |
| `mod:comedia_catalog` | Catálogo obras/filtros | Comedia static+Django | functional | `index.html`, `apps.obras` |
| `mod:comedia_ontology_wiki` | Wiki JSON-LD obras | COMEDIA_PAGES | functional snapshot | `data/*.jsonld` |
| `mod:delia_etl` | ETL CATCOM/FUENTESIX/O’Connor | COMEDIA26 | functional | management commands |

### Narrativa / audiovisual
| ID | Nombre | Origen | Estado | Evidencia |
|----|--------|--------|--------|-----------|
| `mod:story_graph` | StoryGraph facetas narrativas | AIRAM story | prototype | `airam/story/` |
| `mod:comic_vision` | Zonas/visión cómic | comic-stage | prototype | `stage/comic_vision.py` |
| `mod:comic_export_web` | Export aventuras → WEB | comic-stage → WEB | functional | `web_export.py` |
| `mod:scene_sync` | Sync cámara↔plano | FULL_STORY | prototype | `sync/engine.py` |
| `mod:suit_fx_pipeline` | Máscara traje + FX | suit-fx | functional lab | `suit_fx/effects/library.py` |
| `mod:rm_static_sitegen` | Generador sitio RM | WEB | functional | `build_site.py` |

### Conocimiento / FAIR
| ID | Nombre | Origen | Estado | Evidencia |
|----|--------|--------|--------|-----------|
| `mod:fondos_fair` | Fondos documentales | ICCMU CORE | prod-oriented | `fondos_app` |
| `mod:wagtail_static_export` | Export CMS → HTML | ICCMU CORE | functional | `STATIC_EXPORT_README.md` |
| `mod:ontologizar` | Taxonomías/sujetos multi-DB | CORE_RadioMicelio | prototype | `ontologizar_app` |
| `mod:rm_jsonld` | Ontología Schema.org + rm: | WEB | functional | `docs/ontology.jsonld` |

## Duplicados / versiones (verificar antes de presentar como logros distintos)
1. **Comedia:** DELIA_DJANGO static ≈ capa pública; COMEDIA26 ≈ editor; PAGES ≈ export. Presentar como **un proyecto, tres capas**.
2. **CORE naming:** ICCMU CORE ≠ CORE_RadioMicelio (productos distintos, patrón arquitectónico similar).
3. **AIRAM:** librería `Research-APPS/AIRAM`, apps embebidas en CHORDIA (`airam_bridge`), CORE_RM (`airam_app`), labs JS en WEB.
4. **OCR/OMR:** pipeline A–D en CHORDIA; GT de zonas vive también en comic-stage.

## Candidatos a ficha+demo propia (prioridad)
1. `mod:jazz21_notation` — ya público MIT + Pages.
2. `mod:airam_parse` + `mod:kg_contract` — demo JSON precalculada.
3. `mod:comedia_ontology_wiki` — ya estático.
4. `mod:suit_fx_pipeline` — gallery GIFs.
5. `mod:chordia_compose` — UI mínima con respuestas precargadas.
6. `mod:ocr_hybrid` / `mod:layout_zones` — demos con páginas de ejemplo (sin pesos privados).
