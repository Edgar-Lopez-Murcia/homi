# 🗺️ Plan Maestro y Tareas Pendientes del Proyecto

Este documento centraliza todo el trabajo restante. Está diseñado como una guía de arquitectura y lógica de negocio, detallando **qué** se debe hacer y **cómo** debe funcionar internamente, sin incluir código, para que puedas abordar cada pieza cuando estés listo.

> **Nota sobre las prioridades:** Se han invertido las prioridades (Alta ahora es Media y viceversa) según tu solicitud, pero **la seguridad base y la integridad de la base de datos se mantienen inherentemente en Alta** porque son la base de todo el proyecto.

---

## 🔴 Prioridad Alta (Funcionalidad Central, Comunicación y Estructura)

### 1. Chat Interno y Mensajería
*   **Descripción:** Sistema de mensajería entre usuarios (ej. dueño e inquilino).
*   **Cómo se debe hacer (Lógica):**
    *   **Modelo 1 (Conversaciones):** Almacenará a los dos usuarios involucrados (IDs) y el estado de la conversación (activa, restringida, eliminada), con fechas de creación y edición.
    *   **Modelo 2 (Mensajes):** Almacenará el contenido. Se debe implementar un límite (ej. máximo 100 mensajes por día por chat para evitar spam). Debe incluir estados de visualización (leído/no leído) y banderas de borrado.
    *   **Notificaciones:** Se debe crear un sistema aparte que notifique al usuario cuando recibe un mensaje nuevo. Al principio, no requieres WebSockets; puedes hacer que el frontend consulte al backend cada cierto tiempo.

### 2. Separación de Comentarios y Likes
*   **Descripción:** Actualmente tienes un solo modelo para comentarios y likes.
*   **Cómo se debe hacer (Lógica):** Se deben dividir en dos colecciones independientes. El modelo de `Comentarios` debe tener una casilla numérica (`likesCount`) que actúe como un contador rápido. El modelo de `Likes` guardará el ID del usuario y el ID del comentario al que le dio "me gusta". Esto evita que el documento del comentario crezca infinitamente y colapse MongoDB.

### 3. Sistema de Sanciones y Multas Automatizado
*   **Descripción:** Controlador y lógica para castigar a los usuarios infractores.
*   **Cómo se debe hacer (Lógica):** Cuando un administrador cambie el estado de un reporte a "CONFIRMADO", se debe disparar una función automática que cree la multa en la base de datos. Además, se necesita una tarea programada (cron job) que se ejecute diariamente para verificar si una multa ya expiró (por tiempo de suspensión cumplido o por pago de la deuda).

### 4. Modelo de Cuentas Eliminadas
*   **Descripción:** Registro de seguridad para evitar que usuarios baneados creen cuentas nuevas fácilmente.
*   **Cómo se debe hacer (Lógica):** Antes de borrar definitivamente a un usuario, el sistema debe copiar datos clave (email, estado en el que estaba, cantidad de reportes) a un modelo de "Cuentas Eliminadas". Si alguien intenta registrarse con ese mismo correo, el sistema detectará el historial y bloqueará el registro o exigirá verificación manual.

### 5. Modelo de cuentas eliminadas
*   **Descripción:** Cuando una cuenta es eliminada se genera un documento donde se guarda lo mas importante de la cuenta que seria el email y los reportes a esa cuenta y si se crea una cuenta nueva se le agregen todos los reportes de la cuenta.
*   **Cómo se debe hacer (Lógica):** crear un modelo en la cuenta de models donde se agregen tanto el email como todos los reportes hacia la cuenta ya sean finalizados como los pendientes.

### 6. Verificación por Correo Electrónico
*   **Descripción:** Validar que los correos de los usuarios son reales.
*   **Cómo se debe hacer (Lógica):** Implementar el envío de un código temporal (usando servicios como Nodemailer o Resend) tanto para validar cuentas nuevas como para el proceso de recuperación de contraseñas.

### 7. Notificaciones Automáticas (Sistema)
*   **Descripción:** Alertas para el usuario.
*   **Cómo se debe hacer (Lógica):** Redactar y programar el envío de alertas (internas o por correo) cada vez que cambie el estado de un reporte, reserva o sanción (ej. "Tu reporte pasó de En Proceso a Desestimado").

### 8. Limpiador en Cascada (`limpiadorCascada.js`)
*   **Descripción:** Servicio para evitar registros huérfanos en Atlas.
*   **Cómo se debe hacer (Lógica):** Si se elimina una cuenta de usuario, este script debe ejecutarse y borrar automáticamente todos sus inmuebles, comentarios, likes, mensajes y reportes asociados. Si no se hace, la base de datos acumulará basura relacional.

---

## 🟡 Prioridad Media (Core del Negocio, Seguridad Avanzada y Flujos)

### 8. Sistema de Recuperación de Cuenta (Ciberseguridad)
*   **Descripción:** Restablecer contraseña sin iniciar sesión.
*   **Cómo se debe hacer (Lógica):**
    *   **Ruta 1 (Solicitud):** El usuario ingresa su email. El sistema genera un código numérico de 6 dígitos, le asigna una expiración (15 mins) y lo guarda. **Regla de oro:** Si el correo no existe, el sistema debe responder con un "éxito simulado" para que los hackers no descubran qué correos están registrados.
    *   **Ruta 2 (Restablecer):** Validar el código. **Blindaje:** Rechazar la petición si el código o el email llegan como arreglos (inyección). Se debe limitar a 5 intentos fallidos por usuario para evitar ataques de fuerza bruta; al quinto fallo, se destruye el código y se obliga a pedir otro. Al cambiar la contraseña, se limpian los campos temporales en la base de datos.

### 9. Modelo de Documentos y Verificación
*   **Descripción:** Asegurar que los usuarios y empresas son quienes dicen ser.
*   **Cómo se debe hacer (Lógica):** Crear un modelo que guarde: `usuario` (ID), `tipoDocumento` (cédula, pasaporte, matrícula, recibo), `urlDocumento` (en Backblaze), `estado` (pendiente, aprobado, rechazado) y fecha.
    *   **Sub-esquemas:** Crear lógica separada para usuarios normales y empresas. Las empresas deben tener requisitos más estrictos.
    *   **Regla:** Un inmueble **no se debe publicar** en la plataforma si el dueño no tiene sus documentos aprobados.

### 10. Pipeline de Imágenes (Multer + Sharp + Backblaze B2)
*   **Descripción:** Subida profesional de fotos de inmuebles.
*   **Cómo se debe hacer (Lógica):**
    *   **Paso 1 (Multer):** Recibir las imágenes en memoria RAM, no en el disco duro del servidor. Configurar un límite estricto (ej. 10MB por archivo) y validar que solo sean imágenes.
    *   **Paso 2 (Sharp):** Tomar la imagen en memoria, redimensionarla si es muy grande y convertirla a formato `.webp` (reduce el peso hasta en un 80% sin perder calidad).
    *   **Paso 3 (Backblaze):** Usar el SDK de AWS para subir el archivo optimizado al Bucket. Guardar en MongoDB **solo la URL de texto** resultante.

### 11. Sistema de Reservas (Booking)
*   **Descripción:** El corazón de la plataforma.
*   **Cómo se debe hacer (Lógica):** Se propone un flujo híbrido.
    *   El inquilino envía una postulación (estado: `pending_review`).
    *   El dueño acepta (estado: `approved`) y coordinan una visita.
    *   Si la visita es exitosa, se firma el contrato (estado: `contract_signed`). **Disparador automático:** En este momento, el estado del inmueble en el modelo `Properties` debe cambiar automáticamente de "disponible" a "arrendado" para que desaparezca del buscador.

### 12. Seguridad Global (Middlewares)
*   **Cómo se debe hacer (Lógica):**
    *   **Helmet:** Cabeceras HTTP seguras.
    *   **CORS:** Restringir a que solo tu frontend pueda consumir la API (no usar `*`).
    *   **Sanitización NoSQL:** Usar librerías que limpien los inputs para evitar que inyecten operadores de MongoDB como `$gt` o `$ne`.
    *   **Rate Limiting:** Aplicarlo globalmente y de forma estricta en rutas de login/registro (ej. 5 intentos / 15 min).
    *   **Errores Centralizados:** No devolver el *stack trace* de los errores al usuario final en producción.

### 13. Consulta de Agregación (Admin)
*   **Descripción:** Panel de administrador.
*   **Cómo se debe hacer (Lógica):** Implementar una query en MongoDB que agrupe múltiples reportes que apunten al mismo usuario o inmueble en una sola tarjeta. Así el admin puede aplicar una única sanción masiva en lugar de revisar reporte por reporte.

---

## 🔵 Prioridad Baja (Optimización, Futuro y Monetización)

### 14. Integración de IA Híbrida (Respuesta a tu pregunta)
*   **Descripción:** Chat de soporte y automatización.
*   **¿Es viable? Sí.** Lo que planteas se llama **Arquitectura de IA Híbrida (Router Pattern)**.
*   **Cómo se debe hacer:**
    *   No necesitas entrenar una IA desde cero (eso requiere millones de datos y servidores gigantes). 
    *   **IA Externa (Groq/DeepSeek):** La usas para consultas generales de los usuarios (ej. "¿Cómo funciona la plataforma?", "¿Qué es un contrato de arrendamiento?"). Es rapidísima y barata.
    *   **IA Personal:** Puedes usar un modelo de código abierto (como Llama 3 hospedado en tu servidor o vía API). A esta IA le inyectas un "System Prompt" (tus reglas de negocio) y le das acceso a tu base de datos para que verifique documentos, valide identidades o resuelva dudas internas de la plataforma, sin que datos sensibles salgan a servidores externos.
    *   **El Router:** Tu backend recibe la pregunta. Si es sobre temas sensibles/personales, la manda a tu IA personal. Si es general, la manda a Groq.

### 15. Pruebas de Rendimiento (`.explain()`)
*   **Descripción:** Optimizar MongoDB.
*   **Cómo se debe hacer:** Usar la herramienta de diagnóstico de MongoDB en tus queries de búsqueda de inmuebles. Verificar que el sistema esté usando índices (IXSCAN) y no escaneando toda la colección (COLLSCAN). Crear índices compuestos si es necesario.

### 16. Planes Premium
*   **Descripción:** Monetización y prioridad de inmuebles.
*   **Cómo se debe hacer:** En el modelo de `Properties`, agregar un campo del 1 al 5. Menor número = mayor prioridad en el buscador. Para evitar facturas mensuales molestas, la mejor opción es vender "Paquetes de Publicación" (ej. Pago único por subir 5 inmuebles con prioridad alta).

### 17. Restricciones de Contenido
*   **Descripción:** Filtros de palabras o fotos.
*   **Cómo se debe hacer:** Dejarlo para el final. Requiere un filtro de texto (array de palabras prohibidas) y un filtro de imágenes (posiblemente integrando una API de moderación de imágenes).

### 18. Tours Virtuales 3D y Compresión Avanzada
*   **Descripción:** Permitir que los propietarios suban recorridos virtuales 3D (fotogrametría) en lugar de solo fotos 2D.
*   **Cómo se debe hacer (Lógica):**
    *   **Impacto de Almacenamiento:** Un archivo 3D pesa entre 500MB y 3GB, a diferencia de una foto optimizada (300KB). Esto multiplica el uso de Backblaze B2.
    *   **Pipeline de Compresión:** La librería `Sharp` no sirve para 3D. Se debe implementar `gltf-transform` en el backend.
    *   **Proceso:** 
        1. Extraer las texturas del archivo 3D y comprimirlas a `.webp`.
        2. Reducir la geometría del modelo usando algoritmos como Draco o Meshopt (reduce el peso hasta un 90%).
        3. Guardar el archivo final (`.glb`) en Backblaze y la URL en el modelo de `Properties`.
    *   **Regla de Negocio:** Al ser un archivo tan pesado, esta función debe ser exclusiva para usuarios con "Planes Premium" o cobrarse como un extra adicional.

### 19. Preguntas Frecuentes (FAQ) por Inmueble
*   **Descripción:** Sección donde el dueño responde dudas recurrentes (mascotas, servicios, parqueadero) para reducir los mensajes en el chat.
*   **Cómo se debe hacer (Lógica):**
    *   **Modificación del Modelo (`Properties`):** En lugar de crear una colección nueva, añade un arreglo de subdocumentos dentro del modelo de inmuebles. Cada subdocumento debe tener dos campos de texto: `pregunta` y `respuesta`.
    *   **Flujo:** En el frontend, esta información se muestra en un acordeón (desplegable) en la vista del inmueble. Esto reduce la carga de trabajo en tu base de datos al evitar consultas cruzadas y ahorra tiempo al dueño.

### 20. Modelo y Lógica para Arriendos de Corta Estancia
*   **Descripción:** Dado que tu plataforma ofrece Corta Estancia, el sistema de reservas necesita reglas mucho más estrictas que en la larga estancia.
*   **Cómo se debe hacer (Lógica):**
    *   **Modificación al modelo `Properties`:** Añadir campos específicos para corta estancia: `maxHuespedes` (número), `minimoNoches` (número), `maximoNoches` (número) y `horaCheckIn` / `horaCheckOut` (texto).
    *   **Validación en el Controlador de Reservas (`Bookings`):** Antes de permitir que un usuario postule o reserve, el backend debe verificar estrictamente dos cosas:
        1.  **Aforo:** Si el inmueble tiene `maxHuespedes: 4`, el formulario de reserva debe rechazar cualquier intento de reservar para 5 personas.
        2.  **Tiempo:** Si la reserva es por 2 noches, pero el dueño configuró un `minimoNoches: 3`, el sistema debe bloquear la petición.
    *   **Bloqueo de Calendario:** Para corta estancia, es vital que el backend cruce las fechas de la nueva reserva con las reservas ya existentes en estado `approved` o `contract_signed` para evitar la sobreventa de noches.

---

## 📊 Análisis de Viabilidad: Sistemas de Reserva (Del documento de la IA)

Para que tengas claridad sobre cómo enfocar la tarea 11, aquí está el análisis de las opciones:

1.  **Alternativa A (Citas y Visitas):** El inquilino postula para *visitar*. **Viabilidad: Altísima.** Es lo más realista en Latinoamérica. Filtra a los curiosos y no requiere pasarelas de pago.
2.  **Opción 1 (Flujo Directo):** El inquilino se postula, el dueño acepta y firman. **Viabilidad: Alta.** Muy fácil de programar, pero la gente no suele alquilar sin ver.
3.  **Alternativa B (Depósito de Garantía):** El inquilino paga un 10-20% para reservar. **Viabilidad: Muy Baja (por ahora).** Requiere integración con Stripe/MercadoPago, manejo de reembolsos, seguridad bancaria y contratos legales. **No te metas en esto todavía.**

**🌟 Recomendación Final (Punto Dulce):** Usa la **Opción 1**, pero añade un campo de `fechaPropuesta`. El inquilino se postula, el dueño aprueba, chatean para coordinar la visita, y al marcar la visita como "completada", se habilita el botón para firmar el contrato (`contract_signed`). Obtienes lo mejor de ambos mundos sin la complejidad de los pagos.