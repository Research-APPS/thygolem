# Inventario máquina — lote 1 (calma)

**Generado:** 2026-12-04  
**Ámbito:** `~/Documents` + `~/Desktop`  
**Método:** carpetas con marcadores de proyecto (`git`, `manage.py`, `package.json`, `pyproject.toml`, `requirements.txt`, Unity, Docker…) ordenadas por **mtime**; capturas de pantalla y carpetas de contraseñas **excluidas**.  
**Artefactos:**  
- [`MACHINE_INVENTORY.json`](MACHINE_INVENTORY.json) — crudo  
- [`MACHINE_INVENTORY_DEDUPED.json`](MACHINE_INVENTORY_DEDUPED.json) — deduplicado (realpath; evita dobles `AIRAM_STUDIO/workspaces/*`)

Esto **no** sustituye el capability map ni `repos.md`: es el censo previo. Habrá lotes siguientes (Downloads, repos GitHub remotos, NAS, etc.).

---

## Cifras (lote 1)

| Métrica | Valor |
|--------|------:|
| Entradas top-level Docs+Desktop | ~787 (muchas capturas en Desktop) |
| Candidatos tras scan | ~360 deduplicados |
| Con marcadores técnicos | mayoría |
| Ya en Studio / `repos.md` | ~24 rutas canónicas |
| **Fuertes y aún no en Studio** | **~158** (incluye scripts, forks, backups, demos) |

Desktop está **muy ruidoso** (miles de capturas / media). El valor de proyecto vive casi todo en **Documents**.

---

## Línea temporal de *buckets* en Documents (mtime carpeta)

De más reciente a más antiguo (solo directorios top-level relevantes):

| Época | Carpetas |
|-------|----------|
| **2026-12** | `CURRICULUM`, `AIRAM_STUDIO`, `CURSO_26_27` |
| **2026-11** | `2026`, `CORPUS`, `MondoSonoro`, `RADIOMICELIO`, `ArchivoCorreo` |
| **2026-07** | `AUTO-WP`, `ANTIINCENDIOS`, `AUTONOMO`, `VIDEOCLIP` |
| **2026-06** | `CODE`, `2025` |
| **2026-05…03** | `SEGURIDAD`, `MUSICA`, `PLATAFORMA_ICCMU_ES`, `CAPTURAS` |
| **2025** | `SCRIPTS`, `LEXIMUS DEMO`, `RADIO MICELIO 2025`, `DICIEMBRE 2024`… |
| **2024** | `TEATRERO_SXXI`, `MUSIF*`, `REACT*`, `ALTER SIM 2024`, `DIDONE`, `ITEM`, `UCM`, `LLM`… |
| **2023** | `AZURE_GPT`, `FONDOS_ICCMU`, `DIZO`, `WORDPRESS`, `RADIO MICELIO`, `MUSIF`, Qt/MuseScore… |

---

## Ya cubierto (Studio / portfolio)

Rutas canónicas que ya manejamos (no repetir como “hallazgo”):

- LexiMus, AIRAM, CHORDIA, jazz21, MCI, ICCMU CORE, teatrero, CORE_RadioMicelio, FULL_STORY, comic-stage, comedia26/pages, DELIA, midi WEB, suit-fx, cv_studio  

Ver `AIRAM_STUDIO/registry/projects.yaml` y `CURRICULUM/repos.md`.

---

## Huecos prioritarios (no están en Studio) — por familia

### A. Curso 26/27 · OCR / corpus (activo ahora)

| Ruta | Señales | Notas |
|------|---------|--------|
| `CURSO_26_27/PACO_RAPOSO_OCR` (+ `reviewer`) | Django | OCR teatro / revisión |
| `CURSO_26_27/airam_diplomatic_ocr_kit` | Python + reviewers | Kit OCR diplomático (+ zip en Desktop) |
| `CURSO_26_27/atorrente_ocr`, `OLIVA_OCR` | Django reviewer | Misma familia OCR |
| `CURSO_26_27/LEXIMUS_CORPUS` (+ MONITOR, mqtt) | Django | Corpus Leximus paralelo a app |
| `CURSO_26_27/JAVIER_HUERTA/maravillas` | Django | Proyecto docente/colab |

### B. UNED / armonía (oct 2026)

Carpeta `CURSO_26_27/UNED_CHORDIA/` con **varios repos git**: `hamon`, `chordia-visor`, `Rule-Engine`, `functional-tonal-analyzer`, `HarmonyBERT`, `ADN-Musical`, `corpus`, demos…  
→ Candidatos claros a rama **HHDD / computación musical**, distintos de CHORDIA “producto”.

### C. Automatizaciones / crawling (2026)

- `2026/AUTOMATIZACIONES/SCRAPPING_LEXIMUS/*` (ritmo, scherzo, iberoamericana…)  
- `OSAP_CRAWLING`, `ICCMU_MUSIC_INDEX` (Docker)  
- `CURSO_26_27/AUTOMATIZACIONES/simotics`, `archivo-correo-iccmu`  
- `METRICS_ALL`, `ICCMULOGS`, `CSUC_LLUIS`, `QUARK_OLIVA`  

### D. Radio Micelio (personal / campo de pruebas)

**No es ITEM.** Laboratorio propio para narrativa, labs, MIDI, FX, ensayos.

Además de FULL_STORY / comic-stage / WEB:

- `2026/RM_APP`, `universo`, `harmonic-lab`, `ctr_cvlt`, `UNIVERSOII/*`  
- `2025/RM/*` (radiomicelio_project, backends, PDF_TO_IMP)  
- `RADIO MICELIO`, `RADIO MICELIO 2025`, `StudioRADIOMICELIO`  

Muchas **versiones / forks** — inventariar como *una línea personal*, no como 15 logros ni como trabajo ITEM.

### E. Leximus histórico

- `2025/LEXIMUS/LEXIMUS_DJANGO`, `LEXIMUS_V1`, demos  
- `2026/LEXIMUS/AKAL/*` (extracción, API)  
- Desktop: `LexiMus_Gemini_OCR_*`, zips taxonomía  

### F. ITEM (institucional) — no confundir con Radio Micelio

**Radio Micelio es proyecto personal / sandbox.** No va bajo ITEM.

ITEM en máquina (familia a tratar junta):

| Línea | Rutas típicas | Notas |
|-------|---------------|--------|
| **Paco Raposo** | `CURSO_26_27/PACO_RAPOSO_OCR` (+ kits OCR diplomático afines) | OCR / ediciones teatrales |
| **Julio Vélez** | `2026/VELEZ/teatrero_core`, `TCE-XXI`, `CORE_TEATRERO`, `2025/JULIO VELEZ` | TCE-XXI puede vivir *dentro* de `teatrero_core` (`1_TCE_SXXI`) **y** como árbol aparte `VELEZ/TCE-XXI` — mismo eje, no RM |
| **Javier Huerta** | `CURSO_26_27/JAVIER_HUERTA/maravillas` | Django Maravillas |
| **Comedia / DELIA** | `2025/ITEM/COMEDIA26`, `DELIA_DJANGO`, variants `_pr` / `_clean` | Catálogo cortesano |

Extras: `AUTO-WP/TeatreroDocker`, `QUIJOTE_STUDIO` (cercanos a Raposo/teatro).  

### G. Otros productos con `manage.py` / git

| Ruta | Qué parece |
|------|------------|
| `ANTIINCENDIOS` | Django (julio 2026) |
| `2026/SONARE`, `SONARE_BACK_SURE`, `2025/SONARE*` | Línea Sonare |
| `2026/armoniaModal`, `COMPONER` | Música / composición |
| `2026/CHORDIA/solfeo-train-pilot`, `solfeo-capture-kit` | OMR/solfeo labs |
| `FOTOS Y VIDEOS IVAN/fotolab` | Python foto |
| `CORPUS/MondoSonoro` | Corpus prensa musical |
| `Magenta`, `MUSIF*`, `TEST_MUSIF*` | Experimentos MIR 2023–24 |
| `ALTER SIM 2024`, `REACT*`, `sim_v1` | Alter Sim / React legacy |
| `AZURE_GPT`, `LLM`, `ENCRYPT` | Infra / ensayos |
| `DIDONE`, `DIZO` | Partituras / web antiguas |
| `HOUZE_2024`, `STUDIO S`, `STUDIO SIM` | Estudios / marcas |

### H. Desktop (poco código, más kits)

- `airam_diplomatic_ocr_kit_v1.0.0.zip`  
- `LexiMus_Gemini_OCR_MK16468_p1-5`  
- `madmusic-offline`, `testUnityWeb`, `Qtapps`, `ICCMU`, `REPOS` (viejos)  

---

## Ya en timeline HHDD/IoT pero incompleto en Studio

El muestrario Pages cubre lo canónico. Tras este censo, lo más urgente para **no perder**:

1. Familia **OCR diplomático / Raposo / Atorrente / Oliva**  
2. **LEXIMUS_CORPUS** + scrapers Leximus  
3. Cluster **UNED_CHORDIA**  
4. Línea **Sonare** + **armoniaModal**  
5. Deduplicar **Radio Micelio** (una ficha, muchas carpetas)  

---

## Excluido a propósito

- Capturas / grabaciones de pantalla  
- `Contraseñas de Chrome*` (sensible — no inventariar ni abrir en portfolio)  
- `node_modules`, venvs, basura de build  
- Partituras sueltas PDF sin repo (DIDONE: corpus documental, lote aparte)

---

## Cómo seguir (lotes)

| Lote | Qué | Criterio |
|------|-----|----------|
| **1** | este documento | Docs + Desktop markers |
| **2** | ficha por familia A–C | 1 párrafo + branch ICCMU/ITEM/IoT + si entra en ontología |
| **3** | Downloads + repos `thygolem` remotos | cruzar con GitHub |
| **4** | Deprecar / archivar | backups (`*_bak`, `copia`, `pr`) |

No hay que meter 158 entradas en el CV: hay que **clasificar** y elegir anclas.

---

## Lectura rápida

- El trabajo vivo 2026-11/12 está en `CURSO_26_27` + `2026/*` + `AIRAM_STUDIO`.  
- Hay **mucho más** que el launcher: OCR kits, UNED, scrapers, Sonare, RM versiones, Alter Sim legacy, MUSIF.  
- Siguiente paso natural: lote 2 — fichas cortas solo de familias A–C y enganche a `showcase-ontology.json` / Studio.
