// middleware/validarObjectId.js
import mongoose from 'mongoose';

export const validarObjectId = (paramName = 'id') => {
    return (req, res, next) => {
        const id = req.params[paramName];
        if (id && !mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ error: `El ID proporcionado (${paramName}) no tiene un formato válido` });
        }
        next();
    };
};