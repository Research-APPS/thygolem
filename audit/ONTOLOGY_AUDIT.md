# ONTOLOGY_AUDIT — verbalización AIRAM

Capa ontológica añadida sobre la auditoría de los 15 directorios.

## Artefactos

| Archivo | Rol |
|---------|-----|
| [`data/ontology.json`](../data/ontology.json) | Entidades (apps), módulos, capacidades, familias, relaciones, rutas de unificación |
| [`data/verbalizations.json`](../data/verbalizations.json) | Plantillas predicado→castellano, intros, acciones permitidas |
| [`airam-guide.js`](../airam-guide.js) | Motor de verbalización en navegador (sin LLM) |
| [`atlas.js`](../atlas.js) | UI Knowledge Atlas |

## Qué verbaliza AIRAM

Para un foco (`proj:*`, `mod:*`, `unify:*`):

1. Intro de dominio (qué hace la app/módulo).
2. Entradas / salidas si existen.
3. Situación en el ciclo captura→experiencia.
4. Relaciones del grafo ensambladas con plantillas.
5. Módulos compartidos y rutas de unificación.
6. Procedencia (`evidence` / archivo de plantillas).

## Rutas de unificación propuestas

1. **Núcleo semántico** — parse + ERC + verbalizer + taxonomías  
2. **Stack musical** — jazz21 → CHORDIA → MCI → labs web  
3. **Pipeline documental** — zonas GT compartidas CHORDIA/comic-stage  
4. **Capa Pages** — export estático / JSON-LD  
5. **Patrón CORE** — multi-app Django + ETL  

## Uso

Abrir el Atlas en el portfolio y seleccionar nodos; el panel AIRAM se puede ocultar.