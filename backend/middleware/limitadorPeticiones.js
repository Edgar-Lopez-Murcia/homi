// middleware/limitadorPeticiones.js
import { rateLimit, ipKeyGenerator} from 'express-rate-limit';

const limitadorGlobal = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 100, // Límite de 100 peticiones por IP cada 15 min
    keyGenerator: (req) => {
        // Si el usuario está autenticado, usa su ID; si no, usa la IP
        return req.usuario ? req.usuario.id : ipKeyGenerator(req.ip);
    },
    message: { error: "Demasiadas peticiones desde esta IP. Intenta más tarde." },
    standardHeaders: true,
    legacyHeaders: false,
});

const limitadorLogin = rateLimit({
    windowMs: 15 * 60 * 1000, // Ventana de tiempo: 15 minutos
    max: 5, // Máximo 5 intentos por IP
    keyGenerator: (req) => {
        // Si el usuario está autenticado, usa su ID; si no, usa la IP
        return req.usuario ? req.usuario.id : ipKeyGenerator(req.ip);
    },
    message: { 
        error: "Demasiados intentos de inicio de sesión. Por favor, inténtalo de nuevo en 15 minutos." 
    },
    standardHeaders: true, // Devuelve información del límite en los headers 'RateLimit-*'
    legacyHeaders: false, // Desactiva los headers antiguos 'X-RateLimit-*'
});

const limitadorLikes = rateLimit({
    windowMs: 1 * 60 * 1000, // Ventana de tiempo: 1 minuto
    max: 15, // Máximo 15 clics (Likes/Unlikes) por IP en ese minuto
    keyGenerator: (req) => {
        // Si el usuario está autenticado, usa su ID; si no, usa la IP
        return req.usuario ? req.usuario.id : ipKeyGenerator(req.ip);
    },
    message: {
        error: "Estás interactuando demasiado rápido con los botones de 'Me gusta'. Por favor, espera un minuto."
    },
    standardHeaders: true,
    legacyHeaders: false,
});

const limitadorComentarios = rateLimit({
    windowMs: 1 * 60 * 1000,
    max: 5,
    keyGenerator: (req) => {
        // Si el usuario está autenticado, usa su ID; si no, usa la IP
        return req.usuario ? req.usuario.id : ipKeyGenerator(req.ip);
    },
    message: {
        error: "Estás inetractuando demasiado rápido con los 'Comentarios. Por favor, espera un minuto."
    },
    standardHeaders: true,
    legacyHeaders: false,
});

const limitadorCambioPassword = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hora
    max: 3, // Máximo 3 intentos por hora
    keyGenerator: (req) => {
        // Si el usuario está autenticado, usa su ID; si no, usa la IP
        return req.usuario ? req.usuario.id : ipKeyGenerator(req.ip);
    },
    message: { error: "Demasiados intentos de cambio de contraseña. Intenta de nuevo en 1 hora." },
    standardHeaders: true,
    legacyHeaders: false,
});

const limitadorReportes = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hora
    max: 5, // Máximo 5 reportes por hora por usuario
    keyGenerator: (req) => req.usuario ? req.usuario.id : ipKeyGenerator(req.ip),
    message: { error: "Has enviado demasiados reportes. Por favor, espera una hora antes de enviar otro." },
    standardHeaders: true,
    legacyHeaders: false,
});

// Para evitar spam en las solicitudes de verificación (Owners/Companies/Inmovables)
const limitadorVerificaciones = rateLimit({
    windowMs: 24 * 60 * 60 * 1000, // 1 día
    max: 5, // Máximo 3 intentos por día (por si se equivocan subiendo documentos)
    keyGenerator: (req) => req.usuario ? req.usuario.id : ipKeyGenerator(req.ip),
    message: { error: "Has excedido el límite de intentos de verificación diarios. Intenta mañana." },
    standardHeaders: true,
    legacyHeaders: false,
});

//  Para creación de inmuebles (evitar que un bot publique 1000 casas de golpe)
const limitadorCreacionPropiedades = rateLimit({
    windowMs: 24 * 60 * 60 * 1000, // 1 día
    max: 10, // Máximo 10 publicaciones por día
    keyGenerator: (req) => req.usuario ? req.usuario.id : ipKeyGenerator(req.ip),
    message: { error: "Has alcanzado el límite de publicaciones diarias." },
    standardHeaders: true,
    legacyHeaders: false,
});

export { 
    limitadorGlobal, limitadorLogin, limitadorLikes, 
    limitadorComentarios, limitadorCambioPassword,
    limitadorReportes, limitadorVerificaciones, limitadorCreacionPropiedades
};


