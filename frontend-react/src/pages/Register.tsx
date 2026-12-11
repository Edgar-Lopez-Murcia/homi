import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import Campo, { claseInput } from "../components/ui/Campo";
import CampoPassword from "../components/ui/CampoPassword";
import { BotonOnda } from "../components/ui/BotonOnda";
import { ChecklistPassword } from "../components/features/ChecklistPassword";
import { PanelMarca } from "../components/features/PanelMarca";
import useColombia from "../hooks/useColombia";
import { useAuth } from "../context/AuthContext";
import {
    FORMULARIO_INICIAL,
    validarRegistro,
    type CampoRegistro,
    type ErroresRegistro,
    type FormularioRegistro,
} from "./register/validacion";

type EstadoEnvio = "inactivo" | "enviando" | "error";

const MENSAJE_ERROR_GENERICO = "No se pudo crear la cuenta";
const MENSAJE_ERROR_RED = "No se pudo conectar al servidor";

export default function Register() {
    const navegar = useNavigate();
    const { register } = useAuth();

    const [form, setForm] = useState<FormularioRegistro>(FORMULARIO_INICIAL);
    const [errores, setErrores] = useState<ErroresRegistro>({});
    const [estado, setEstado] = useState<EstadoEnvio>("inactivo");
    const [mensajeError, setMensajeError] = useState("");
    const [passwordEnfocada, setPasswordEnfocada] = useState(false);

    const { departamentos, municipios } = useColombia(form.departamento);
    const enviando = estado === "enviando";

    function manejarCambio(e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
        const campo = e.target.name as CampoRegistro;
        const { value } = e.target;

        setForm((previo) => ({
            ...previo,
            [campo]: value,
            // Al cambiar de departamento el municipio anterior deja de ser válido.
            ...(campo === "departamento" && { municipio: "" }),
        }));
        setErrores((previo) => ({ ...previo, [campo]: undefined }));
        setEstado((previo) => (previo === "error" ? "inactivo" : previo));
    }

    async function manejarEnvio(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (enviando) return;

        const nuevosErrores = validarRegistro(form);
        setErrores(nuevosErrores);
        if (Object.keys(nuevosErrores).length > 0) return;

        setEstado("enviando");
        setMensajeError("");

        try {
            const exito = await register({
                nombre: form.nombre.trim(),
                email: form.email.trim().toLowerCase(),
                password: form.password,
                departamento: form.departamento,
                municipio: form.municipio,
            });

            if (!exito) {
                setMensajeError(MENSAJE_ERROR_GENERICO);
                setEstado("error");
                return;
            }

            navegar("/login", { state: { aviso: "Cuenta creada. Ya puedes iniciar sesión." } });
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
                            Crea tu cuenta<span className="text-black dark:text-white">.</span>
                        </h1>
                        <p className="text-gray-500 dark:text-gray-400 text-sm">
                            Regístrate para empezar a buscar o publicar.
                        </p>
                    </section>

                    <form onSubmit={manejarEnvio} noValidate className="flex flex-col gap-5">
                        <Campo etiqueta="Nombre completo" nombre="nombre" error={errores.nombre}>
                            <input
                                id="nombre"
                                name="nombre"
                                type="text"
                                autoComplete="name"
                                value={form.nombre}
                                onChange={manejarCambio}
                                placeholder="Ana Gómez"
                                aria-invalid={Boolean(errores.nombre)}
                                className={claseInput(errores.nombre)}
                            />
                        </Campo>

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

                        <div className="flex flex-col gap-5 pt-2 border-t border-gray-200 dark:border-slate-700">
                            <CampoPassword
                                etiqueta="Contraseña"
                                nombre="password"
                                value={form.password}
                                onChange={manejarCambio}
                                onFocus={() => setPasswordEnfocada(true)}
                                onBlur={() => setPasswordEnfocada(false)}
                                placeholder="Mínimo 8 caracteres"
                                error={errores.password}
                            >
                                {passwordEnfocada && (
                                    <div className="pt-2">
                                        <ChecklistPassword password={form.password} />
                                    </div>
                                )}
                            </CampoPassword>

                            <CampoPassword
                                etiqueta="Confirmar contraseña"
                                nombre="confirmar"
                                value={form.confirmar}
                                onChange={manejarCambio}
                                placeholder="Repite tu contraseña"
                                error={errores.confirmar}
                            />
                        </div>

                        <div className="flex flex-col gap-5 pt-2 border-t border-gray-200 dark:border-slate-700">
                            <Campo etiqueta="Departamento" nombre="departamento" error={errores.departamento}>
                                <select
                                    id="departamento"
                                    name="departamento"
                                    value={form.departamento}
                                    onChange={manejarCambio}
                                    aria-invalid={Boolean(errores.departamento)}
                                    className={`${claseInput(errores.departamento)} cursor-pointer`}
                                >
                                    <option value="">Selecciona un departamento...</option>
                                    {departamentos.map(({ id, name }) => (
                                        <option key={id} value={name}>
                                            {name}
                                        </option>
                                    ))}
                                </select>
                            </Campo>

                            <Campo etiqueta="Municipio" nombre="municipio" error={errores.municipio}>
                                <select
                                    id="municipio"
                                    name="municipio"
                                    value={form.municipio}
                                    onChange={manejarCambio}
                                    disabled={!form.departamento}
                                    aria-invalid={Boolean(errores.municipio)}
                                    className={`${claseInput(errores.municipio)} cursor-pointer disabled:opacity-50`}
                                >
                                    <option value="">Selecciona un municipio...</option>
                                    {municipios.map(({ id, name }) => (
                                        <option key={id} value={name}>
                                            {name}
                                        </option>
                                    ))}
                                </select>
                            </Campo>
                        </div>

                        <div className="pt-2">
                            <BotonOnda
                                type="submit"
                                disabled={enviando}
                                className="mt-2 bg-gray-900 dark:bg-sky-600 text-white px-7 py-3 rounded-xl text-sm font-semibold active:bg-gray-700 dark:active:bg-sky-800 transition-colors disabled:opacity-50 w-full"
                            >
                                {enviando ? "Creando cuenta..." : "Crear cuenta →"}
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
                        ¿Ya tienes una cuenta?{" "}
                        <Link
                            to="/login"
                            className="font-semibold text-gray-900 dark:text-white underline hover:text-gray-600 dark:hover:text-gray-300"
                        >
                            Inicia sesión
                        </Link>
                    </p>
                </div>
            </main>
        </div>
    );
}