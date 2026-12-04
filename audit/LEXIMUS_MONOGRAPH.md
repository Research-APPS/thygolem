# LEXIMUS — auditoría monográfica

**Fecha:** 2026-12-03  
**Alcance:** repositorios y artefactos locales accesibles; sin inventar métricas ni publicar datos institucionales no autorizados.  
**Fuentes principales:** `2026/LEXIMUS_APP`, `2025/LEXIMUS/LEXIMUS_DJANGO`, `2026/LEXIMUS` (extracciones), `CURSO_26_27/LEXIMUS_CORPUS`, apps embebidas en `ICCMU/CORE`, guion de congreso y reportes de mapeo.

---

## 1. Veredicto

LEXIMUS es el **proyecto insignia** de la trayectoria científico-tecnológica: concentra lexicografía musical, taxonomía ontológica, importación RAE/DLE, OCR/extracción documental, corpus lingüístico, revisión colaborativa e interoperabilidad (JSON-LD / Turtle / APIs). AIRAM actúa como **hilo conductor semántico** (parseo y verbalización sin LLM), no como caso de estudio principal.

---

## 2. Línea temporal verificable

| Fase | Evidencia local | Estado |
|------|-----------------|--------|
| Extracciones documentales (AKAL, Harvard, otros) | `2026/LEXIMUS/` — OCR → JSON estructurado | Implementado (pipelines offline) |
| LEXIMUS_DJANGO / V1 | `2025/LEXIMUS/LEXIMUS_DJANGO` · remote `iccmu/LEXIMUS_APP` · 70 commits (2025-09-16 → 2025-12-18) | MVP institucional |
| LEXIMUS_APP (Azure / Research-APPS) | `2026/LEXIMUS_APP` · remote `Research-APPS/LEXIMUS_APP` · **100 commits** (2025-09-16 → 2026-06-09); **70** en ventana sept. 2025 – ene. 2026 | MVP maduro |
| Taxonomía «Los nombres de la música» | JSON curado v2 · **126 nodos + ROOT** (127 con id) | Implementado |
| Mapeo DLE ↔ taxonomía | `RESUMEN_MAPEO_NODOS.md`, `voces_musicales_dle_23_8_1.mapping_report.json` | Implementado |
| Corpus / KWIC / CoNLL-U | `LEXIMUS_CORPUS` + `CORE/leximus_corpus_app` | En curso / piloto |
| Congreso Salamanca (abr. 2026) | `CONGRESO/GUION_PRESENTACION.md`, `LEXIMUS_CONGRESO.pptx`, `texto_congreso.txt` | Documentado (contribución técnica: app + taxonomía + IA de clasificación) |
| Federación / IDs persistentes | diseño en `DATOS_DEFINITIVOS_API.md` (`leximus.iccmu.es/id/…`) | Propuesto / diseño |

---

## 3. Métricas cuantificables (solo acreditadas)

### 3.1 Voces musicales DLE v23.8.1

Fuente: `DATOS_DEFINITIVOS/DLE/IVAN/voces_musicales_dle_23_8_1.mapping_report.json` y `.enriched.json` (generado 2026-06-09).

| Concepto | Valor | Ámbito |
|----------|-------|--------|
| Lemas únicos | **2.338** | Hoja1 / corpus principal |
| Acepciones (filas) Hoja1 | **3.088** | Corpus musical principal |
| Acepciones mapeadas a taxonomía | **3.063** | 99,19 % de Hoja1 |
| Acepciones sin mapear (Hoja1) | 25 | 20 sin «último nodo», 5 nodo sin mapeo |
| Filas totales (todas las hojas) | 3.898 | Incluye hojas suplementarias |
| Tasa de mapeo global | 78,76 % | Baja por hojas no musicales / nuevas |

**Nota:** cifras históricas ~2.336 / ~3.085 coinciden con este informe (2.338 / 3.088). No se acredita aquí un conteo separado de «365 enmiendas RAE»; la hoja *Acepciones o lemas nuevos* tiene **181** filas en el enriched — distinto concepto.

### 3.2 Nodos taxonómicos DLE (CSV → taxonomía)

Fuente: `RESUMEN_MAPEO_NODOS.md`.

| Concepto | Valor |
|----------|-------|
| Nodos únicos en CSV («Último nodo») | **177** |
| Ocurrencias | **3.066** |
| Coincidencia exacta | 162 nodos / 3.046 occ. (**99,35 %**) |
| Por similitud | 12 nodos / 15 occ. |
| Sin coincidencia | 3 nodos / 5 occ. |

### 3.3 Taxonomía editorial

Fuente: `LEXIMUS_CORPUS/README.md` + `OLLAMA/taxonomia_con_definiciones.json`.

- **126 nodos** de «Los nombres de la música» (+ `ROOT`).
- UUID estables; sync hacia CORE / OLLAMA / corpus.

### 3.4 Extracción AKAL (OCR → diccionario)

Fuente: `2026/LEXIMUS/AKAL/EXTRACCION_3.0/*.json`.

- **6.360** entradas en `AKAL_diccionario_structured.json` / VALIDATED.

### 3.5 Instantánea backup Django

Fuente: `LEXIMUS_APP/backups/2026-04-11_*/diccionario_DLE_*.json`.

- **2.139** registros en lista `palabras` (snapshot distinto del XLSX v23.8.1; no mezclar con 2.338).

### 3.6 Actividad git

| Repo | Commits | Periodo |
|------|---------|---------|
| Research-APPS/LEXIMUS_APP | 100 (70 sept. 2025 – ene. 2026) | hasta 2026-06-09 |
| iccmu/LEXIMUS_APP (checkout DJANGO) | 70 | 2025-09-16 → 2025-12-18 |

---

## 4. Ecosistema tecnológico (líneas de portfolio)

Nombres de **categoría de portfolio** (no necesariamente nombres de paquetes):

| Línea | Qué demuestra | Evidencia |
|-------|---------------|-----------|
| Leximus OCR | Visión / extracción documental | Pipelines AKAL; texto_congreso (binarización + JSON) |
| Leximus Corpus | Adquisición y búsqueda | LEXIMUS_CORPUS, KWIC, BlackLab en diseño MAIN.md |
| Leximus NLP | Morfosintaxis / CoNLL-U | corpus annotate, CORE corpus app |
| Leximus RAE / DLE | Importación y normalización | `importar_dle_investigacion`, enriched mapping |
| Leximus Taxonomy | Clasificación jerárquica MPTT | `CategoriaJerarquica`, taxonomía JC |
| Leximus Semantic | Representación de definiciones | ontología, embeddings Ollama/pgvector, AIRAM |
| Leximus App | Aplicación científica Django | `diccionario/` views, Azure |
| Leximus API / FAIR | IDs, JSON-LD, Turtle | DATOS_DEFINITIVOS_API, export cmds |
| Leximus Review | Validación colaborativa | modelos `Revision*`, propuestas, hashtags |
| Leximus Infrastructure | Azure, PostgreSQL, cron, cache | README_AZURE, performance docs |
| Leximus Federation | Interop corpus / instituciones | diseño; CORE multi-app — **parcial** |

---

## 5. Modelo de datos (app)

Modelos Django relevantes en `diccionario/models.py` (extracto):  
`Institución`, `Palabra`, `Definicion`, `Investigacion`, `Diccionario`, `CategoriaJerarquica`, `TaxonomiaJSON`, flujos de revisión (`RevisionArchivo`, `ItemRevision`, …), clasificación automática (`ClasificacionAutomatica`, `PropuestaClasificacionDefinicion`), notificaciones y validación colaborativa.

Jerarquía operativa documentada en el guion: **Investigación → Diccionario → Lema → Definición**.

---

## 6. Workflows reales (declarativos)

1. Adquisición documental (escaneo / PDF / DOCX).  
2. OCR / extracción estructurada → JSON.  
3. Importación masiva CSV/XLSX → Django.  
4. Normalización de lemas y acepciones.  
5. Asignación taxonómica (exacta / similitud / IA).  
6. Revisión por investigadores.  
7. Embeddings / propiedades ontológicas (opcional Ollama).  
8. Export FAIR (JSON-LD / Turtle) y publicación.  
9. Corpus: metadatos → lematización → KWIC / cadenas.  
10. Puente semántico hacia AIRAM (compatible; no pipeline único online acreditado).

Estados: distinguir **implementado**, **compatible**, **en curso**, **propuesto**. No presentar demos hardcodeadas como ejecución del analizador institucional.

---

## 7. Contribución personal (documentada)

- Ingeniería de la app Django (modelos, importadores, taxonomía, Azure).  
- Pipelines de extracción y validación lexicográfica.  
- Mapeo cuantificado DLE ↔ taxonomía.  
- Material de congreso (guion + PPTX + demo en vivo prevista en guion).  
- Puente corpus / CORE / CHORDIA (kits OMR, ETL_FOR_CHORDIA).

No atribuir métricas de producción en vivo (PostgreSQL Azure) sin consulta autorizada a la BD.

---

## 8. Relación con el resto del portfolio

```
LEXIMUS (insignia)
  ├── AIRAM (motor semántico transversal, sin LLM)
  ├── CORE (infra multi-app / corpus)
  ├── CHORDIA / jazz21 / MCI (especialización musical)
  ├── Comedia / teatrero (transferencia DH)
  └── Radio Micelio (experimentación personal)
```

---

## 9. Pendiente / no inventar

- Contar «enmiendas RAE = 365» sin fuente primaria.  
- Publicar dumps institucionales o código con licencia/permisos no revisados.  
- Sustituir el analizador AIRAM real por fixtures silenciosas en demos «ejecutables».  
- Actualizar cifras de BD Azure en vivo (requiere acceso).

---

## 10. Siguiente uso en ThyGolem

Esta monografía alimenta: `data/leximus-case.json`, página `leximus.html`, jerarquía en `ontology.json` (`unificationRole: proyecto_insignia`) y el workflow `wf:leximus`.
