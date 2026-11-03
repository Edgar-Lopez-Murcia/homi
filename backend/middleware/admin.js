// Middleware: verifica que el usuario autenticado tenga rol admin
function verificarAdmin(req, res, next) {
    if (!req.usuario) return res.status(401).json({ error: 'Sin autenticación.' });
    
    const rolUsuario = String(req.usuario.rol || '').toLowerCase();

    // 🚨 Usar la variable normalizada
    if (rolUsuario !== 'admin') {
        return res.status(403).json({ error: 'Acceso denegado - se requiere rol admin' })
    }
    next();
}

export default verificarAdmin;