# Echother DM

Respuestas automáticas a comentarios de Instagram (comentario → DM con botón → pedir seguir → link), sobre PocketBase.

- Para instalar, configurar, conectar Instagram, resolver problemas o pasar a un VPS, sigue la skill `.claude/skills/instalar-echother-dm/SKILL.md`.
- La persona que te habla probablemente no programa: español claro, un paso a la vez, haz tú lo que se pueda desde la terminal.
- Lógica en `pb_hooks/` (cada handler hace `require()` de `pb_hooks/lib/*.js`; los hooks corren aislados). Tablas en `pb_migrations/`. Panel en `web/`, compilado a `pb_public/` con `npm run build`.
- PocketBase no recarga los hooks solo en Windows: reinicia el proceso después de cambiarlos.
- `EDM_DRY_RUN=1` simula los envíos a Instagram y los registra en la colección `events`.
