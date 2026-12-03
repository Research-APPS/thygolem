# WORKFLOW_ARCHITECTURE — ThyGolem

Propuesta verificada antes de la UI. Referencias conceptuales: W3C PROV-O (Activity/Entity/Agent) y CWL (steps, inputs/outputs), sin motor de ejecución.

## Diagnóstico confirmado

- `explain()` describe entidades/relaciones, no transformaciones.
- `atlas.js` y el panel AIRAM repiten el mismo texto.
- El inventario ontológico existe; faltan **Workflow / Step / Artifact**.

## Capas de datos

```text
data/ontology.json        → proyectos, módulos, familias, capacidades
data/workflows.json       → workflows, steps, artifacts, edges de proceso
data/verbalizations.json  → plantillas de proceso + entidad
airam-guide.js            → lógica de verbalización (sin LLM)
atlas.js / workflows UI   → visualización y navegación
```

## Estados de enlace (obligatorio etiquetar)

| Estado | Significado |
|--------|-------------|
| `implemented` | Hay evidencia de conexión real en código/export |
| `compatible` | Contratos compatibles; no cableado verificado |
| `proposed` | Integración deseable / conceptual |

## Workflows iniciales y evidencia

### wf:documentary (transversal)
Documento → OCR → corpus/zonas → NLP → Leximus → AIRAM  
- OCR híbrido / zonas: **implemented** en CHORDIA MODELOS + comic-stage GT  
- Leximus ↔ AIRAM lexicon: **compatible** (store léxico; no pipeline único online)  
- OCR→Leximus automático: **proposed**

### wf:music-symbolic (transversal + interno CHORDIA)
Partitura → OMR → MusicXML → análisis → CHORDIA (+ jazz21, MCI)  
- jazz21→CHORDIA, MCI→compose API: **implemented**  
- OMR→MusicXML completo falsetas: **compatible/parcial** (v03 planned)  
- Labs web RM: **compatible**

### wf:fair-core (transversal)
Fuente → ETL → CORE → FAIR/JSON-LD → consulta  
- ETL+export Pages Comedia/CORE/RM: **implemented** por producto  
- CORE único compartido ICCMU↔RM: **proposed** (patrón similar, instancias distintas)

### wf:narrative (transversal RM)
Texto/imagen → entidades → acontecimientos → escenificación → WEB  
- comic-stage→WEB export: **implemented**  
- AIRAM story ↔ FULL_STORY: **compatible/conceptual**  
- suit-fx en pipeline automático WEB: **proposed**

### wf:ops (transversal)
Infra → automatización → procesamiento → monitorización  
- Azure/Actions/Sheets sync: **implemented** en repos concretos  
- Monitorización unificada portfolio: **proposed**

## Niveles de navegación

1. Ciclo ThyGolem (capacidades)  
2. Workflows transversales  
3. Flujos internos de proyecto  
4. Evidencias (paths / demos / tests citados)

## AIRAM

Verbaliza el **contexto de proceso** (workflow, step, transformación, conexión).  
Las fichas del inventario muestran metadatos estáticos; AIRAM no los repite.