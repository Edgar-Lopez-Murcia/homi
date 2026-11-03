const verificarDuenio = (modelo, campoDuenio = 'propietario', camposExtra = '') => {
    return async (req, res, next) => {
        try {
            const camposASeleccionar = `${campoDuenio} ${camposExtra}`.trim();
            const recurso = await modelo.findById(req.params.id).select(camposASeleccionar);
            
            if (!recurso) return res.status(404).json({ error: 'El recurso no existe' });
            
            
            if (!recurso[campoDuenio]) {
                return res.status(500).json({ error: 'Error de integridad en la base de datos: Falta el dueño' });
            }

            const esDuenio = recurso[campoDuenio].equals(req.usuario.id);
            const esAdmin = req.usuario.rol === 'admin';
            
            if (!esDuenio && !esAdmin) return res.status(403).json({ error: 'No tienes permisos sobre este recurso' });
            
            req.recurso = recurso; 
            next();
        } catch (err) { next(err); }
    };
};

export default verificarDuenio;
