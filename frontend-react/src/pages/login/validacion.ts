export interface FormularioLogin {
    email: string;
    password: string;
}

export type CampoLogin = keyof FormularioLogin;
export type ErroresLogin = Partial<Record<CampoLogin, string>>;

export const FORMULARIO_INICIAL: FormularioLogin = {
    email: "",
    password: "",
};

const REGEX_EMAIL = /^\S+@\S+\.\S+$/;
const LONGITUD_MINIMA_PASSWORD = 8;

/** Función pura: valida el formulario de login. */
export function validarLogin(form: FormularioLogin): ErroresLogin {
    const errores: ErroresLogin = {};

    if (!REGEX_EMAIL.test(form.email.trim())) {
        errores.email = "Escribe un correo válido";
    }

    if (form.password.length < LONGITUD_MINIMA_PASSWORD) {
        errores.password = `Mínimo ${LONGITUD_MINIMA_PASSWORD} caracteres`;
    }

    return errores;
}