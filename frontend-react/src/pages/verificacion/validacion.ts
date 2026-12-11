export interface FormularioVerificacion {
    documento: string;
    telefono: string;
}

export type CampoVerificacion = keyof FormularioVerificacion;
export type ErroresVerificacion = Partial<Record<CampoVerificacion, string>>;

export const FORMULARIO_INICIAL: FormularioVerificacion = {
    documento: "",
    telefono: "",
};

const LONGITUD_MINIMA_DOCUMENTO = 7;
const REGEX_TELEFONO = /^\+?[0-9\s-]{7,15}$/;

/** Función pura: valida los datos de verificación. */
export function validarVerificacion(form: FormularioVerificacion): ErroresVerificacion {
    const errores: ErroresVerificacion = {};

    if (form.documento.trim().length < LONGITUD_MINIMA_DOCUMENTO) {
        errores.documento = `El documento debe tener al menos ${LONGITUD_MINIMA_DOCUMENTO} caracteres`;
    }

    if (!REGEX_TELEFONO.test(form.telefono.trim())) {
        errores.telefono = "Escribe un número de teléfono válido (ej: +57 300 123 4567)";
    }

    return errores;
}