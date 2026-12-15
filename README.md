# Echother DM

Respuestas automáticas a comentarios de Instagram. Alguien comenta una palabra en tu reel, le llega un DM con un botón, opcionalmente le pides que te siga, y recibe tu link.

Corre en tu propio computador. No necesitas Vercel, ni una base de datos en la nube, ni Docker: es un solo programa (PocketBase) con una carpeta. Tu cuenta, tus datos y tu app de Meta son tuyos.

> **Aviso importante.** Echother DM funciona mientras tu computador está encendido y conectado a internet. Si se apaga, se suspende o pierde la conexión, los comentarios que lleguen en ese tiempo no reciben el DM (Meta reintenta durante un rato, pero no indefinidamente). Si necesitas que funcione siempre, instálalo en un servidor: mira [Modo 24/7](#modo-247).

## Qué hace

- Responde por DM a quien comenta una palabra clave, en una publicación concreta o en todas.
- El primer DM lleva un botón; al tocarlo, la persona recibe tu link.
- Puede pedir que te sigan antes de entregar el link, y comprueba si ya lo hicieron.
- Responde en público al comentario con variantes al azar, para que no se vean todas iguales.
- Envía a un ritmo controlado (por hora y por minuto) para no quemar tu cuenta, y reintenta solo si Instagram lo frena.
- Guarda contactos, actividad y estadísticas por automatización.

## Instalación con Claude (recomendado)

1. Descarga esta carpeta (botón **Code › Download ZIP** en GitHub, o `git clone`).
2. Ábrela con Claude Code o con Claude en tu computador.
3. Escribe: **"Instala Echother DM"**.

Claude sigue la skill que viene en `.claude/skills/instalar-echother-dm`: descarga PocketBase, crea tu usuario, lo deja arrancando solo, te saca una dirección pública con Tailscale Funnel y te guía para crear la app de Meta y conectar tu Instagram. Tú solo inicias sesión donde te pida.

¿Vas a explicarlo en un video? En [docs/guion-video.md](docs/guion-video.md) está el paso a paso para grabarlo, con un texto listo para tu comunidad.

## Instalación a mano

En Windows (PowerShell, dentro de la carpeta):

```powershell
powershell -ExecutionPolicy Bypass -File scripts\install.ps1 -Email tu@correo.com -Password "una-clave-larga"
powershell -ExecutionPolicy Bypass -File scripts\autostart-windows.ps1
```

En Mac:

```bash
./scripts/install.sh tu@correo.com "una-clave-larga"
./scripts/autostart-mac.sh
```

El panel queda en `http://127.0.0.1:8090`. Para que Meta pueda avisarle, necesita una dirección pública:

```bash
tailscale up
tailscale funnel --bg 8090
tailscale funnel status
```

Guarda esa dirección con `bin/pocketbase edm-url https://tu-direccion --dir=pb_data --migrationsDir=pb_migrations --hooksDir=pb_hooks` y sigue la guía de [Meta](docs/meta.md).

## Modo 24/7

Para que funcione aunque apagues tu computador, súbelo a un VPS (un servidor Linux pequeño, desde unos 4–6 USD al mes). Es la misma carpeta y el mismo programa. Con tu propio dominio, PocketBase saca el certificado HTTPS solo; sin dominio, usas Tailscale Funnel igual que en local. Paso a paso en [docs/vps.md](docs/vps.md).

## Cómo está hecho

- `pb_hooks/`: la lógica (webhook de Meta, conexión con Instagram, cola de envíos, renovación del token). JavaScript que corre dentro de PocketBase.
- `pb_migrations/`: las tablas.
- `pb_public/`: el panel ya compilado. PocketBase lo sirve tal cual.
- `web/`: el código del panel (Vite + React). Solo lo necesitas si lo vas a modificar: `cd web && npm install && npm run build`.
- `scripts/`: instalación, arranque y arranque automático.

Para probar sin tocar Instagram, arranca con la variable `EDM_DRY_RUN=1`: registra en **Actividad** lo que enviaría en vez de enviarlo.

## Límites de Instagram

Instagram deja enviar un solo DM por comentario hasta que la persona responde o toca un botón, solo para comentarios de los últimos 7 días, y después hay 24 horas para seguir la conversación. Puede frenar cuentas que envían muchos DMs seguidos; si pasa, baja el ritmo en **Conectar › Ritmo de envío**.

## Licencia

MIT. Hecho por [Echother](https://echother.com).
