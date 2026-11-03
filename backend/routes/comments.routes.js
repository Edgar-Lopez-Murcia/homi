// routes/comments.routes.js
import express from 'express';
import Comments from '../models/Comments.js';

import verificarToken from '../middleware/auth.js';
import verificarAdmin from '../middleware/admin.js';
import verificarUsuario from '../middleware/usuario.js';
import verificarDuenio from '../middleware/verificarDuenio.js';
import { validarObjectId } from '../middleware/validarObjectId.js';
import { limitadorComentarios } from '../middleware/limitadorPeticiones.js';

import { validarSchema } from '../utils/modelValidation.js';
import { 
    comentarioSchema, 
    editarComentarioSchema,
    cambiarEstadoSchema, 
    respuestaPropietarioSchema 
} from '../validators/comments.validator.js';

import {
    createComment,
    getCommentsByProperty,
    getAverageScore,
    replyToComment,
    updateComment,
    changeCommentStatus,
    deleteComment,
    toggleLike
} from '../controllers/comments.controller.js';

const router = express.Router();


// RUTAS ESTÁTICAS / ESPECÍFICAS (SIEMPRE PRIMERO)


router.post('/propiedad/:id', verificarToken, 
    verificarUsuario, validarObjectId(), limitadorComentarios, 
    validarSchema(comentarioSchema), createComment);

router.patch('/resena/:id/propietario', 
    verificarToken,
    validarObjectId(), 
    validarSchema(respuestaPropietarioSchema), 
    replyToComment
);

router.patch('/resena/:id/estado', 
    verificarToken, 
    verificarAdmin,
    validarObjectId(), 
    validarSchema(cambiarEstadoSchema), 
    changeCommentStatus
);

router.patch('/resena/:id', 
    verificarToken,
    validarObjectId(), 
    verificarDuenio(Comments, 'usuarioComentario', 'propiedad'), 
    validarSchema(editarComentarioSchema),
    updateComment
);

router.delete('/resena/:id', 
    verificarToken,
    validarObjectId(), 
    verificarDuenio(Comments, 'usuarioComentario', 'propiedad'), 
    deleteComment
);

router.post('/resena/:id/like', verificarToken, validarObjectId(), toggleLike);

router.get('/propiedad/:id/promedio',validarObjectId(), getAverageScore);



// RUTAS DINÁMICAS 


router.get('/propiedad/:id',validarObjectId(), getCommentsByProperty);

export default router;