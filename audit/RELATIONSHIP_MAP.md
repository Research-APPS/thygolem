# RELATIONSHIP_MAP — ThyGolem

Relaciones verificadas entre proyectos y módulos.  
Tipos: `depends_on`, `exports_to`, `embeds`, `same_product_layer`, `conceptual_kinship`, `consumes_api`.

## Diagrama principal

```mermaid
flowchart TB
  subgraph music [Computational Music]
    jazz21[jazz21]
    chordia[CHORDIA]
    mci[MCI]
    jazz21 -->|library| chordia
    mci -->|compose API| chordia
  end

  subgraph semantic [Semantic Engine]
    airam[AIRAM lib]
    airam -->|airam_bridge| chordia
    airam -.->|sys.path sibling| coreRM[CORE_RadioMicelio]
    mci -.->|verbalize optional| airam
  end

  subgraph lex [Lexicography]
    leximus[LEXIMUS_APP]
    coreICCMU[ICCMU CORE]
    leximus -.->|patterns migrated| coreICCMU
    airam -->|lexicon DLE| leximus
  end

  subgraph comedia [Comedia cortesana ITEM]
    deliaS[DELIA static Supabase]
    deliaD[COMEDIA26 Django]
    pages[COMEDIA_PAGES]
    deliaD -->|export ontology| pages
    deliaS -.->|shared remote history| deliaD
  end

  subgraph rm [Radio Micelio]
    comic[comic-stage]
    web[RM WEB]
    full[FULL_STORY]
    suit[suit-fx]
    comic -->|export adventures| web
    suit -.->|thematic video| web
    full -.->|narrative family| web
  end

  teatrero[teatrero_core] -.->|theatre domain| airam
```

## Tabla de relaciones (verificadas)

| From | Type | To | Evidencia |
|------|------|----|-----------|
| MCI | consumes_api | CHORDIA | `README.md` endpoints compose; `compose_client.py` |
| MCI | conceptual_kinship | AIRAM | `airam_verbalize.py`; env `AIRAM_ROOT` |
| CHORDIA | embeds | AIRAM | `airam_app/`, `airam_bridge/` |
| CHORDIA | depends_on | jazz21 | requirements/path local jazz21 |
| COMEDIA26 | exports_to | COMEDIA_PAGES | `exportar_ontologia_pages` |
| DELIA static | same_product_layer | COMEDIA26 | mismos remotes, docs/scripts solapados |
| comic-stage | exports_to | RM WEB | `RADIO_MICELIO_WEB` / `…/MIDI/WEB` |
| CORE_RadioMicelio | depends_on | AIRAM path | settings `sys.path` sibling `../AIRAM` |
| RM WEB | conceptual_kinship | jazz21 / MCI | docs tecnología |
| ICCMU CORE | embeds | Leximus / optional CHORDIA | apps en monorepo |
| teatrero_core | conceptual_kinship | AIRAM theatre | exports `airam.html`; dominio teatro |
| CHORDIA MODELOS v01 | depends_on | comic-stage GT | DESCRIPCION v01 UI comic-stage |
| AIRAM story | conceptual_kinship | FULL_STORY / Micelio | `airam/story/README.md` FULL-STORY vision |

## Clusters de producto (presentación portfolio)

1. **ThyGolem Music Stack** — jazz21 → CHORDIA ← MCI (+ AIRAM bridge)  
2. **ThyGolem Semantic Stack** — AIRAM core → Leximus / CHORDIA / CORE_RM / theatre  
3. **ITEM Comedia** — Django editor + static public + ontology wiki (**un proyecto**)  
4. **Radio Micelio** — WEB + comic-stage + suit-fx + FULL_STORY (+ CORE_RM)  
5. **ICCMU Platform** — CORE multi-app (Fondos, Madmusic, Leximus corpus…)  
6. **Teatrero / CONSTEMAD** — mapas y grafos teatrales  

## Anti-patrones de presentación
- No listar DELIA_DJANGO, COMEDIA26 y PAGES como tres “proyectos estrella” separados sin explicar capas.
- No mezclar ICCMU CORE y CORE_RadioMicelio como el mismo sistema.
- No afirmar “AIRAM en producción en todos los sites” — hay bridges y labs con madurez desigual.
- No publicar demos que requieran claves Supabase/Azure o corpus privados sin revisión.
