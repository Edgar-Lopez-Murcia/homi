import express from 'express';
import Inmovables from '../models/verification/Inmovables.js';

import verificarToken from '../middleware/auth.js';
import verificarAdmin from '../middleware/admin.js';
import verificarDuenio from '../middleware/verificarDuenio.js';
import { limitadorVerificaciones } from '../middleware/limitadorPeticiones.js';
import { validarObjectId } from '../middleware/validarObjectId.js';
import { validarSchema } from '../utils/modelValidation.js';

import { 
    verificacionInmuebleSchema, 
    verificacionInmuebleEditarSchema, 
    validarInmuebleEditarSchema 
} from '../validators/verificationInmovables.validators.js';

import {
    getAllVerifications,
    getMyVerifications,
    createVerification,
    updateMyVerification,
    changeVerificationStatus,
    deleteVerification
} from '../controllers/verificationInmovables.controller.js';

const router = express.Router();


// RUTAS ESTÁTICAS Y DEL USUARIO


// Ver mis solicitudes de inmuebles
router.get('/me', verificarToken, getMyVerifications);

// Crear solicitud para un inmueble específico
router.post('/inmueble/:inmuebleId', 
    verificarToken,
    validarObjectId('inmuebleId'),
    limitadorVerificaciones, 
    validarSchema(verificacionInmuebleSchema), 
    createVerification
);

// Editar mi solicitud
router.put('/:id', 
    verificarToken,
    validarObjectId(),
    limitadorVerificaciones, 
    verificarDuenio(Inmovables, 'usuario'), 
    validarSchema(verificacionInmuebleEditarSchema), 
    updateMyVerification
);


// RUTAS DE ADMINISTRACIÓN


// Listar todas
router.get('/', verificarToken, verificarAdmin, getAllVerifications);

// Cambiar estado (activo/inactivo)
router.put('/:id/estado', 
    verificarToken, 
    verificarAdmin,
    validarObjectId(), 
    validarSchema(validarInmuebleEditarSchema), 
    changeVerificationStatus
);


// RUTAS GENERALES (Dinámicas)


router.delete('/:id', 
    verificarToken,
    validarObjectId(), 
    verificarDuenio(Inmovables, 'usuario'), 
    deleteVerification
);

export default router;