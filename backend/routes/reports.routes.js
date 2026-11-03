import express from 'express';
import verificarToken from '../middleware/auth.js';
import verificarAdmin from '../middleware/admin.js';
import { validarObjectId } from '../middleware/validarObjectId.js';
import { validarSchema } from '../utils/modelValidation.js';
import { limitadorReportes } from '../middleware/limitadorPeticiones.js';

import { 
    crearReporteSchema, 
    actualizarEstadoReporteSchema 
} from '../validators/reports.validator.js';

import {
    getReports,
    getReportById,
    createReport,
    updateReportStatus,
    deleteReport
} from '../controllers/reports.controller.js';

const router = express.Router();


// RUTAS PARA USUARIOS

// Cualquier usuario logueado puede crear un reporte
router.post('/', 
    verificarToken,
    limitadorReportes,
    validarSchema(crearReporteSchema), 
    createReport
);


// RUTAS PARA ADMINISTRADORES (Solo Admin)


// Listar todos los reportes 
router.get('/', verificarToken, verificarAdmin, getReports);

// Obtener un solo reporte
router.get('/:id', verificarToken, verificarAdmin, validarObjectId(), getReportById);

// Cambiar estado del reporte
router.patch('/:id/estado', 
    verificarToken, 
    verificarAdmin,
    validarObjectId(), 
    validarSchema(actualizarEstadoReporteSchema), 
    updateReportStatus
);

// Eliminar reporte
router.delete('/:id', verificarToken, verificarAdmin, validarObjectId(), deleteReport);

export default router;