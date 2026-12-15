# Guion para grabar: instalar Echother DM y crear la app de Meta

Este documento es para grabar el video de la comunidad. Tiene dos partes que se pueden grabar por separado:

1. La instalación en el computador (unos 5 minutos de video).
2. La app de Meta y la conexión con Instagram (unos 10 minutos).

Al final hay un texto corto listo para pegar en Skool o WhatsApp.

## Antes de grabar

Ten preparado esto para que el video no se corte:

- Claude Code o Claude de escritorio instalado, con sesión iniciada.
- Una cuenta de Tailscale (se crea gratis con Google en tailscale.com). Si la persona no la tiene, Claude la ayuda a instalarlo; en el video basta mostrar el inicio de sesión.
- La cuenta de Instagram **profesional** que vas a conectar y una **segunda cuenta** en el teléfono para comentar en la prueba.
- Facebook con sesión iniciada en developers.facebook.com.
- Una publicación de Instagram de los últimos días donde comentar.

Consejo: graba con una cuenta de Instagram de prueba o tapa el token y la clave secreta cuando aparezcan en pantalla. La clave secreta de la app de Meta no debe verse en el video.

---

## Parte 1. Instalación

### 1. Descargar la carpeta

Entra a https://github.com/Echother/echother-dm, pulsa **Code › Download ZIP** y descomprímelo donde quieras (por ejemplo, en Documentos). Quien sepa usar git puede hacer `git clone`.

> Qué decir: "Es una carpeta. No hay que pagar servidores ni bases de datos: todo corre en tu computador."

### 2. Abrirla con Claude

Abre Claude Code (o la pestaña Code de Claude de escritorio), elige la carpeta `echother-dm` y escribe:

```
Instala Echother DM
```

Claude lee la skill que viene dentro de la carpeta y hace la instalación. Esto es lo que se ve en pantalla, en orden:

1. **Descarga PocketBase** (un solo programa de unos 30 MB) y crea el usuario del panel. Claude pide un correo y una contraseña, o los genera y los deja guardados.
2. **Pregunta si quieres que arranque solo** al prender el computador. Di que sí. En Windows también pregunta si quitar la suspensión automática cuando está enchufado; explica que si el computador se duerme no se responden comentarios.
3. **Tailscale.** Si no está instalado, lo instala. Se abre el navegador para iniciar sesión; esa es la parte que hace la persona. Después Claude activa **Funnel**, que le da al computador una dirección pública fija con HTTPS, del tipo `https://mi-pc.tail1234.ts.net`. La primera vez Tailscale puede pedir que aceptes activar Funnel en su página: se acepta con un clic.
4. **Guarda la dirección pública** dentro de Echother DM y muestra los valores que luego se pegan en Meta.
5. **Abre el panel** en esa dirección. Se inicia sesión con el correo y la contraseña del paso 1.

> Qué decir: "La única condición es que el computador esté prendido. Si lo apagas, los comentarios de ese rato no reciben el DM. Si lo quieres 24/7, se sube a un servidor; está en la guía."

### 3. Mostrar el panel

Recorre rápido las pantallas: **Inicio** (lista de pasos pendientes), **Automatizaciones**, **Contactos**, **Actividad** y **Conectar**. Termina en **Conectar**, que es donde están los valores para Meta con su botón de copiar.

---

## Parte 2. App de Meta y conexión con Instagram

Graba con dos ventanas: el panel en **Conectar** a un lado y Meta al otro. Cada valor se copia del panel y se pega en Meta.

### 1. Preparar Instagram (en el teléfono)

1. La cuenta tiene que ser profesional: Configuración › Tipo de cuenta y herramientas › Cambiar a cuenta profesional.
2. Configuración › Mensajes y respuestas a historias › Controles de mensajes › Herramientas conectadas › activar **Permitir acceso a los mensajes**.

> Qué decir: "Si no activas esto, Instagram no le avisa a la app de los mensajes y el botón no hace nada."

### 2. Crear la app

1. developers.facebook.com/apps › **Crear app**.
2. Nombre (por ejemplo "DM de mi marca") y correo.
3. Caso de uso: **Administrar mensajes y contenido en Instagram**.
4. Portafolio comercial: se puede seguir sin conectar ninguno.
5. Crear.

### 3. ID y clave secreta de la app

1. Configuración de la app › **Básica**.
2. Copia el **Identificador de la app** y la **Clave secreta de la app** (pulsa Mostrar; aquí tapa la pantalla).
3. Pégalos en el panel, en **Conectar › Datos de tu app de Meta**.

> Qué decir: "La clave secreta son 32 letras y números. Si lo que copias empieza por EA y es larguísimo, eso es un token, no la clave. El panel no te lo deja guardar."

### 4. Identificador de configuración

1. Casos de uso › Instagram › Personalizar › **API setup with Unified login**.
2. En "Configura tu aplicación", copia el **Identificador de configuración** de "API de Instagram (inicio de sesión unificado)".
3. Pégalo en el panel y **Guardar**. Muestra que el panel dice "Modo actual: inicio de sesión unificado".

> Qué decir: "Meta cambió esto a finales de 2026: las apps nuevas se conectan con Facebook. Si tu app es vieja y ves 'inicio de sesión de Instagram', la guía tiene la otra forma."

### 5. URL de redirección

En la misma pantalla, **Registrar una nueva URL de redirección**: pega la "URL de redirección (OAuth)" del panel › **Guardar**, y revisa que quede seleccionada.

> Qué decir: "Si te saltas esto, al conectar te sale 'Solicitud no válida'."

### 6. Webhook

En "Configura los webhooks":

1. **URL de devolución de llamada**: copia "URL de devolución de llamada (webhook)" del panel.
2. **Token de verificación**: copia el del panel.
3. **Verificar y guardar**. Si sale bien, Echother DM está recibiendo bien desde internet.
4. Suscribe los campos **comments**, **messages** y **messaging_postbacks**.

### 7. Evaluadora y conectar

1. Roles de la app › Roles › Agregar personas › **Evaluador de Instagram** › tu usuario. En instagram.com › Configuración › Apps y sitios web › **Invitaciones de evaluador** › Aceptar.
2. En el panel, **Conectar › Conectar Instagram**. Se abre Facebook: inicia sesión y, cuando pregunte qué compartir, marca tu cuenta de Instagram. Vuelve al panel con "¡Instagram conectado!" y la cuenta aparece arriba.

### 8. Publicar la app

1. Configuración de la app › **Básica**: pega la **URL de la política de privacidad** y la **URL de eliminación de datos** (ambas están en el panel), sube un ícono de 1024×1024 y elige una categoría. Guardar.
2. Cambia el modo de **Desarrollo** a **Publicado**.

> Qué decir: "Sin publicar, solo te funciona con tus propias cuentas de prueba. Publicada, le llega a cualquiera que comente. No hace falta pasar revisión de Meta porque la usas solo con tu cuenta."

### 9. Crear la automatización y probar en vivo

1. **Automatizaciones › Nueva**:
   - Publicación: la que preparaste.
   - Palabra clave: por ejemplo `GUIA`.
   - Respuesta pública: dos o tres variantes ("¡Te lo mandé por DM! 📩").
   - Primer DM con botón: "¡Hola! Toca el botón y te paso la guía 👇", botón "Quiero la guía".
   - Pedir que te sigan: activado.
   - Link: el de tu recurso.
   - Guardar y activar.
2. Muestra la vista previa del teléfono que está a la derecha del editor.
3. Con la segunda cuenta, comenta `guia` en la publicación.
4. Muestra el DM llegando, toca el botón. Si no sigues la cuenta, pide que la sigas; síguela, toca "Ya te sigo" y llega el link.
5. Vuelve al panel: en **Actividad** aparece todo como "Enviado" y en **Contactos** la segunda cuenta.

> Qué decir: "Los DMs no salen todos de golpe: van a un ritmo seguro para que Instagram no te frene la cuenta. El ritmo se cambia en Conectar."

### Si algo falla en la grabación

- **"Verificar y guardar" falla en Meta**: Echother DM está apagado o la dirección pública no abre. Abre la dirección en el navegador para comprobarlo.
- **"Solicitud no válida" al conectar**: falta registrar la URL de redirección, o el ID de la app o el identificador de configuración no son de esta app.
- **No pasa nada al comentar**: la app no está publicada, faltan campos en el webhook o comentaste con la misma cuenta conectada. Prueba **Conectar › Reactivar avisos**.
- **El botón no responde**: falta "Permitir acceso a los mensajes" en Instagram.
- Más casos en [meta.md](meta.md).

---

## Texto para la comunidad

> **Echother DM: respuestas automáticas a comentarios de Instagram, gratis y en tu computador**
>
> Alguien comenta una palabra en tu reel, le llega un DM con un botón, le pides que te siga y recibe tu link. Como ManyChat, pero tuyo.
>
> Cómo instalarlo:
> 1. Descarga la carpeta: https://github.com/Echother/echother-dm
> 2. Ábrela con Claude y escribe "Instala Echother DM". Claude hace la instalación y te guía.
> 3. Crea tu app de Meta siguiendo el video: [link del video]
>
> Necesitas una cuenta profesional de Instagram y una cuenta gratis de Tailscale. Funciona mientras tu computador está prendido; si lo quieres 24/7, la guía explica cómo subirlo a un servidor.
