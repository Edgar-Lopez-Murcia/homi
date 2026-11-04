// validators/verificationInmobables.validator.js
import { z } from 'zod';

export const verificacionObjetoBase = z.object({

    esDueño: z.preprocess((val) => {
        if (val === "true") return true;
        if (val === "false") return false;
        return val;
    }, z.boolean({ required_error: "Es obligatorio especificar si eres el dueño del inmueble" })),

    documentoPropiedad: z.enum(['Certificado de Tradición', 'Escritura', 'Recibo Público'], {
        errorMap: () => ({ message: "El documento de propiedad debe ser: Certificado de Tradición, Escritura o Recibo Público" })
    }),

    documentoUrl: z.string().url({ message: "Debe ser una URL válida al archivo del documento" }),

    autorizacion: z.string().url({ message: "La autorización debe ser una URL válida de archivo" }).optional().or(z.literal('')),


})
export const verificacionInmuebleSchema = verificacionObjetoBase
.superRefine((datos, ctx) => {

    if (datos.esDueño === false) {
        
        if (!datos.autorizacion || datos.autorizacion.trim() === "") {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "El documento de autorización es obligatorio si no eres el dueño directo del inmueble",
                path: ["autorizacion"] 
            });
        }
    }
});


export const verificacionInmuebleEditarSchema = verificacionObjetoBase.partial()
.superRefine((datos, ctx) => {

    if (datos.esDueño === false) {
        
        if (!datos.autorizacion || datos.autorizacion.trim() === "") {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "El documento de autorización es obligatorio si no eres el dueño directo del inmueble",
                path: ["autorizacion"] 
            });
        }
    }
});;

export const validarInmuebleEditarSchema = verificacionObjetoBase
    .extend({
        estado: z.enum(['activo', 'inactivo'])
    })
    .partial();
    
