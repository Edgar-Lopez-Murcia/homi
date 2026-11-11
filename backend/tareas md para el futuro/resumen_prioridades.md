# 🎯 Resumen de Prioridades y Ajustes Estratégicos

Este documento sintetiza el estado del proyecto, las decisiones clave de arquitectura y los ajustes necesarios para garantizar un desarrollo sostenible, seguro y alineado con el Producto Mínimo Viable (MVP).

---

## 🔴 Prioridad Alta: El Núcleo del Producto y la Confianza

Estas funcionalidades son los cimientos sobre los que se sostiene la plataforma. Sin ellas, el sistema no es seguro ni operativo.

*   **Comunicación y Mensajería:** Un chat interno entre usuarios es esencial para coordinar visitas y resolver dudas. Debe diseñarse con modelos separados para conversaciones y mensajes, incluyendo notificaciones y límites anti-spam.
*   **Integridad de Datos y Relaciones:** La separación de `Comentarios` y `Likes` es una decisión arquitectónica crítica. Evita que los documentos de MongoDB crezcan de forma descontrolada, manteniendo las consultas rápidas y eficientes.
*   **Moderación Automatizada:** El sistema de sanciones y multas debe ser autónomo. Al confirmar un reporte, se debe generar la sanción y un proceso programado (cron job) debe encargarse de verificar su expiración o pago para rehabilitar al usuario.
*   **Seguridad y Prevención de Fraude:** El modelo de "Cuentas Eliminadas" es una barrera de seguridad pasiva pero fundamental. Impide que usuarios con historial negativo (baneados o con múltiples reportes) vuelvan a registrarse fácilmente con el mismo correo.
*   **Higiene de la Base de Datos:** El `limpiadorCascada.js` es un servicio de mantenimiento obligatorio. Garantiza que, al eliminar una cuenta, todos sus datos asociados (inmuebles, comentarios, mensajes) se borren también, evitando registros huérfanos que degradan el rendimiento y la lógica del negocio a largo plazo.

---

## 🟡 Prioridad Media: El Motor del Negocio y la Seguridad Activa

Estas tareas permiten que el negocio funcione de forma realista y protegen activamente a los usuarios.

*   **Ciberseguridad en Autenticación:** El sistema de recuperación de contraseña debe ser robusto. La lógica de "éxito simulado" (no revelar si un correo existe) y el bloqueo tras 5 intentos fallidos son defensas esenciales contra ataques de fuerza bruta y enumeración de usuarios.
*   **Verificación de Identidad:** El modelo de `Documentos` es el pilar de la confianza. Sin él, cualquiera podría publicar un inmueble falso. La regla de negocio es estricta: un inmueble no se publica si el dueño no tiene sus documentos aprobados.
*   **Gestión de Archivos Profesional:** El pipeline de imágenes (`Multer` + `Sharp` + `Backblaze B2`) no es un lujo, es una necesidad. Recibir imágenes en memoria, optimizarlas a `.webp` y subirlas a un almacenamiento externo barato protege el servidor y la base de datos.
*   **Flujo de Reservas Realista:** El "Punto Dulce" (postulación -> aprobación -> visita -> contrato) es la opción más viable. Es realista para el mercado, no requiere pasarelas de pago complejas y utiliza un disparador automático para bloquear el inmueble al firmar el contrato, evitando la sobreventa.
*   **Seguridad Perimetral:** La implementación de `Helmet`, `CORS` estricto, sanitización contra inyección NoSQL y `Rate Limiting` global son la armadura del backend. No son opcionales; son la primera línea de defensa.
*   **Eficiencia Administrativa:** La consulta de agregación para agrupar reportes permite al administrador tomar decisiones informadas y aplicar sanciones masivas con un solo clic, optimizando su tiempo.

---

## 🔵 Prioridad Baja: Futuro, Optimización y Monetización

Estas tareas se abordarán una vez que el núcleo esté estable y validado.

*   **Inteligencia Artificial Híbrida:** La arquitectura de "Router de Intenciones" es viable. Permite usar una IA externa (Groq/DeepSeek) para consultas generales y una IA personalizada (con acceso a tu lógica de negocio) para temas sensibles, sin exponer datos críticos a terceros.
*   **Rendimiento de Base de Datos:** Las pruebas con `.explain()` no crean funcionalidad, pero aseguran que el sistema escale. Identificar y corregir escaneos de colección (`COLLSCAN`) mediante índices compuestos es vital para un crecimiento sostenido.
*   **Monetización:** Los planes premium con prioridad del 1 al 5 son un buen modelo. Vender "paquetes de publicación" en lugar de suscripciones mensuales evita la fricción de facturación y se adapta mejor a los usuarios que publican de forma esporádica.
*   **Moderación de Contenido:** Los filtros de palabras e imágenes son importantes para la comunidad, pero su implementación (especialmente la de imágenes) requiere servicios externos y puede dejarse para el final del proyecto.

---

## ⚖️ Decisiones de Arquitectura Clave y su Justificación

*   **Separación de `Comentarios` y `Likes`:** Se eligió esta arquitectura para evitar documentos de MongoDB gigantescos y de rápido crecimiento, que degradarían el rendimiento de las consultas. Mantener un contador numérico en el comentario y los likes en una colección aparte es la práctica recomendada para sistemas con alta interacción.
*   **WebSockets Socket.io (Mensajería):** Se recomienda iniciar WebSockets (Socket.io) se justificará con el tráfico de usuarios concurrentes y la necesidad de actualizaciones en tiempo real lo requieran.
*   **No implementar Pasarelas de Pago:** Se descarta la opción de depósito de garantía (tipo Airbnb) por su alta complejidad técnica, legal y de seguridad. Se opta por un flujo de reserva basado en estados y acuerdos entre las partes, que es igualmente efectivo para el objetivo del proyecto y mucho más viable de desarrollar en esta etapa.