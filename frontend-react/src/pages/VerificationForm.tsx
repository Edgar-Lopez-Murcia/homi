import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import Campo, { claseInput } from "../components/ui/Campo";
import { BotonOnda } from "../components/ui/BotonOnda";
import { useAuth } from "../context/AuthContext";
import {
    FORMULARIO_INICIAL,
    validarVerificacion,
    type CampoVerificacion,
    type ErroresVerificacion,
    type FormularioVerificacion,
} from "./verificacion/validacion";

type EstadoEnvio = "inactivo" | "enviando" | "exito" | "error";

export default function VerificationForm() {
    const navegar = useNavigate();
    const { verifyUser } = useAuth();

    const [form, setForm] = useState<FormularioVerificacion>(FORMULARIO_INICIAL);
    const [errores, setErrores] = useState<ErroresVerificacion>({});
    const [estado, setEstado] = useState<EstadoEnvio>("inactivo");
    const [mensajeError, setMensajeError] = useState("");

    const enviando = estado === "enviando";

    function manejarCambio(e: ChangeEvent<HTMLInputElement>) {
        const campo = e.target.name as CampoVerificacion;
        const { value } = e.target;

        setForm((previo) => ({ ...previo, [campo]: value }));
        setErrores((previo) => ({ ...previo, [campo]: undefined }));
        setEstado((previo) => (previo === "error" ? "inactivo" : previo));
    }

    async function manejarEnvio(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (enviando) return;

        const nuevosErrores = validarVerificacion(form);
        setErrores(nuevosErrores);
        if (Object.keys(nuevosErrores).length > 0) return;

        setEstado("enviando");
        setMensajeError("");

        try {
            // Simulamos una llamada al backend con un pequeño retraso
            await new Promise((resolve) => setTimeout(resolve, 1500));
            
            verifyUser();
            setEstado("exito");
            
            // Redirigimos después de un breve momento para que el usuario vea el mensaje de éxito
            setTimeout(() => navegar("/dashboard"), 1500);
        } catch (error: unknown) {
            setMensajeError("No se pudo enviar la verificación. Intenta de nuevo.");
            setEstado("error");
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-900 flex items-center justify-center p-4">
            <div className="w-full max-w-lg bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-xl border border-gray-100 dark:border-slate-700">
                
                <button
                    type="button"
                    onClick={() => navegar(-1)}
                    className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white transition-colors w-fit mb-6"
                >
                    <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                    Volver
                </button>

                <section className="mb-8">
                    <h1 className="text-2xl font-extrabold tracking-tight mb-2 text-gray-900 dark:text-white">
                        Verificación de Identidad<span className="text-sky-600">.</span>
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400 text-sm">
                        Para poder publicar propiedades, necesitamos verificar tu identidad. Tus datos están seguros.
                    </p>
                </section>

                {estado === "exito" ? (
                    <div className="bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 p-6 rounded-xl text-center flex flex-col items-center gap-3">
                        <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <p className="font-bold text-lg">¡Identidad verificada con éxito!</p>
                        <p className="text-sm">Redirigiendo a tu panel...</p>
                    </div>
                ) : (
                    <form onSubmit={manejarEnvio} noValidate className="flex flex-col gap-6">
                        <Campo etiqueta="Número de Documento (Cédula/NIT)" nombre="documento" error={errores.documento}>
                            <input
                                id="documento"
                                name="documento"
                                type="text"
                                autoComplete="off"
                                value={form.documento}
                                onChange={manejarCambio}
                                placeholder="Ej: 10203040"
                                aria-invalid={Boolean(errores.documento)}
                                className={claseInput(errores.documento)}
                            />
                        </Campo>

                        <Campo etiqueta="Teléfono de contacto" nombre="telefono" error={errores.telefono}>
                            <input
                                id="telefono"
                                name="telefono"
                                type="tel"
                                autoComplete="tel"
                                value={form.telefono}
                                onChange={manejarCambio}
                                placeholder="Ej: +57 300 123 4567"
                                aria-invalid={Boolean(errores.telefono)}
                                className={claseInput(errores.telefono)}
                            />
                        </Campo>

                        {/* Espacio reservado para subir archivos en el futuro */}
                        <div className="border-2 border-dashed border-gray-300 dark:border-slate-600 rounded-xl p-6 text-center text-gray-500 dark:text-gray-400 text-sm">
                            Próximamente: Sube una foto de tu documento aquí.
                        </div>

                        <div className="pt-2 flex gap-4">
                            <button
                                type="button"
                                onClick={() => navegar("/dashboard")}
                                className="w-1/3 bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300 font-bold py-3 rounded-xl hover:bg-gray-200 dark:hover:bg-slate-600 transition-colors"
                            >
                                Cancelar
                            </button>
                            <div className="w-2/3">
                                <BotonOnda
                                    type="submit"
                                    disabled={enviando}
                                    className="w-full bg-gray-900 dark:bg-sky-600 text-white px-7 py-3 rounded-xl text-sm font-semibold active:bg-gray-700 dark:active:bg-sky-800 transition-colors disabled:opacity-50"
                                >
                                    {enviando ? "Enviando..." : "Enviar para Revisión →"}
                                </BotonOnda>
                            </div>
                        </div>

                        {estado === "error" && (
                            <p role="alert" className="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-xl p-4 text-sm font-semibold text-center">
                                {mensajeError}
                            </p>
                        )}
                    </form>
                )}
            </div>
        </div>
    );
}