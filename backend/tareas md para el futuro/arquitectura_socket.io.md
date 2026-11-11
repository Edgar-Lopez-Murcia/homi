# 📡 Arquitectura y Lógica de Socket.io (Tiempo Real)

Este documento detalla el plan de implementación para el sistema de mensajería y notificaciones en tiempo real utilizando **Socket.io**. El objetivo es construir un sistema robusto, seguro y escalable, integrando la validación de tokens y el estado de presencia de los usuarios.

---

## 🏗️ 1. Arquitectura Base (Backend y Frontend)

A diferencia de una API REST normal (donde el cliente pregunta y el servidor responde), Socket.io abre un túnel persistente.
*   **Backend (Node.js/Express):** Socket.io se inicializa adjuntándose al servidor HTTP existente (el mismo que usa Express). No necesitas crear un servidor nuevo, sino "envolver" el actual.
*   **Frontend:** Se instala la librería cliente de Socket.io. Al iniciar la aplicación, el cliente establece la conexión enviando sus credenciales.

---

## 🔐 2. Seguridad y Autenticación (El Handshake)

El momento exacto en que el cliente se conecta al servidor se llama "Handshake". Aquí es donde blindamos la conexión.

*   **Envío del Token:** El cliente no se conecta a ciegas; en el momento de la conexión, envía su Token JWT (el mismo que usas en las rutas protegidas de Express).
*   **Middleware de Socket:** En el backend, debes crear un middleware que intercepte la conexión. Este middleware tomará el Token, verificará que sea válido y extraerá el ID del usuario. Si el Token es falso o no existe, la conexión se rechaza inmediatamente.
*   **Vida Útil del Token (Los 15 minutos):** Como el token expira, el socket no puede quedarse abierto eternamente con un token viejo.
    *   **Lógica:** El Frontend debe estar al tanto de la expiración de su token. Antes de que expire, el Frontend solicita un nuevo token a la API (usando el Refresh Token).
    *   Una vez tiene el nuevo token, el Frontend **fuerza una desconexión y reconexión** del socket, enviando el nuevo Token en el nuevo Handshake. Esto garantiza que cada cierta cantidad de minutos, la conexión sea re-validada por seguridad.

---

## 🟢 3. Sistema de Presencia (¿Quién está en línea?)

Para saber si un usuario está conectado (y así decidir si enviarle un mensaje al instante o guardarlo para después), necesitas un registro de presencia.

*   **El Mapa de Conexiones:** En la memoria de tu servidor (o en Redis si el proyecto crece), debes tener un registro (un diccionario o Mapa) que asocie el `ID del Usuario` con el `ID de su Socket`.
*   **Múltiples Pestañas:** Un usuario puede tener la app abierta en su celular y en su PC. Por lo tanto, un usuario puede tener varios IDs de Socket asociados. El backend debe manejar esta lista.
*   **Heartbeat (Latido):** Para saber si el usuario sigue ahí y no se le cayó el internet, el cliente envía una señal invisible (ping) cada cierto tiempo (ej. 15 segundos). Si el servidor no recibe ese latido, marca al usuario como "Desconectado" y limpia su registro.
*   **Uso de la Presencia:** Cuando alguien intenta enviar un mensaje, tu backend consulta este mapa. Si el receptor está ahí, le empuja el mensaje. Si no, lo guarda en MongoDB y le envía una notificación push (o un correo).

---

## 💬 4. Flujo de Mensajería (El Chat)

El chat no se guarda en el socket, se guarda en tu base de datos MongoDB (usando los modelos que ya planeaste).

*   **Salas (Rooms):** Socket.io permite agrupar conexiones en "salas". Cada vez que se crea una conversación entre el Usuario A y el B, se crea una sala privada con el ID de esa conversación.
*   **Enviar un Mensaje:** 
    1. El Usuario A envía un mensaje.
    2. El Frontend emite un evento (ej. `enviar_mensaje`) al Backend.
    3. El Backend recibe el mensaje, lo guarda en la base de datos (MongoDB) y luego emite un evento (ej. `recibir_mensaje`) **solo a la sala de esa conversación**.
    4. El Usuario B (si está conectado y dentro de esa sala) recibe el mensaje al instante.
*   **Confirmación de Lectura:** Cuando el Usuario B abre el chat, su frontend emite un evento avisando que ha leído los mensajes. El backend actualiza la base de datos y se lo notifica al Usuario A para que le aparezcan los "dos checks azules".

---

## 🔔 5. Sistema de Notificaciones Push

Las notificaciones funcionan de forma parecida al chat, pero no van a una "sala", sino directo al socket de un usuario específico.

*   **Lógica:** Imagina que un administrador aprueba un reporte o un inmueble. El controlador de Express que maneja esa acción debe tener acceso a la instancia de Socket.io.
*   **El Disparo:** El controlador busca en el Mapa de Presencia el ID del Socket del usuario afectado y le envía un evento (ej. `nueva_notificacion`) con el texto del aviso.
*   **Sin Polling:** El frontend ya no tiene que preguntar cada 5 segundos "¿tengo notificaciones nuevas?". Simplemente se queda escuchando el evento, y cuando el backend lo dispara, el frontend actualiza la campanita de notificaciones al instante.

---

## 🗂️ 6. Estructura de Archivos Sugerida

Para mantener tu arquitectura limpia (como la tienes actualmente con `routes` y `controllers`):

*   **`app.js` o `server.js`:** Aquí inicializas Socket.io y lo unes a tu servidor HTTP. Lo exportas para que otros archivos puedan usarlo.
*   **`sockets/socketManager.js` (Nuevo):** Aquí va toda la lógica de Socket.io. El middleware de autenticación, los eventos de conexión/desconexión, el manejo del mapa de presencia y los eventos de chat.
*   **`controllers/`:** Tus controladores actuales (ej. `reportsController.js`, `bookingsController.js`) deberán importar la instancia de Socket.io para disparar notificaciones cuando ocurran eventos importantes.

---

## 🚀 Resumen del Flujo Completo

1. El usuario inicia sesión -> Obtiene Token -> Se conecta a Socket enviando el Token.
2. El servidor valida el Token -> Acepta la conexión -> Agrega al usuario al Mapa de Presencia.
3. El usuario A entra a un chat -> Se une a la "Sala" de esa conversación.
4. El usuario A escribe -> El backend guarda en MongoDB -> El backend emite a la sala -> El usuario B lo recibe en tiempo real.
5. El token expira -> El frontend pide uno nuevo -> El frontend se reconecta al socket para validar.
6. El usuario cierra la app -> El servidor detecta la desconexión -> Lo quita del Mapa de Presencia.