# PUBLICATION_REVIEW — ThyGolem

Revisión de qué se puede mostrar en el portfolio público y bajo qué condiciones.  
**No se ha publicado ni cambiado la visibilidad de ningún repositorio en esta fase.**

## Criterios

| Nivel | Significado |
|-------|------------|
| `public_ok` | Ya público o MIT/claro; apto para enlace |
| `portfolio_describe` | Describir capacidades + demos estáticas; **sin** abrir código |
| `needs_permission` | Institucional / datos sensibles / sin licencia |
| `do_not_ship` | Credenciales, corpus privados, pesos, PII |

## Por proyecto

| Proyecto | Nivel | Motivo | Acción portfolio |
|----------|-------|--------|------------------|
| jazz21 | `public_ok` | MIT Research-APPS + Pages | Enlace repo + demo |
| COMEDIA26 Django | `portfolio_describe` / parcial `public_ok` | MIT ITEM; datos de investigación | Enlazar Pages ontology; código solo con OK ITEM |
| COMEDIA_PAGES | `public_ok` (contenido exportado) | Diseñado para Pages | Demo principal Comedia |
| DELIA static | `portfolio_describe` | Sin LICENSE; Supabase/ops | Mencionar capa pública histórica; no exponer keys |
| RM WEB | `public_ok` (site) | Ya en radiomicelio.es | Enlace demo; código sin LICENSE → describir |
| suit-fx | `portfolio_describe` | Gallery lista; sin LICENSE | GIFs/docs; pedir licencia antes de copiar código |
| MCI | `portfolio_describe` | Sin LICENSE; paths locales | Demo UI/fixtures; no filtrar rutas personales |
| CHORDIA | `needs_permission` | Sin LICENSE; `private/`; corpus | Demos curadas; excluir falsetas weights/PDFs privados |
| AIRAM | `needs_permission` | Sin LICENSE; corpus LexiMus | Fixtures + explicación; no volcar corpus |
| LEXIMUS_APP | `needs_permission` | UCM/LexiMus; Azure; sin LICENSE | Screenshots/congreso; no datos personales usuarios |
| ICCMU CORE | `needs_permission` | Remoto `iccmu`; Azure; institucional | Atribuir ICCMU/UCM; demos export si autorizadas |
| CORE_RadioMicelio | `needs_permission` | Remoto `iccmu` | Biblioteca estática si se limpia; atribuir |
| teatrero_core | `needs_permission` | Datos colaboradores; sin LICENSE | DEMO estático sanitizado |
| comic-stage | `needs_permission` | Media/DB local; sin LICENSE | Solo exports ya públicos vía WEB |
| FULL_STORY | `portfolio_describe` | Prototipo; sin LICENSE | Concepto + JSON escena ejemplo |

## Material `do_not_ship`

- `.env`, tokens Supabase/Azure, `config.local.js` con secretos.
- Bases con datos personales / cuentas.
- `private/` de CHORDIA, pesos YOLO, PDFs de corpus con copyright.
- Rutas absolutas de máquina (`/Users/ivansimo/...`) en demos publicadas.
- Credenciales Sheets / Apps Script productivos.

## Atribuciones obligatorias (nd.md)

- Sustituir categoría portfolio **ICCMU → Humanidades Digitales**.
- Mantener **ICCMU, UCM, ITEM** en fichas de experiencia y proyectos correspondientes.
- Radio Micelio: autoría pública “Sísmico” según `AGENTS.md` del WEB (respetar regla del producto).

## Licencias — deuda

Solo **jazz21** y **COMEDIA26** tienen LICENSE MIT verificada en árbol.  
Resto: tratar como **all rights reserved** hasta clarificar. Prioridad: añadir LICENSE a AIRAM, CHORDIA (código propio), suit-fx, MCI, RM WEB.

## Demos estáticas recomendadas (sin servidor)

1. jazz21 Pages (existente)  
2. Comedia ontology wiki (existente)  
3. radiomicelio.es labs (existente)  
4. suit-fx gallery GIFs  
5. teatrero `DEMO/` / exports (sanitizar)  
6. AIRAM: JSON de `ParseResult` + panel guía  
7. CHORDIA: páginas FastAPI/corpus públicos o respuestas compose precargadas  

## Checklist antes de cada publicación

- [ ] ¿Hay permiso institucional?  
- [ ] ¿Hay LICENSE o declaración explícita?  
- [ ] ¿Se filtraron secretos y PII?  
- [ ] ¿La demo funciona offline / Pages?  
- [ ] ¿La ficha distingue hecho verificado vs roadmap?  
