import express from 'express';
import verificarToken from '../middleware/auth.js';
import verificarAdmin from '../middleware/admin.js';
import { validarObjectId } from '../middleware/validarObjectId.js';
import { validarSchema } from '../utils/modelValidation.js';

import { crearMultaSchema, actualizarMultaSchema } from '../validators/fines.validator.js';
import { getAllFines, getMyFines, createFine, updateFine, deleteFine } from '../controllers/fines.controller.js';

const router = express.Router();


// RUTAS DEL USUARIO

router.get('/me', verificarToken, getMyFines);


// RUTAS DEL ADMIN

router.get('/', verificarToken, verificarAdmin, getAllFines);

router.post('/', 
    verificarToken, 
    verificarAdmin, 
    validarSchema(crearMultaSchema), 
    createFine
);

router.put('/:id', 
    verificarToken, 
    verificarAdmin, 
    validarObjectId(), 
    validarSchema(actualizarMultaSchema), 
    updateFine
);

router.delete('/:id', 
    verificarToken, 
    verificarAdmin, 
    validarObjectId(), 
    deleteFine
);

export default router;