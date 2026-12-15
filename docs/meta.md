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

## 3. Copia el ID y la clave secreta

1. En el menú de la app: **Casos de uso › Instagram › Personalizar** (o "Configuración de la API con inicio de sesión de Instagram").
2. Arriba verás **ID de la app de Instagram** y **Clave secreta de la app de Instagram** (pulsa "Mostrar").
3. Pégalos en el panel, en **Conectar › Datos de tu app de Meta**, y pulsa **Guardar**.

Ojo: son los de **Instagram**, no el "ID de la app" de Facebook que aparece en Configuración básica.

## 4. Agrega tu cuenta como evaluadora

Mientras la app está en desarrollo, solo pueden conectarse cuentas con un rol en la app.

1. En el menú: **Roles de la app › Roles › Agregar personas › Evaluador de Instagram**. Escribe tu usuario de Instagram.
2. En el navegador, entra a instagram.com con tu cuenta › Configuración › **Apps y sitios web** › **Invitaciones de evaluador** › Aceptar.

## 5. Configura el webhook

En la misma pantalla de configuración de la API con inicio de sesión de Instagram:

1. Sección **Configurar webhooks**.
2. **URL de devolución de llamada**: pega la que dice "URL de devolución de llamada (webhook)" en el panel.
3. **Token de verificación**: pega el "Token de verificación" del panel.
4. **Verificar y guardar**. Echother DM tiene que estar encendido; si falla, revisa que tu dirección pública abra en el navegador.
5. En la lista de campos, activa la suscripción de **comments**, **messages** y **messaging_postbacks**.

## 6. Configura el inicio de sesión

1. Sección **Configurar el inicio de sesión empresarial de Instagram** › Configuración.
2. En **URL de redireccionamiento de OAuth**, pega la "URL de redireccionamiento de OAuth" del panel. Guarda.

## 7. Conecta tu cuenta

En el panel, **Conectar › Conectar Instagram**. Te lleva a Instagram: inicia sesión con la cuenta que agregaste como evaluadora y acepta los permisos. Vuelves al panel con "¡Instagram conectado!".

## 8. Publica la app

Para que lleguen los comentarios de **otras** personas, la app tiene que estar publicada.

1. **Configuración de la app › Básica**:
   - **URL de la política de privacidad**: pega "Política de privacidad" del panel.
   - **URL de eliminación de datos de usuario**: pega "Eliminación de datos" del panel.
   - Ícono de la app (cualquier imagen de 1024×1024) y una categoría.
   - Guarda.
2. Arriba, cambia el modo de la app de **Desarrollo** a **Publicado** (o en el menú, **Publicar**).

No hace falta pedir permisos avanzados ni pasar revisión: los permisos estándar alcanzan para tu propia cuenta.

## 9. Prueba

1. En el panel, **Automatizaciones › Nueva**: palabra clave `prueba`, tu link, activa, Guardar.
2. Con la **otra** cuenta, comenta `prueba` en una publicación tuya.
3. Te llega el DM con el botón. En **Actividad** lo ves como "Enviado".

## Si algo no funciona

- **No aparece nada en Actividad**: la app no está publicada, faltan campos suscritos en el webhook o tu computador estaba apagado. Prueba **Conectar › Reactivar avisos**.
- **"La firma no coincide"** en el registro: la clave secreta guardada no es la de la app de Instagram.
- **El DM falla por permisos**: revisa "Permitir acceso a los mensajes" en Instagram y vuelve a conectar.
- **Errores de límite**: Instagram frena cuentas que envían muchos DMs seguidos. Baja el ritmo en **Conectar › Ritmo de envío**. Los envíos pendientes se reintentan solos.

## Límites de Instagram que conviene saber

- Instagram deja enviar **un** DM por comentario hasta que la persona responde o toca un botón. Por eso el primer mensaje lleva un botón: al tocarlo se abre la conversación y ya se le puede enviar el link.
- Solo se puede responder por DM a comentarios de los últimos 7 días.
- Después de que la persona toca el botón, hay 24 horas para seguir escribiéndole.
