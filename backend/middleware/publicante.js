// middleware/verificarPublicante.js
import Usuario from '../models/Users.js'

async function verificarPublicante(req, res, next) {
    if (!req.usuario) {
        return res.status(401).json({ error: 'Sin autenticación. Inicie sesión.' });
    }

    try {
        const usuarioDB = await Usuario.findById(req.usuario.id);
        
        if (!usuarioDB) {
            return res.status(404).json({ error: 'El usuario ya no existe en el sistema.' });
        }

        const estadosBaneados = ['BANNED', 'SUSPENDED', 'RESTRICTED'];
        if (estadosBaneados.includes(usuarioDB.estado)) {
            return res.status(403).json({ error: 'Tu cuenta ha sido penalizada o suspendida. Acceso denegado.' });
        }

        const esAdmin = String(usuarioDB.rol || '').toLowerCase() === 'admin';
        const esPublicante = ['propietario', 'empresa'].includes(usuarioDB.tipoUsuario);
        const estaVerificado = usuarioDB.verificado === true;

        if (!esAdmin && (!esPublicante || !estaVerificado)) {
            return res.status(403).json({ error: 'Acceso denegado - Requiere verificación de cuenta o rol de administrador.' });
        }

        next();

    }  catch (err) {
        next(err)
    }
}

export default verificarPublicante;
