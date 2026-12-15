# Crear la app de Meta y conectar Instagram

Se hace una sola vez y toma unos 15 minutos. La app de Meta es tuya y gratis. Como solo la usas con tu propia cuenta, no necesitas pasar la revisión de Meta (App Review).

Ten a mano el panel de Echother DM abierto en tu **dirección pública**, en la pantalla **Conectar**. Ahí están, con botón de copiar, todos los valores que vas a pegar en Meta.

> Meta cambia los nombres de sus botones seguido. Si algo no se llama exactamente igual, busca el más parecido.

## 1. Prepara tu Instagram

En la app de Instagram del teléfono, con tu cuenta:

1. La cuenta debe ser **profesional** (empresa o creador). Si no lo es: Configuración › Tipo de cuenta y herramientas › Cambiar a cuenta profesional. Es gratis y no pierdes seguidores.
2. Configuración › Mensajes y respuestas a historias › Controles de mensajes › Herramientas conectadas › activa **Permitir acceso a los mensajes**. Sin esto, Instagram no avisa de los mensajes.
3. Ten lista una **segunda cuenta** para probar al final. Los comentarios de tu propia cuenta no activan nada.

## 2. Crea la app

1. Entra a [developers.facebook.com/apps](https://developers.facebook.com/apps/) con tu Facebook. Si es la primera vez, regístrate como desarrollador (es gratis).
2. **Crear app**.
3. Ponle un nombre (por ejemplo "DM de mi marca") y tu correo.
4. En "Casos de uso" elige **Administrar mensajes y contenido en Instagram**.
5. Si te pregunta por un portafolio comercial, puedes seguir sin conectar ninguno.
6. Termina y entra a la app.

Usa una app **solo para Echother DM**. Si reutilizas la app de otra herramienta (un programador de publicaciones, por ejemplo), al poner el webhook de Echother DM le quitas el suyo.

> Desde finales de 2026, las apps nuevas usan el **inicio de sesión unificado** (con Facebook). Si en tu app ves "API setup with Unified login" y un aviso de que la configuración con inicio de sesión de Instagram no está disponible, sigue esta guía tal cual. Si tu app es anterior y ves "Configuración de la API con inicio de sesión de Instagram", mira [Apps anteriores](#apps-anteriores-inicio-de-sesión-de-instagram) al final.

## 3. Copia el ID y la clave secreta de la app

1. En el menú de la app: **Configuración de la app › Básica**.
2. Copia el **Identificador de la app** y la **Clave secreta de la app** (pulsa "Mostrar"; son 32 letras y números).
3. Pégalos en el panel, en **Conectar › Datos de tu app de Meta**, en "ID de la app" y "Clave secreta de la app".

Ojo: no copies un token de acceso (empiezan por "EA" o "IG" y son larguísimos). El panel no lo acepta.

## 4. Copia el identificador de configuración

1. **Casos de uso › Instagram › Personalizar › API setup with Unified login**.
2. En "1. Configura tu aplicación" está la configuración **API de Instagram (inicio de sesión unificado)** con su **Identificador de configuración** (un número largo). Cópialo.
3. Pégalo en el panel, en "Identificador de configuración", y pulsa **Guardar**. El panel debe decir "Modo actual: inicio de sesión unificado".

La configuración tiene que incluir los permisos de mensajes y comentarios (`instagram_basic`, `instagram_manage_messages`, `instagram_manage_comments`). La que crea Meta por defecto los trae. Si tu configuración es de otra herramienta y no los tiene, pulsa **Crear otra configuración** y elige: tipo de token "usuario del sistema", vencimiento "Nunca", activos "Cuentas de Instagram" y esos tres permisos.

## 5. Registra la URL de redirección

En la misma sección, debajo:

1. **Registrar una nueva URL de redirección**: pega la "URL de redirección (OAuth)" del panel y pulsa **Guardar**.
2. Revisa que quede seleccionada en "Selecciona la URL registrada".

Si este paso falta, al conectar Meta muestra **"Solicitud no válida"**.

## 6. Configura el webhook

En "3. Configura los webhooks":

1. **URL de devolución de llamada**: pega la "URL de devolución de llamada (webhook)" del panel.
2. **Token de verificación**: pega el "Token de verificación" del panel.
3. **Verificar y guardar**. Echother DM tiene que estar encendido; si falla, revisa que tu dirección pública abra en el navegador.
4. Activa la suscripción de **comments**, **messages** y **messaging_postbacks**.

## 7. Agrega tu cuenta como evaluadora y conecta

1. **Roles de la app › Roles › Agregar personas › Evaluador de Instagram**. Escribe tu usuario de Instagram.
2. En instagram.com (navegador) › Configuración › **Apps y sitios web** › **Invitaciones de evaluador** › Aceptar.
3. En el panel, **Conectar › Conectar Instagram**. Se abre Facebook: inicia sesión, y cuando pregunte qué activos compartir, **elige tu cuenta de Instagram**. Vuelves al panel con "¡Instagram conectado!".

## 8. Publica la app

Para que lleguen los comentarios de **otras** personas, la app tiene que estar publicada.

1. **Configuración de la app › Básica**:
   - **URL de la política de privacidad**: pega "Política de privacidad" del panel.
   - **URL de eliminación de datos de usuario**: pega "Eliminación de datos" del panel.
   - Ícono de la app (cualquier imagen de 1024×1024) y una categoría.
   - Guarda.
2. Arriba, cambia el modo de la app de **Desarrollo** a **Publicado** (o en el menú, **Publicar**).

Con el acceso estándar funciona con tu propia cuenta. Si Meta no entrega los comentarios de otras personas con la app publicada, en **Revisión de la app** pide acceso avanzado para `instagram_manage_comments` e `instagram_manage_messages`.

## 9. Prueba

1. En el panel, **Automatizaciones › Nueva**: palabra clave `prueba`, tu link, activa, Guardar.
2. Con la **otra** cuenta, comenta `prueba` en una publicación tuya.
3. Te llega el DM con el botón. En **Actividad** lo ves como "Enviado".

## Si algo no funciona

- **No aparece nada en Actividad**: la app no está publicada, faltan campos suscritos en el webhook o tu computador estaba apagado. Prueba **Conectar › Reactivar avisos**.
- **"Solicitud no válida" al conectar**: falta registrar la URL de redirección (paso 5), o el ID de la app o el identificador de configuración no son los de esta app.
- **"Meta no devolvió ninguna cuenta de Instagram"**: al conectar no elegiste tu cuenta de Instagram como activo. Vuelve a conectar y márcala.
- **"La firma no coincide"** en el registro: la clave secreta guardada no es la de esta app.
- **El DM falla por permisos**: revisa "Permitir acceso a los mensajes" en Instagram y vuelve a conectar.
- **Errores de límite**: Instagram frena cuentas que envían muchos DMs seguidos. Baja el ritmo en **Conectar › Ritmo de envío**. Los envíos pendientes se reintentan solos.

## Límites de Instagram que conviene saber

- Instagram deja enviar **un** DM por comentario hasta que la persona responde o toca un botón. Por eso el primer mensaje lleva un botón: al tocarlo se abre la conversación y ya se le puede enviar el link.
- Solo se puede responder por DM a comentarios de los últimos 7 días.
- Después de que la persona toca el botón, hay 24 horas para seguir escribiéndole.
- Con el inicio de sesión unificado, Meta no documenta si se puede comprobar que alguien te sigue. Si la comprobación falla, Echother DM entrega el link igual, para no dejar a nadie esperando.

## Apps anteriores (inicio de sesión de Instagram)

Si tu app se creó antes de finales de 2026 y ves **Configuración de la API con inicio de sesión de Instagram**:

1. Copia de esa pantalla el **ID de la app de Instagram** y la **Clave secreta de la app de Instagram**. Pégalos en el panel y deja **vacío** el identificador de configuración.
2. En **Configurar el inicio de sesión empresarial de Instagram**, pega la URL de redirección del panel.
3. El webhook y lo demás es igual que arriba. Al conectar, se abre Instagram en vez de Facebook.
