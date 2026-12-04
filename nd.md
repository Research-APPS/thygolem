La clave de [**ThyGolem**](https://research-apps.github.io/thygolem/?utm_source=chatgpt.com) debería ser mostrar que todos estos proyectos forman parte de una misma trayectoria tecnológica, y no que son aplicaciones independientes que has ido acumulando.

Estoy de acuerdo con sustituir ICCMU por **Humanidades Digitales** como categoría del portfolio. Mantendría ICCMU, UCM e ITEM en las fichas de experiencia profesional y en la atribución de los proyectos correspondientes.

El ámbito de aplicación no debería confundirse con tu especialización técnica.

## **1. La filosofía de ThyGolem**

Veo un hilo conductor en prácticamente todo lo que estás desarrollando:

**Capturar información, estructurarla, relacionarla, interpretarla y convertirla en experiencias interactivas.**

El ciclo de transformación de la información como eje del portfolio.

Esto permite que un proyecto de teatro clásico, uno de reconocimiento de partituras y otro de análisis de datos empresariales tengan una conexión tecnológica real.

La música y las Humanidades Digitales son dos de tus laboratorios de experimentación, pero no tienen por qué ser los únicos.

## **2. Inventario de proyectos y módulos tecnológicos**

No establecería una equivalencia directa entre repositorio y proyecto. Dentro de CHORDIA, CORE o Leximus puede haber módulos con suficiente interés tecnológico como para tener una ficha y una demo propias.

Esta sería una primera clasificación de los repositorios que has localizado:

| Proyecto o repositorio     | Área principal                  | Potencial tecnológico                        |
| -------------------------- | ------------------------------- | -------------------------------------------- |
| AIRAM                      | Representación del conocimiento | NLP, verbalización, interpretación semántica |
| CORE                       | Humanidades Digitales           | Arquitectura de información científica, APIs |
| LEXIMUS_APP                | Lingüística computacional       | Corpus, lexicografía, taxonomías             |
| CHORDIA                    | Computación musical             | Algoritmos musicales, editores, notación     |
| jazz21                     | Librerías científicas           | Procesamiento simbólico musical              |
| MCI                        | Pendiente de identificar        | Auditoría necesaria                          |
| teatrero_core              | Humanidades Digitales           | Gestión de conocimiento teatral              |
| DELIA_DJANGO               | Humanidades Digitales           | Investigación teatral                        |
| COMEDIA26                  | Humanidades Digitales           | Investigación teatral                        |
| COMEDIA_CORTESANA_PAGES    | Visualización científica        | Interfaces web estáticas                     |
| comic-stage                | Simulación narrativa            | Escenificación digital                       |
| CORE_RadioMicelio          | Sistemas de información         | Gestión de entidades narrativas              |
| FULL_STORY                 | Computación narrativa           | Representación de acontecimientos            |
| suit-fx                    | Tecnología audiovisual          | Procesamiento visual                         |
| MIDI/WEB                   | Computación musical             | Interfaces MIDI interactivas                 |
| Automatizaciones WordPress | Ingeniería de sistemas          | Mantenimiento, migración, automatización     |

Los tres repositorios relacionados con comedia cortesana podrían representar versiones o componentes de un mismo proyecto. No los presentaría como tres logros distintos sin comprobar su evolución.

### **Módulos que merecen identidad propia**

**OCR — Optical Character Recognition**\
Extracción de información documental, segmentación, orden de lectura, reconocimiento y estructuración de textos.

Kraken · Visión artificial · PAGE XML · Corpus

**OMR — Optical Music Recognition**\
Reconocimiento de partituras y tablaturas, generación de corpus sintéticos y entrenamiento local.

YOLO · MusicXML · Ground truth · Computer Vision

**Semantic Knowledge Engine**\
Modelado de entidades, relaciones, acontecimientos, conceptos y estructuras gramaticales.

AIRAM · NLP · RDF · Ontologías

**FAIR Data & Interoperability**\
Normalización de datos, APIs científicas, autoridades y sistemas interoperables.

DCAT · SKOS · JSON-LD · REST

**Infrastructure & Automation**\
Gestión de servidores, procesamiento local, migraciones, monitorización y mantenimiento de plataformas.

Linux · SSH · Azure · WordPress · FED / MAR

**Computational Music Engine**\
Representación simbólica, análisis armónico, sistemas de tensión musical y edición interactiva.

CHORDIA · jazz21 · MIDI · MusicXML

En este apartado incluiría también los experimentos que todavía no constituyen una aplicación completa, diferenciando claramente entre tecnología funcional, prototipo e investigación en curso.

## **3. AIRAM como guía universal**

Me parece fundamental que AIRAM no sea el típico chatbot incrustado en una esquina.

La plantearía como una **interfaz semántica de navegación, interpretación y verbalización del conocimiento**.

Su particularidad es precisamente no depender de un LLM para funcionar. AIRAM puede consultar información estructurada, interpretar el contexto de la interfaz y construir explicaciones mediante reglas lingüísticas, relaciones semánticas y plantillas de verbalización.

Esto no excluye el uso de modelos estadísticos de NLP, pero evita depender de un modelo de lenguaje generativo.

### **Prototipo de comportamiento**

Prueba a cambiar de aplicación y observa cómo AIRAM adapta su explicación y sus propuestas de navegación.

## **THYGOLEM / LAB**

&#x20;AIRAM · On

OCR LabLeximusAIRAMCHORDIAOMR Lab

Visión artificial

# **OCR Lab**

Entrada

**Documento digitalizado**

Procesamiento

**Segmentación y reconocimiento**

Salida

**Texto estructurado**

**AIRAM**

Semantic guide · No LLM

Este módulo transforma documentos digitalizados en información textual procesable. Su resultado puede alimentar un corpus y posteriormente ser analizado por AIRAM.

Conexiones con otras aplicacionesExplorar análisis léxicoInterpretar el texto

Demostración conceptual con explicaciones predefinidas y navegación por relaciones. No está ejecutando todavía el motor AIRAM.

### **Principios de interacción**

AIRAM debería:

- Conocer qué aplicación, concepto o componente está utilizando el visitante.
- Explicar qué está viendo y cómo funciona.
- Relacionar funcionalidades de distintas aplicaciones.
- Proponer recorridos según los intereses del visitante.
- Navegar entre demos cuando el usuario lo solicite.
- Poder ocultarse completamente.
- Mostrar de dónde procede cada explicación.

No utilizaría ventanas emergentes automáticas, mensajes insistentes, animaciones constantes ni una interfaz conversacional que ocupe media pantalla.

AIRAM debería enriquecer la navegación, no sustituirla.

## **4. La arquitectura semántica del portfolio**

En lugar de escribir todas las páginas independientemente, construiría un modelo común de información.

Cada elemento tendría un identificador estable y relaciones con los demás.

| Entidad     | Ejemplo                        |
| ----------- | ------------------------------ |
| Project     | CHORDIA                        |
| Module      | Harmonic Analyzer              |
| Technology  | Python                         |
| Method      | Análisis simbólico             |
| Domain      | Computación musical            |
| Dataset     | Corpus sintético de partituras |
| Demo        | Editor armónico interactivo    |
| Competency  | Diseño de algoritmos           |
| Evidence    | Código, tests, publicación     |
| Institution | UCM                            |
| Person      | Autor o colaborador            |

Utilizaría [SKOS](https://www.w3.org/TR/skos-reference/?utm_source=chatgpt.com) para organizar conceptos y taxonomías, complementándolo con relaciones propias para representar dependencias, autoría, aplicaciones y evidencias. SKOS por sí solo no constituye una ontología formal completa.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://www.w3.org\&sz=32)

w3.org+1



La estructura podría publicarse mediante JSON-LD y compilarse a JSON optimizado para el navegador.

Todo ello sería compatible con un alojamiento estático y sin necesidad de contratar una API de IA.

## **5. Auditar el código existente en SIMO**

Antes de continuar diseñando la web, creo que debemos realizar una auditoría de esos 15 directorios.

No quiero que nos dejemos fuera algoritmos, librerías, scripts o pequeños experimentos que demuestren capacidades relevantes solo porque no tengan una interfaz gráfica propia.

Usaría Cursor o Claude Code desde SIMO para esta tarea, con el siguiente prompt.

# ThyGolem — Auditoría de patrimonio tecnológico

## Objetivo

Construir un inventario verificable de los proyectos, aplicaciones, librerías, módulos y algoritmos desarrollados para su incorporación progresiva al portfolio científico-tecnológico ThyGolem.

Repositorio de destino:

[https://github.com/Research-APPS/thygolem](https://github.com/Research-APPS/thygolem)

Web pública:

[https://research-apps.github.io/thygolem/](https://research-apps.github.io/thygolem/)

## Directorios que deben analizarse

```
/Users/ivansimo/Documents/2026/VELEZ/teatrero_core
/Users/ivansimo/Documents/2025/UCM/ICCMU/CORE
/Users/ivansimo/Documents/2026/AIRAM
/Users/ivansimo/Documents/CURSO_26_27/MCI
/Users/ivansimo/Documents/2026/CHORDIA
/Users/ivansimo/Documents/2025/ITEM/DELIA_DJANGO/comedia_cortesana
/Users/ivansimo/Documents/2025/ITEM/COMEDIA26/comedia_cortesana
/Users/ivansimo/Documents/CURSO_26_27/COMEDIA_CORTESANA_PAGES
/Users/ivansimo/Documents/CURSO_26_27/RADIO_MICELIO/teatro-comic/comic-stage
/Users/ivansimo/Documents/2026/CORE_RadioMicelio
/Users/ivansimo/Documents/2026/RADIOMICELIO/FULL_STORY
/Users/ivansimo/Documents/CODE/jazz21
/Users/ivansimo/Documents/2026/LEXIMUS_APP
/Users/ivansimo/Documents/CURSO_26_27/VIDEO_MICELIO/suit-fx
/Users/ivansimo/Documents/CURSO_26_27/RADIO_MICELIO/MIDI/WEB
```

## Fase 1. Inventario de solo lectura

Analizar la estructura de cada proyecto mediante operaciones acotadas y respetuosas con los recursos del equipo.

Priorizar:

- README y documentación.
- Manifiestos de dependencias.
- Archivos registrados en Git.
- Arquitectura de aplicaciones.
- Módulos de servicios y algoritmos.
- Modelos de datos.
- Interfaces y visualizaciones.
- APIs.
- Tests.
- Scripts de automatización.
- Historial y evolución de los repositorios.

Excluir entornos virtuales, node_modules, cachés, grandes corpus, modelos entrenados, archivos multimedia masivos, credenciales y configuraciones sensibles.

No realizar búsquedas recursivas indiscriminadas por todo el equipo.

## Fase 2. Descubrimiento de módulos

No asumir que un repositorio equivale a un único proyecto.

Identificar componentes con entidad tecnológica propia, especialmente:

- OCR y OMR.
- Procesamiento de lenguaje natural.
- Verbalización semántica no generativa.
- Ontologías y grafos de conocimiento.
- Procesamiento simbólico musical.
- Automatización y ETL.
- Visión artificial.
- Visualización interactiva.
- Simulación narrativa.
- APIs e interoperabilidad.
- Infraestructura y sistemas distribuidos.
- Mantenimiento y automatización WordPress.

Detectar componentes compartidos, duplicados, versiones antiguas y dependencias entre proyectos.

## Fase 3. Evidencias

Para cada componente documentar:

1. Nombre e identificador.
2. Proyecto de procedencia.
3. Problema que resuelve.
4. Metodología y algoritmos.
5. Tecnologías utilizadas.
6. Entradas y salidas.
7. Funcionalidades realmente implementadas.
8. Estado de desarrollo.
9. Tests y métricas verificables.
10. Archivos que respaldan cada afirmación.
11. Autoría y contexto institucional.
12. Licencia y restricciones de publicación.
13. Posibilidad de crear una demo estática.
14. Relaciones con otros proyectos y módulos.

No atribuir funcionalidades, méritos o resultados que no puedan comprobarse.

## Fase 4. Integración conceptual con AIRAM

Investigar las capacidades reales de AIRAM para construir un verbalizador semántico transversal que:

- No dependa de un LLM.
- Interprete el contexto de cada interfaz.
- Explique componentes mediante conocimiento estructurado.
- Navegue por las relaciones entre proyectos.
- Proponga acciones mediante un registro explícito de operaciones permitidas.
- Mantenga una presencia discreta y desactivable.
- Funcione en GitHub Pages sin costes de inferencia.

Determinar qué componentes de AIRAM pueden ejecutarse en navegador y cuáles requieren procesamiento previo en Python.

## Entregables

Generar localmente:

- `PROJECT_INVENTORY.md`
- `MODULE_INVENTORY.md`
- `TECHNOLOGY_MAP.md`
- `RELATIONSHIP_MAP.md`
- `AIRAM_CAPABILITIES.md`
- `PUBLICATION_REVIEW.md`
- `portfolio-inventory.json`

El inventario JSON debe utilizar identificadores estables y distinguir hechos comprobados de propuestas futuras.

En esta primera fase no modificar los proyectos originales, no copiar código institucional, no publicar repositorios ni realizar commits o pushes.

El objetivo inmediato es conocer y documentar el patrimonio tecnológico existente antes de diseñar su presentación pública.

## **6. Estructura definitiva de ThyGolem**

Tras la auditoría, organizaría la navegación principal así:

**Overview**Identidad profesional y filosofía tecnológica

**Knowledge Atlas**Mapa interactivo de conocimientos y tecnologías

**Projects**Aplicaciones y proyectos completos

**Technology Modules**Algoritmos, librerías y componentes reutilizables

**Interactive Lab**Demos funcionales sin costes de servidor

**Research & Publications**Investigación, experimentos y contribuciones

**Curriculum Vitae**Experiencia, formación y competencias acreditadas

**AIRAM**Capa transversal disponible desde todas las secciones

### **Estado actual**

He podido acceder al [repositorio de ThyGolem](https://github.com/Research-APPS/thygolem?utm_source=chatgpt.com) y comprobar que ya cuenta con `index.html`, `styles.css`, `app.js` y un directorio `data/`. Por tanto, podemos aprovechar la arquitectura estática existente.

No he podido renderizar la web publicada ni acceder a los directorios locales de SIMO. Tampoco he modificado el repositorio. La clasificación anterior es provisional hasta que auditemos el código, especialmente MCI y los módulos internos.

**Mi objetivo sería que el propio portfolio constituyera una demostración de AIRAM.** No solamente una web que explique qué sabes hacer, sino un sistema funcional que lo demuestre mediante su propia arquitectura, navegación y capacidad de relacionar conocimiento.

Después podremos incorporar el ecosistema empresarial y científico de datos.gob.es como un nuevo dominio de conocimiento del mismo sistema.