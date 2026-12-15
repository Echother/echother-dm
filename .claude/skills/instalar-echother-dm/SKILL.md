---
name: instalar-echother-dm
description: Instala y configura Echother DM (respuestas automáticas a comentarios de Instagram con DM y link) en el computador del usuario o en un VPS. Descarga PocketBase, crea el administrador, expone la app con Tailscale Funnel, guía la creación de la app de Meta y conecta Instagram. Úsala cuando digan "instala esto", "configúralo", "conecta mi Instagram", "no me llegan los DMs", "súbelo a un VPS" o "quiero que funcione 24/7".
---

# Instalar Echother DM

Vas a dejar funcionando Echother DM para una persona que probablemente no programa. Habla en español, claro y sin jerga. Haz tú todo lo que se pueda hacer desde la terminal; pídele a la persona solo lo que exige su navegador o su teléfono (iniciar sesión en Tailscale, en Meta y en Instagram).

Antes de empezar, dile en una frase cómo funciona: la app corre en su computador y Meta le avisa por internet cada vez que alguien comenta. **Si el computador está apagado o suspendido, esos comentarios no reciben el DM.** Si necesita que funcione siempre, ofrécele la opción del VPS (sección "Modo 24/7") en vez de la local.

## Paso 0. Revisa dónde estás

- Confirma que estás en la carpeta del proyecto (tiene `pb_hooks/`, `pb_migrations/`, `pb_public/`).
- Detecta el sistema: Windows (PowerShell) o Mac/Linux (bash).
- Si `bin/pocketbase(.exe)` ya existe y hay `pb_data/`, ya estaba instalado: salta a lo que falte (revisa con el paso 3).

## Paso 1. Instala PocketBase y crea el administrador

Pide a la persona el correo y la contraseña que quiere para entrar al panel (mínimo 10 caracteres). No los repitas en el chat después.

- Windows: `powershell -ExecutionPolicy Bypass -File scripts\install.ps1 -Email <correo> -Password "<clave>"`
- Mac/Linux: `./scripts/install.sh <correo> "<clave>"`

## Paso 2. Arráncalo y déjalo automático

- Windows: `powershell -ExecutionPolicy Bypass -File scripts\autostart-windows.ps1` (crea una tarea que lo arranca al iniciar sesión y lo reinicia si se cae).
- Mac: `./scripts/autostart-mac.sh`
- Comprueba que responde: `curl http://127.0.0.1:8090/api/health` debe devolver código 200.

Recomienda que el computador no se suspenda cuando está enchufado. **Pide permiso antes de cambiarlo**; si acepta:
- Windows: `powercfg /change standby-timeout-ac 0`
- Mac: Configuración del sistema › Batería/Energía › "Evitar el reposo automático cuando la pantalla está apagada" (en Mac hazlo con la persona; no uses `pmset` sin que lo pida).

## Paso 3. Dirección pública con Tailscale Funnel

Meta necesita una dirección `https` fija. Tailscale Funnel la da gratis y no cambia.

1. Instala Tailscale si no está (`tailscale version` para comprobar):
   - Windows: `winget install --id Tailscale.Tailscale -e`
   - Mac: `brew install --cask tailscale` (o desde la App Store). En Mac el comando es `/Applications/Tailscale.app/Contents/MacOS/Tailscale` si `tailscale` no está en el PATH.
   - Linux: `curl -fsSL https://tailscale.com/install.sh | sh`
2. `tailscale up`. Se abre el navegador: la persona crea su cuenta o inicia sesión (Google, Microsoft o GitHub). Espera a que te diga que terminó.
3. `tailscale funnel --bg 8090`. La primera vez Tailscale muestra un enlace para activar HTTPS y Funnel en su red: pásaselo y espera a que lo apruebe. Luego repite el comando.
4. `tailscale funnel status` muestra la dirección, del estilo `https://nombre-pc.tailXXXX.ts.net`. Esa es la **dirección pública**. Ábrela con `curl -s -o /dev/null -w "%{http_code}" <direccion>/api/health` y confirma que da 200 (los DNS pueden tardar uno o dos minutos).

`--bg` deja el Funnel configurado aunque se reinicie el computador.

## Paso 4. Guarda la dirección pública y entra al panel

Guarda la dirección (imprime también los valores que luego van en Meta):

- Windows: `bin\pocketbase.exe edm-url https://<direccion-publica> --dir=pb_data --migrationsDir=pb_migrations --hooksDir=pb_hooks`
- Mac/Linux: `bin/pocketbase edm-url https://<direccion-publica> --dir=pb_data --migrationsDir=pb_migrations --hooksDir=pb_hooks`

Después dile que abra la **dirección pública** en el navegador (no `localhost`: para conectar Instagram tiene que usar la pública) y entre con su correo y contraseña.

## Paso 5. App de Meta

Sigue `docs/meta.md` con la persona, paso a paso, uno a la vez. Tú le dices qué tocar; ella te confirma. Los valores que debe pegar en Meta están en el panel, en **Conectar › Pega esto en Meta**, con botón de copiar. Lo que debe traer de Meta lo pega en **Conectar › Datos de tu app de Meta**. En apps nuevas (inicio de sesión unificado, lo normal desde finales de 2026) son tres: ID de la app y clave secreta (Configuración de la app › Básica) e identificador de configuración (Casos de uso › Instagram › API setup with Unified login). En apps anteriores con "inicio de sesión de Instagram" son solo el ID y la clave de esa pantalla, con el identificador vacío.

Errores típicos en este paso: pegar un token de acceso (empieza por "EA" o "IG") en vez de la clave secreta de 32 caracteres; olvidar registrar la URL de redirección (Meta responde "Solicitud no válida"); no marcar la cuenta de Instagram como activo al conectar con Facebook. Recomienda una app de Meta solo para Echother DM: si reutiliza la de otra herramienta, el webhook de una le quita el suyo a la otra.

Puntos donde la gente suele atascarse (revísalos con ella):
- La cuenta de Instagram tiene que ser profesional y tener activado "Permitir acceso a los mensajes".
- La cuenta tiene que haber aceptado la invitación de evaluador de Instagram (en instagram.com › Configuración › Apps y sitios web › Invitaciones de evaluador) mientras la app está en desarrollo.
- El webhook se verifica solo si Echother DM está arrancado y la dirección pública responde.
- La app tiene que pasar a modo **Publicado** (Live) para que lleguen los comentarios de otras personas.

## Paso 6. Prueba

1. En el panel, **Automatizaciones › Nueva**: palabra clave `prueba`, un link cualquiera, activa.
2. Desde **otra** cuenta de Instagram (los comentarios propios no cuentan), comenta `prueba` en una publicación.
3. En **Actividad** debe aparecer el comentario y el DM como "Enviado". Si no aparece nada, mira la sección de problemas.

## Problemas comunes

Revisa siempre primero **Actividad › Registro** en el panel y los logs: `bin/pocketbase` imprime en la terminal; con el autoarranque de Mac van a `pb_data/echother-dm.log`.

- **No aparece nada en Actividad al comentar**: Meta no está enviando avisos. Comprueba que la app esté Publicada, que el webhook tenga suscritos `comments`, `messages` y `messaging_postbacks`, y pulsa **Conectar › Reactivar avisos**. Comprueba que la dirección pública responde.
- **"Aviso rechazado: la firma no coincide"**: la clave secreta guardada no es la de la app de Instagram. Que la copie otra vez (es la "Clave secreta de la app de Instagram", no la de Facebook).
- **El DM falla con error de permisos**: falta "Permitir acceso a los mensajes" en Instagram o falta un permiso en la app. Vuelve a conectar la cuenta.
- **Error de límite (código 4, 613 o similar)**: Instagram está frenando la cuenta. Baja el ritmo en **Conectar › Ritmo de envío**; los envíos se reintentan solos.
- **Modo prueba**: si arrancaron con `EDM_DRY_RUN=1`, no se envía nada a Instagram (el panel lo avisa arriba).

## Modo 24/7 (VPS)

Si la persona quiere que funcione siempre, sigue `docs/vps.md`. Resumen: un servidor Linux pequeño, `scripts/install.sh`, servicio de systemd y, como dirección pública, su dominio (PocketBase saca el certificado HTTPS solo) o Tailscale Funnel igual que en local. Si ya conectó Instagram en su computador, en el VPS tendrá que cambiar en Meta las direcciones del webhook y de OAuth por las nuevas y volver a conectar.

## Actualizar

`git pull` en la carpeta y reiniciar (Windows: `Restart-ScheduledTask` no existe; usa `Stop-ScheduledTask -TaskName "Echother DM"` y `Start-ScheduledTask -TaskName "Echother DM"`; Mac: `launchctl unload` y `load` del plist; VPS: `sudo systemctl restart echother-dm`). Las migraciones se aplican solas al arrancar.
