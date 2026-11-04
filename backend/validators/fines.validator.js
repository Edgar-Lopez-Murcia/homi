import { z } from 'zod';

// Para cuando el admin crea una multa
export const crearMultaSchema = z.object({
    usuarioPenalizado: z.string().length(24, { message: "ID de usuario penalizado no válido" }),
    
    reportesOrigen: z.array(
        z.string().length(24, { message: "ID de reporte no válido" })
    ).min(1, { message: "Debe adjuntar al menos un reporte de origen" }),

    diasSuspension: z.coerce.number().min(0).max(3650), 
    precioMulta: z.coerce.number().min(1).max(100000000)
});
// Para cuando el admin actualiza el estado de pago
export const actualizarMultaSchema = z.object({
    pagada: z.boolean().optional(),
    estadoPenalizacion: z.enum(['PENDIENTE', 'PAGO_CONFIRMADO', 'EXPIRADA'])
});