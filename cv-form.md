# Formulario CV — ThyGolem

Fuente: `IvanSimoCvEng2.pdf` + actividad ICCMU / stack musical (2026-12-03).

---

## 1. Perfil

- **Nombre:** Iván Simó
- **Headline:** Backend científico · ontologías · IoT & Big Data
- **Resumen:** Desarrollo Django en entorno científico (ICCMU): ontologías de conocimiento, validación backend de textos → agentes → facetaciones, OCR avanzado e infraestructura Linux/Docker/NAS. Stack musical propio (CHORDIA, MCI, jazz21) y producción audiovisual Radio Micelio. Madrid.
- **Email:** isimosanchez@gmail.com
- **Teléfono:** +34 634 72 64 91
- **Ubicación:** Madrid, 28014
- **Links:** github.com/thygolem · LinkedIn
- **Idiomas:** Español nativo · Inglés profesional · Francés básico
- **Otros:** Carnet de conducir · Disponibilidad completa

---

## 2. Formación

### Formación 1
- **Nombre:** Videojuegos y Realidad Virtual / Unity (C#) — sistemas interactivos 3D
- **Nivel:** Curso de especialización / formación Red.es
- **Centro / años:** Red.es · Oct 2022 (230 h)
- **Enfoque:**
  - Programación interactiva en Unity / C#
  - Sistemas 3D en tiempo real
  - Experiencias inmersivas y despliegue

### Formación 2
- **Nombre:** Inteligencia Artificial y Big Data
- **Nivel:** Curso de especialización
- **Centro / años:** IES Clara del Rey · Feb 2022 (360 h)
- **Enfoque:**
  - Sistemas distribuidos y procesamiento de datos
  - ETL y explotación de datos
  - Stack Big Data / Apache

### Formación 3
- **Nombre:** Técnico Superior en Automatización y Robótica Industrial
- **Nivel:** Técnico Superior
- **Centro / años:** IES Juan de la Cierva / IES Carlos María Rodríguez de Valcárcel · Sept 2016 – Jun 2018
- **Enfoque:**
  - Automatización y control
  - Integración de sensores / actuadores
  - Programación de sistemas industriales

### Formación 4
- **Nombre:** Técnico Superior en Automoción
- **Nivel:** Técnico Superior
- **Centro / años:** Sept 2014 – Jun 2016
- **Enfoque:**
  - Sistemas del vehículo
  - Diagnóstico y mantenimiento
  - Electrónica aplicada

---

## 3. Experiencia profesional

### Experiencia 1 — ICCMU
- **Rol:** Desarrollo de software científico (Django / ontologías / datos)
- **Organización:** ICCMU · UCM
- **Periodo:** 2024 – actualidad
- **Qué hice:** Desarrollo Django orientado al estudio de ontologías de conocimiento y familiarización con el entorno científico. Las aplicaciones no solo son interactivas: implementan flujos de validación de la información en backend. Desde textos crudos se clasifica la información por agentes; las UIs son facetaciones de esa información ya validada. Creación de un modelo extractor de entidades y automatización hacia bases de datos. Arquitectura de software con Linux, automatización Docker, respaldos NAS y Drive. OCR avanzado. En paralelo, contribución al stack musical (CHORDIA / MCI / jazz21) ligado a investigación y enseñanza práctica.
- **Tecnologías:** Django, PostgreSQL, ontologías/RDF-JSON-LD, OCR, Docker, Linux, NAS/Drive, Python
- **Proyectos ligados:** ICCMU CORE · Leximus · CHORDIA · MCI · AIRAM · teatrero / Comedia
- **Resultados:** Pipelines texto→agentes→BD; apps facetadas sobre conocimiento validado; ops reproducibles (Docker/backup); OCR en laboratorio documental/musical

### Experiencia 2
- **Rol:** Fullstack programmer and data governance (proyecto propio)
- **Organización:** Alter Sim, Madrid
- **Periodo:** May 2022 – actualidad
- **Qué hice:** Diseño y desarrollo de una red social con mapas y chats temporales etiquetados por proximidad geográfica. UI/UX, app y despliegue multiplataforma con Unity; datos con Python, HDFS, MongoDB, Redis. Enfoque digital twin / edge sync / estudio experimental artístico.
- **Tecnologías:** Unity, Python, HDFS, MongoDB, Redis
- **Proyectos ligados:** Alter Sim
- **Resultados:** Producto propio en curso (app + gobierno de datos + edge)

### Experiencia 3
- **Rol:** IoT and Backend programmer
- **Organización:** 3R Industria 4.0, Madrid
- **Periodo:** Abr 2018 – Nov 2021
- **Qué hice:** Prototipado IoT para seguridad de trabajadores; posicionamiento indoor; SPA outdoor y Agile con Git; tutor Ametic.
- **Tecnologías:** IoT, indoor positioning, SPA, Git, Agile
- **Proyectos ligados:** Worker security IoT · Indoor positioning
- **Resultados:** Prototipos IoT + mentoría Ametic

### Experiencia 4
- **Rol:** Electromecánico
- **Organización:** Renfe, Madrid
- **Periodo:** Jun 2016 – Sept 2016
- **Qué hice:** Experiencia electromecánica en entorno ferroviario.
- **Tecnologías:**
- **Proyectos ligados:**
- **Resultados:**

---

## 4. Proyectos (ficha corta)

### Proyecto 1 — ICCMU CORE / Leximus
- **Nombre:** ICCMU CORE (+ Leximus / corpus)
- **Rol:** Desarrollo Django / datos / ontologías
- **Resumen:** Plataforma científica multi-app: validación backend, agentes, facetaciones, extractor de entidades → BD, OCR, ops Docker/NAS.
- **Estado:** institucional / en uso
- **Institución:** ICCMU · UCM
- **Relacionado con:** AIRAM · ontologías · FAIR

### Proyecto 2 — CHORDIA + MCI
- **Nombre:** CHORDIA + MCI
- **Rol:** Autor / lead técnico
- **Resumen:** Entorno para enseñanza práctica de conceptos musicales (figuras rítmicas → armonía modal). Análisis armónico automático y detección de grados. Labs Pulse/Phrase; APIs compose; pipeline OCR/OMR de simbología (solfeo) con clasificación manual de imágenes y visión artificial. MCI: cliente MIDI en vivo contra CHORDIA.
- **Estado:** research_functional
- **Institución:** MUSIF / LexiMus / investigación
- **Relacionado con:** jazz21 · ScoreLab · MODELOS OCR/OMR

### Proyecto 3 — jazz21 (verificación)
- **Nombre:** jazz21
- **Rol:** Autor librería
- **Resumen:** **No es un fork ni un “versionado” de music21.** Es una **capa/librería propia sobre music21** (≥9) para workflows de jazz y lead-sheet: cifrado americano, progresiones, normalización de símbolos, MIDI bytes, diagramas guitarra CAGED, módulo Lydian, API en español. **Utilidad para CHORDIA (verificado en código):** dependencia local (`jazz21 @ file:…`); el `compose_engine` de CHORDIA es un *shim* que reexporta `jazz21.notation.compose_engine` (progresión americana → MusicXML/análisis/roman numerals vía music21). Sin jazz21, el motor de composición/armonía orientado a cifrado jazz de CHORDIA no tendría esa capa práctica.
- **Estado:** publicado MIT · Pages
- **Demo / URL:** https://research-apps.github.io/jazz21
- **Repo:** https://github.com/Research-APPS/jazz21
- **Relacionado con:** CHORDIA compose · ScoreLab · grados/CAGED

### Proyecto 4 — Editor partituras (ref. Guitar Pro 5)
- **Nombre:** GP5_replica / ScoreLab (línea de edición)
- **Rol:** Especificación + prototipo propio
- **Resumen:** Réplica propia de edición de partituras tomando como referencia Guitar Pro 5 (UI/flujo). ScoreLab en CHORDIA convierte progresiones/voicings a solfeo+TAB (OSMD). Estado: especificación + piezas en CHORDIA; no afirmar producto GP5 completo.
- **Estado:** en desarrollo / specs
- **Relacionado con:** CHORDIA · jazz21 guitar shapes

### Proyecto 5 — Radio Micelio producción (comic-stage / “rm_prod”)
- **Nombre:** comic-stage (estudio RM)
- **Rol:** Autor / lead
- **Resumen:** Editor de vídeo / escena con extracción de movimiento de cuerpo humano (pose: YOLOX + RTMPose). Clasificación manual de imágenes para preparar modelos de extracción de simbología (solfeo) y análisis de partituras con visión artificial (pipeline compartido con CHORDIA MODELOS). Export hacia radiomicelio.es.
- **Estado:** very_active
- **Demo / URL:** https://www.radiomicelio.es/
- **Institución:** Radio Micelio
- **Relacionado con:** suit-fx · CHORDIA OCR/OMR · WEB

### Proyecto 6 — Alter Sim
- **Nombre:** Alter Sim
- **Rol:** Autor / lead técnico
- **Resumen:** Red social geotemporal + digital twin / edge / estudio artístico.
- **Estado:** en desarrollo
- **Institución:** propio
- **Relacionado con:** Unity, Big Data, GIS

---

## 5. Línea artístico-técnica

- **Nombre:** Radio Micelio
- **Rol:** Creación artística + dirección tecnológica (Sísmico)
- **Resumen:** Universo transmedia; editor de vídeo/pose; labs musicales; publicación estática.
- **URL:** https://www.radiomicelio.es/
- **Competencias que demuestra:**
  - Composición musical
  - Producción AV / pose / FX
  - Ontologías y labs

---

## 6. Hard skills

- Python · Django · FastAPI · pandas · OpenCV
- Ontologías / JSON-LD · validación backend · ETL
- OCR / OMR · visión artificial (YOLO / pose)
- Unity & C#
- MongoDB, Redis, Cassandra, PostgreSQL
- MQTT · Kafka · Linux · Docker · NAS/Drive backup
- AWS · Azure · DigitalOcean
- music21 · jazz21 · MIDI

### Other tools
- GIS, OSM · Arduino (ESP32) · BLE · Raspberry
- TouchDesigner · SuperCollider · Edge Impulse · ROS2 · AutoCAD

---

## 7. Nota de precisión (jazz21)

| Afirmación | Veredicto |
|---|---|
| “Versionado de music21” | **No.** music21 sigue siendo dependencia upstream; jazz21 no la sustituye. |
| “Capa más dinámica para lenguaje jazz” | **Sí.** Lead-sheet, cifrado americano, slash chords, guitarra, Lydian, helpers ES. |
| “Útil para CHORDIA” | **Sí, de forma central:** compose_engine de CHORDIA = jazz21; dependencia empaquetada; grados/CAGED en pipeline solfeo/TAB. |
