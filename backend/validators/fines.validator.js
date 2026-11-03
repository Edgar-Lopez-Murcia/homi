import { z } from 'zod';
import { idSchema } from './globals.validator.js';

// Para cuando el admin crea una multa
export const crearMultaSchema = z.object({

    usuarioPenalizado: z.string().regex(idSchema, { message: "ID de usuario no válido" }),

    reportesOrigen: z.array(z.string().regex(idSchema)).min(1, { message: "Debe adjuntar al menos un reporte de origen" }),

    diasSuspension: z.coerce.number().min(0).max(3650), 
    precioMulta: z.coerce.number().min(0).max(100000000)
});

// Para cuando el admin actualiza el estado de pago
export const actualizarMultaSchema = z.object({
    pagada: z.boolean(),
    estadoPenalizacion: z.enum(['PENDIENTE', 'PAGO_CONFIRMADO', 'EXPIRADA'])
});