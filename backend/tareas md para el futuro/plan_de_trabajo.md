# 🛠️ Plan de Trabajo y Arquitectura de Implementación

Este documento es una guía técnica paso a paso para construir las tareas pendientes del proyecto. Detalla la lógica de negocio, los archivos que se deben crear o modificar en tu estructura actual (`models`, `controllers`, `routes`, etc.) y cómo deben comunicarse entre sí.

---

## 🔴 Prioridad Alta (Funcionalidad Central, Comunicación y Estructura)

### 1. Chat Interno y Mensajería
*   **En `models/`:** Crear `Conversations.js` (guarda IDs de participantes y estado) y `Messages.js` (guarda el texto, el ID de la conversación, emisor, estado de lectura y fecha).
*   **En `controllers/`:** Crear `chatController.js`. 
    *   **Lógica:** Cuando un usuario quiere chatear con otro, el controlador primero busca si ya existe una conversación entre ambos. Si no, la crea. Para enviar un mensaje, verifica que el usuario pertenezca a esa conversación y guarda el mensaje. Para obtener el historial, busca todos los mensajes de ese chat ordenados por fecha.
*   **En `routes/`:** Crear `chatRoutes.js`. Rutas para iniciar chat, enviar mensaje y obtener mensajes.
*   **En `utils/`:** Crear una función auxiliar que cuente los mensajes enviados por un usuario en las últimas 24 horas para bloquear el envío si supera el límite diario (anti-spam).

### 2. Separación de Comentarios y Likes
*   **En `models/`:** 
    *   Modificar `Comments.js`: Eliminar el arreglo de IDs de usuarios que dieron like. Añadir un campo numérico llamado `likesCount` (inicia en 0).
    *   Crear `Likes.js`: Tendrá dos campos, el ID del usuario y el ID del comentario.
*   **En `controllers/`:** Modificar `commentsController.js`.
    *   **Lógica de dar Like:** Cuando un usuario da like, el controlador primero busca en la colección `Likes` si ya existe ese registro. Si no existe, lo crea y suma +1 al `likesCount` del comentario. Si ya existe (el usuario quiere quitar su like), lo elimina y resta -1.
*   **Ventaja:** Evitas que el documento del comentario se vuelva gigante y pesado, mejorando el rendimiento de MongoDB.

### 3. Sistema de Sanciones y Multas Automatizado
*   **En `models/`:** Crear `Fines.js` (ID del usuario, motivo, monto, estado, fecha de expiración).
*   **En `controllers/`:** Modificar `reportsController.js`.
    *   **Lógica:** Cuando el administrador actualiza un reporte al estado "CONFIRMADO", este controlador debe llamar a una función que cree automáticamente un registro en la colección de `Fines`. Además, debe cambiar el estado del usuario sancionado a "restringido" o "baneado".
*   **En `utils/`:** Crear un script de mantenimiento (Cron Job). Este script se ejecutará automáticamente todos los días a medianoche. Su tarea será buscar en `Fines.js` todas las multas cuya fecha de expiración ya haya pasado o que estén pagadas, y automáticamente devolverle el estado "activo" al usuario.

### 4. Modelo de Cuentas Eliminadas
*   **En `models/`:** Crear `DeletedAccounts.js` (guarda email, estado previo y cantidad de reportes).
*   **En `controllers/`:** Modificar `usersController.js`.
    *   **Lógica:** En la función de eliminar cuenta, antes de hacer el borrado físico del usuario, el controlador copia sus datos clave al modelo `DeletedAccounts`. 
*   **En `middleware/`:** Crear `checkDeleted.js`. Este middleware se usará en la ruta de registro. Antes de dejar que alguien cree una cuenta, consulta la colección `DeletedAccounts`. Si el correo está ahí, bloquea el registro.

### 5. Verificación por Correo Electrónico
*   **En `models/`:** Modificar `Users.js`. Añadir campos como `isVerified` (booleano) y `verificationToken` (string).
*   **En `utils/`:** Crear un archivo `emailService.js`. Configurar Nodemailer o Resend. Crear funciones como `sendVerificationEmail(email, token)`.
*   **En `controllers/`:** Modificar `authController.js`. Al registrarse, generar el token, guardarlo en el usuario y llamar a `emailService`. Crear una ruta que reciba el token desde el enlace del correo y cambie `isVerified` a `true`.

### 6. Notificaciones Automáticas (Sistema)
*   **En `models/`:** Crear `Notifications.js` (ID del usuario, mensaje, tipo, leído/no leído).
*   **En `controllers/`:** Crear `notificationsController.js` con funciones para obtener las notificaciones de un usuario y marcarlas como leídas.
*   **Lógica transversal:** En los controladores de reportes, reservas y multas, cada vez que ocurra un cambio de estado importante, se debe importar el modelo `Notifications` y crear un registro para avisar al usuario afectado.

### 7. Limpiador en Cascada (`limpiadorCascada.js`)
*   **En `utils/`:** Crear este archivo. Contendrá funciones independientes (ej. `deleteUserData(userId)`).
*   **Lógica:** Esta función recibirá el ID del usuario. Buscará en los modelos de `Properties`, `Comments`, `Bookings`, y `Messages` todos los documentos que pertenezcan a ese ID y los borrará.
*   **En `controllers/`:** El controlador que elimina al usuario (`deleteUser`) debe llamar a este limpiador antes o después de borrar la cuenta principal, garantizando que no queden datos huérfanos en la base de datos.

---

## 🟡 Prioridad Media (Core del Negocio, Seguridad Avanzada y Flujos)

### 8. Sistema de Recuperación de Cuenta (Ciberseguridad)
*   **En `models/`:** Modificar `Users.js`. Añadir campos temporales (`resetCode`, `resetExpires`, `resetAttempts`).
*   **En `controllers/`:** Modificar `authController.js`.
    *   **Solicitud:** Recibir el email. Verificar estrictamente que sea un texto (evitar inyección de arreglos). Generar un código de 6 dígitos y una fecha de expiración (15 min). Guardarlo en el usuario. (Si el usuario no existe, simular éxito para despistar hackers).
    *   **Validación:** Recibir email, código y nueva contraseña. Verificar que no supere los 5 intentos fallidos. Comprobar que el código coincida y no esté vencido. Encriptar la nueva contraseña, guardarla y borrar los campos de recuperación.

### 9. Modelo de Documentos y Verificación
*   **En `models/`:** Crear `Documents.js` (usuario, tipoDocumento, urlDocumento, estado, fecha).
*   **En `controllers/`:** Crear `documentsController.js`.
    *   **Lógica:** El usuario sube un archivo a través de una ruta. El controlador guarda el estado como "pendiente". El administrador tiene otra ruta para cambiar el estado a "aprobado" o "rechazado".
*   **Regla de Negocio:** En el controlador de `Properties` (al crear un inmueble), antes de permitir la publicación, se debe verificar que el dueño tenga al menos un documento en estado "aprobado".

### 10. Pipeline de Imágenes (Multer + Sharp + Backblaze B2)
*   **En `middleware/`:** Crear `uploadImages.js`. Configurar Multer para recibir máximo 10 archivos, con límite de peso (ej. 10MB) y filtrar que solo sean imágenes. Guardar en memoria RAM (`memoryStorage`).
*   **En `utils/`:** 
    *   Crear `optimizeImage.js`: Usar Sharp para redimensionar y convertir a `.webp`.
    *   Crear `b2Storage.js`: Configurar el SDK de AWS para conectar con Backblaze y tener una función de subida.
*   **En `routes/`:** En la ruta de creación de propiedades, encadenar los middlewares: Multer recibe -> Sharp optimiza -> B2 sube -> Se inyecta la URL en `req.body` -> El controlador guarda en MongoDB.

### 11. Sistema de Reservas (Booking)
*   **En `models/`:** Crear `Bookings.js` (inquilino, inmueble, fechas, estado, mensaje).
*   **En `controllers/`:** Crear `bookingsController.js`.
    *   **Lógica:** Crear la reserva en estado `pending_review`. El dueño usa otra ruta para cambiarla a `approved` o `rejected`. 
    *   **Disparador Automático:** Cuando el estado cambie a `contract_signed`, el controlador debe hacer una actualización paralela en el modelo `Properties` para cambiar su estado de "disponible" a "arrendado" inmediatamente.

### 12. Seguridad Global (Middlewares)
*   **En `app.js`:** 
    *   Añadir `helmet()` para proteger las cabeceras HTTP.
    *   Configurar `cors()` para aceptar solo peticiones de la URL de tu frontend.
    *   Añadir `express-mongo-sanitize` para limpiar los inputs y evitar inyecciones NoSQL (elimina los `$` y `.` de los objetos).
*   **En `middleware/`:** Revisar `limitadorPeticiones.js`. Asegurarse de que esté aplicado agresivamente (ej. 5 peticiones por 15 min) en `routes/auth.js`.

### 13. Consulta de Agregación (Admin)
*   **En `controllers/`:** En `reportsController.js`, crear una nueva función (ej. `getGroupedReports`).
*   **Lógica:** Usar el pipeline de agregación de MongoDB (`$group`, `$match`). La idea es buscar en todos los reportes, agruparlos por el ID del usuario reportado, y contar cuántos reportes tiene cada uno. Esto le permite al admin ver: "El usuario X tiene 5 reportes, aplicar multa masiva con un solo clic".

---

## 🔵 Prioridad Baja (Optimización, Futuro y Monetización)

### 14. Integración de IA Híbrida
*   **En `controllers/`:** Crear `aiController.js`.
*   **Lógica:** Crear un "Router de Intenciones". Primero analiza el texto del usuario buscando palabras clave (ej. "contraseña", "documento", "pago"). Si detecta que es un problema interno, usa una IA local (o una API con un prompt muy estricto) que tenga acceso a la documentación de tu web. Si es una pregunta general, redirige la petición a la API de Groq o DeepSeek.

### 15. Pruebas de Rendimiento (`.explain()`)
*   **Lógica:** No es un archivo nuevo, es una técnica. Cuando hagas consultas complejas en `propertiesController.js` (ej. buscar por ciudad y precio), ejecuta la query en MongoDB Compass o Robo 3T y usa `.explain("executionStats")`. Si ves la palabra `COLLSCAN`, significa que está leyendo toda la base de datos (malo). Deberás ir a `models/Properties.js` y agregar `index: true` a los campos que usas para filtrar (ciudad, precio, tipo).

### 16. Planes Premium
*   **En `models/`:** En `Properties.js`, añadir un campo `priority` (número del 1 al 5).
*   **En `controllers/`:** En la función que obtiene los inmuebles para el buscador, añadir un `.sort({ priority: 1 })` para que los inmuebles con número menor aparezcan primero. Añadir validaciones en `usersController.js` para limitar cuántos inmuebles puede subir un usuario según su plan.

### 17. Restricciones de Contenido
*   **En `utils/`:** Crear `contentFilter.js`. Tendrá un arreglo con las palabras prohibidas.
*   **Lógica:** En los controladores que reciben texto largo (comentarios, descripción de inmuebles), pasar el texto por una función que busque coincidencias con el arreglo y reemplace las palabras con asteriscos o rechace la petición. Para imágenes, se requeriría integrar una API externa de moderación (AWS Rekognition o similar).

---

## 📊 Análisis de Viabilidad: Sistemas de Reserva (Booking)

*Recomendación para implementar en la tarea 11:*

1.  **Alternativa A (Solo Visitas):** Fácil, pero el dueño tiene que dar el paso final de cerrar el trato por fuera de la app.
2.  **Alternativa B (Depósito de Dinero):** Complejísimo. Requiere pasarelas de pago, contratos legales, manejo de reembolsos y seguridad financiera. **No recomendado para esta etapa.**
3.  **Opción 1 (Flujo Directo):** Fácil de programar (solo estados) pero irreal (nadie alquila sin ver).

**🏆 El "Punto Dulce" (Recomendado):** 
Usa el sistema de estados de la **Opción 1** (`pending_review`, `approved`, `contract_signed`), pero agrégale la lógica de la **Alternativa A**. El flujo sería: El inquilino postula proponiendo una fecha de visita (estado `pending_review`). El dueño aprueba (estado `approved`) y se activa el chat interno para coordinar. Una vez el dueño marca "Visita realizada", la app le habilita al inquilino el botón de "Firmar Contrato". Al firmarlo (estado `contract_signed`), el inmueble se bloquea automáticamente. No necesitas pasarela de pagos y es 100% realista.