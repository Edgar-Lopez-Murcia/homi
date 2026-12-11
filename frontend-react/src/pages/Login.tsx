import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import Campo, { claseInput } from "../components/ui/Campo";
import CampoPassword from "../components/ui/CampoPassword";
import { BotonOnda } from "../components/ui/BotonOnda";
import { PanelMarca } from "../components/features/PanelMarca";
import { useAuth } from "../context/AuthContext";
import {
    FORMULARIO_INICIAL,
    validarLogin,
    type CampoLogin,
    type ErroresLogin,
    type FormularioLogin,
} from "./login/validacion";

type EstadoEnvio = "inactivo" | "enviando" | "error";

const MENSAJE_ERROR_GENERICO = "Credenciales incorrectas";
const MENSAJE_ERROR_RED = "No se pudo conectar al servidor";

export default function Login() {
    const navegar = useNavigate();
    const { login } = useAuth();

    const [form, setForm] = useState<FormularioLogin>(FORMULARIO_INICIAL);
    const [errores, setErrores] = useState<ErroresLogin>({});
    const [estado, setEstado] = useState<EstadoEnvio>("inactivo");
    const [mensajeError, setMensajeError] = useState("");

    const enviando = estado === "enviando";

    function manejarCambio(e: ChangeEvent<HTMLInputElement>) {
        const campo = e.target.name as CampoLogin;
        const { value } = e.target;

        setForm((previo) => ({ ...previo, [campo]: value }));
        setErrores((previo) => ({ ...previo, [campo]: undefined }));
        setEstado((previo) => (previo === "error" ? "inactivo" : previo));
    }

    async function manejarEnvio(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (enviando) return;

        const nuevosErrores = validarLogin(form);
        setErrores(nuevosErrores);
        if (Object.keys(nuevosErrores).length > 0) return;

        setEstado("enviando");
        setMensajeError("");

        try {
            // Asumiendo que tu función login devuelve un booleano o lanza un error
            const exito = await login(form.email.trim().toLowerCase(), form.password);

            if (!exito) {
                setMensajeError(MENSAJE_ERROR_GENERICO);
                setEstado("error");
                return;
            }

            navegar("/");
        } catch (error: unknown) {
            setMensajeError(error instanceof Error && error.message ? error.message : MENSAJE_ERROR_RED);
            setEstado("error");
        }
    }

    return (
        <div className="h-screen w-full flex bg-white dark:bg-slate-900 overflow-hidden">
            <PanelMarca />

            <main className="w-full lg:w-[40%] h-full overflow-y-auto bg-white dark:bg-slate-900 flex items-start justify-center p-6 sm:p-12 border-gray-200 dark:border-slate-700 shadow-[-10px_0_15px_-3px_rgba(0,0,0,0.02)] relative z-20">
                <div className="w-full max-w-sm flex flex-col gap-5 mt-0 mb-8">
                    <button
                        type="button"
                        onClick={() => navegar(-1)}
                        className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white transition-colors w-fit mb-2"
                    >
                        <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                        Volver
                    </button>

                    <section>
                        <h1 className="text-2xl font-extrabold tracking-tight mb-1 text-gray-900 dark:text-white">
                            Inicia sesión<span className="text-black dark:text-white">.</span>
                        </h1>
                        <p className="text-gray-500 dark:text-gray-400 text-sm">
                            Ingresa a tu cuenta para continuar.
                        </p>
                    </section>

                    <form onSubmit={manejarEnvio} noValidate className="flex flex-col gap-5">
                        <Campo etiqueta="Correo electrónico" nombre="email" error={errores.email}>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                autoComplete="email"
                                value={form.email}
                                onChange={manejarCambio}
                                placeholder="ana@ejemplo.com"
                                aria-invalid={Boolean(errores.email)}
                                className={claseInput(errores.email)}
                            />
                        </Campo>

                        <CampoPassword
                            etiqueta="Contraseña"
                            nombre="password"
                            value={form.password}
                            onChange={manejarCambio}
                            placeholder="Tu contraseña"
                            error={errores.password}
                            autoComplete="current-password"
                        />

                        <div className="flex justify-end">
                            <a
                                href="#"
                                className="text-sm text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white transition-colors underline"
                            >
                                ¿Olvidaste tu contraseña?
                            </a>
                        </div>

                        <div className="pt-2">
                            <BotonOnda
                                type="submit"
                                disabled={enviando}
                                className="mt-2 bg-gray-900 dark:bg-sky-600 text-white px-7 py-3 rounded-xl text-sm font-semibold active:bg-gray-700 dark:active:bg-sky-800 transition-colors disabled:opacity-50 w-full"
                            >
                                {enviando ? "Ingresando..." : "Ingresar →"}
                            </BotonOnda>
                        </div>

                        {estado === "error" && (
                            <p
                                role="alert"
                                className="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-xl p-4 text-sm font-semibold text-center"
                            >
                                {mensajeError}
                            </p>
                        )}
                    </form>

                    <p className="text-sm text-gray-500 dark:text-gray-400 text-center mt-1">
                        ¿No tienes una cuenta?{" "}
                        <Link
                            to="/register"
                            className="font-semibold text-gray-900 dark:text-white underline hover:text-gray-600 dark:hover:text-gray-300"
                        >
                            Regístrate
                        </Link>
                    </p>
                </div>
            </main>
        </div>
    );
}