export interface FormularioRegistro {
    nombre: string;
    email: string;
    password: string;
    confirmar: string;
    departamento: string;
    municipio: string;
}

export type CampoRegistro = keyof FormularioRegistro;
export type ErroresRegistro = Partial<Record<CampoRegistro, string>>;

export const FORMULARIO_INICIAL: FormularioRegistro = {
    nombre: "",
    email: "",
    password: "",
    confirmar: "",
    departamento: "",
    municipio: "",
};

const LONGITUD_MINIMA_NOMBRE = 3;
const LONGITUD_MINIMA_PASSWORD = 8;
const REGEX_EMAIL = /^\S+@\S+\.\S+$/;

/** Reglas de contraseña evaluadas en orden; se informa de la primera que falle. */
const REGLAS_PASSWORD: ReadonlyArray<{ cumple: (valor: string) => boolean; mensaje: string }> = [
    { cumple: (v) => v.length >= LONGITUD_MINIMA_PASSWORD, mensaje: `Mínimo ${LONGITUD_MINIMA_PASSWORD} caracteres` },
    { cumple: (v) => /[A-Z]/.test(v), mensaje: "Falta una mayúscula" },
    { cumple: (v) => /[a-z]/.test(v), mensaje: "Falta una minúscula" },
    { cumple: (v) => /\d/.test(v), mensaje: "Falta un número" },
];

function validarPassword(password: string): string | undefined {
    return REGLAS_PASSWORD.find((regla) => !regla.cumple(password))?.mensaje;
}

/** Función pura: recibe el formulario y devuelve únicamente los campos con error. */
export function validarRegistro(form: FormularioRegistro): ErroresRegistro {
    const errores: ErroresRegistro = {};

    if (form.nombre.trim().length < LONGITUD_MINIMA_NOMBRE) {
        errores.nombre = `Escribe tu nombre (mínimo ${LONGITUD_MINIMA_NOMBRE} caracteres)`;
    }

    if (!REGEX_EMAIL.test(form.email.trim())) {
        errores.email = "Escribe un correo válido";
    }

    const errorPassword = validarPassword(form.password);
    if (errorPassword) errores.password = errorPassword;

    if (form.confirmar !== form.password) {
        errores.confirmar = "Las contraseñas no coinciden";
    }

    if (!form.departamento) errores.departamento = "Selecciona un departamento";
    if (!form.municipio) errores.municipio = "Selecciona un municipio";

    return errores;
}
