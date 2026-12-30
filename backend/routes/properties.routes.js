// routes/properties.routes.js
import express from 'express';
import Properties from '../models/Properties.js';
import { getLocations } from '../controllers/locations.controller.js';

import verificarToken from '../middleware/auth.js';
import verificarAdmin from '../middleware/admin.js';
import verificarPublicante from '../middleware/publicante.js';
import verificarDuenio from '../middleware/verificarDuenio.js';
import { validarObjectId } from '../middleware/validarObjectId.js';

// Importamos el validador corregido (con llaves)
import { validarSchema } from '../utils/modelValidation.js';
import { propiedadSchema, propiedadEditarSchema } from '../validators/properties.validator.js';

// Importamos TODOS los controladores
import { 
    getProperties, 
    getPropertyById,
    getMyProperties,
    getPropertiesAnalysis,
    getPropertiesStats,
    createProperty,
    updateProperty,
    addAreasToProperty,
    removeAreaFromProperty,
    deleteProperty
} from '../controllers/properties.controller.js';

const router = express.Router();


//  RUTAS PÚBLICAS

router.get('/', getProperties);
router.get('/ubicaciones', getLocations);


//  RUTAS PRIVADAS Y DE ADMINISTRACIÓN


router.get('/propios/mis-inmuebles', verificarToken, verificarPublicante, getMyProperties);
router.get('/analisis', verificarToken, verificarAdmin, getPropertiesAnalysis);
router.get('/analisis/estadisticas', verificarToken, verificarAdmin, getPropertiesStats);



//  RUTAS PÚBLICAS DINÁMICAS 

router.get('/:id',validarObjectId(), getPropertyById);



//  RUTAS DE MUTACIÓN (POST, PUT, DELETE)


router.post('/', 
    verificarToken, 
    verificarPublicante, 
    validarSchema(propiedadSchema), 
    createProperty
);

router.put('/:id', 
    verificarToken, 
    verificarPublicante,
    validarObjectId(),
    verificarDuenio(Properties), 
    validarSchema(propiedadEditarSchema),
    updateProperty
);

router.put('/:id/agregar-areas', 
    verificarToken, 
    verificarPublicante,
    validarObjectId(), 
    verificarDuenio(Properties, 'propietario', 'zonas areas'), 
    addAreasToProperty
);

router.put('/:id/eliminar-area/:areaId/:nombreZona', 
    verificarToken, 
    verificarPublicante,
    validarObjectId(),
    validarObjectId('areaId'), 
    removeAreaFromProperty
);

router.delete('/:id', 
    verificarToken, 
    verificarPublicante,
    validarObjectId(), 
    verificarDuenio(Properties), 
    deleteProperty
);

export default router;