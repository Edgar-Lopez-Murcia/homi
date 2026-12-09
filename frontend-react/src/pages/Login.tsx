import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GradFlow } from 'gradflow';
import { unstable_PasswordToggleField as PasswordToggleField } from "radix-ui";
import { EyeClosedIcon, EyeOpenIcon } from "@radix-ui/react-icons";
import Campo, { claseInput } from "../components/ui/Campo";
import { BotonOnda } from "../components/ui/BotonOnda";
import { useAuth } from "../context/AuthContext";
import { useTheme } from '../context/ThemeContext';

export default function Login() {
    const navegar = useNavigate();
    const { login } = useAuth(); 
    const { theme } = useTheme();

    const [form, setForm] = useState({
        email: "",
        password: "",
    });
    
    const [errores, setErrores] = useState<Record<string, string>>({});
    const [estado, setEstado] = useState("inactivo");
    const [mensajeError, setMensajeError] = useState("");

    function manejarCambio(e: ChangeEvent<HTMLInputElement>) {
        const { name, value } = e.target;
        setForm({ ...form, [name]: value });
        setErrores({ ...errores, [name]: "" });
        if (estado !== "inactivo") setEstado("inactivo");
    }

    function validar() {
        const nuevos: Record<string, string> = {};
        if (!/^\S+@\S+\.\S+$/.test(form.email)) nuevos.email = "Escribe un correo válido";
        if (form.password.length < 8) nuevos.password = "Mínimo 8 caracteres";
        return nuevos;
    }

    async function manejarEnvio(e: FormEvent) {
        e.preventDefault();
        const nuevos = validar();
        setErrores(nuevos);
        if (Object.keys(nuevos).length > 0) return;

        setEstado("enviando");
        try {
            const exito = await login(form.email, form.password);
            
            if (exito) {
                navegar("/");
            } else {
                throw new Error("Credenciales incorrectas");
            }
        } catch (err: any) {
            setMensajeError(err.message || "No se pudo conectar al servidor");
            setEstado("error");
        }
    }

    return (
        <div className="h-screen w-full flex bg-white dark:bg-slate-900 overflow-hidden">
            
            {/* --- PANEL IZQUIERDO (60%) --- */}
            <div className="hidden lg:flex lg:w-[60%] h-full flex-col justify-between p-12 lg:p-16 bg-white dark:bg-slate-900 relative overflow-hidden">
                
                <div className="absolute inset-0 z-0 opacity-60 dark:opacity-40 pointer-events-none">
                    <GradFlow
                        config={{
                            type: 'caustics',
                            // Si es light, usa tus colores. Si es dark, usa colores más oscuros.
                            color1: theme === 'light' ? '#007fff' : '#1e293b', // Azul oscuro (slate-800)
                            color2: theme === 'light' ? '#ffffff' : '#0f172a', // Negro azulado (slate-900)
                            color3: theme === 'light' ? '#befff5' : '#0284c7', // Azul más intenso
                            speed: 0.6,
                            scale: 1,
                            noise: 0,
                        }}
                        interactive
                    />
                </div>

                <div className="relative z-10 flex items-center gap-2 text-gray-900 dark:text-white font-bold text-2xl tracking-tight">
                    <svg className="w-8 h-8 text-black dark:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                    </svg>
                    Homi<span className="text-black dark:text-white">.</span>
                </div>

                <div className="relative z-10">
                    <h2 className="text-4xl font-bold text-gray-900 dark:text-white leading-tight mb-4">
                        Bienvenido de nuevo <br /> a tu hogar.
                    </h2>
                    <p className="text-gray-500 dark:text-gray-400 text-lg">
                        Ingresa a tu cuenta para gestionar tus propiedades o encontrar tu próximo espacio ideal.
                    </p>
                </div>

                <div className="relative z-10 flex gap-4 text-sm text-gray-400 dark:text-gray-500 pb-4">
                    <a href="#" className="hover:text-black dark:hover:text-white transition-colors">Privacidad</a>
                    <a href="#" className="hover:text-black dark:hover:text-white transition-colors">Términos</a>
                    <a href="#" className="hover:text-black dark:hover:text-white transition-colors">Contacto</a>
                </div>
            </div>

            {/* --- PANEL DERECHO (40%) --- */}
            <div className="w-full lg:w-[40%] h-full overflow-y-auto bg-white dark:bg-slate-900 flex items-start justify-center p-6 sm:p-12  border-gray-200 dark:border-slate-700 shadow-[-10px_0_15px_-3px_rgba(0,0,0,0.02)] relative z-20">
                
                <div className="w-full max-w-sm flex flex-col gap-5 mt-0 mb-8">
                    
                    <button 
                        onClick={() => navegar(-1)} 
                        className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white transition-colors w-fit mb-2"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path>
                        </svg>
                        Volver
                    </button>

                    <section>
                        <h1 className="text-2xl font-extrabold tracking-tight mb-1 text-gray-900 dark:text-white">
                            Inicia sesión<span className="text-black dark:text-white">.</span>
                        </h1>
                        <p className="text-gray-500 dark:text-gray-400 text-sm">Ingresa tus datos para acceder.</p>
                    </section>

                    <form onSubmit={manejarEnvio} className="flex flex-col gap-5">
                        
                        <Campo etiqueta="Correo electrónico" nombre="email" error={errores.email}>
                            <input
                                id="email" name="email" type="email" value={form.email} onChange={manejarCambio}
                                placeholder="ana@ejemplo.com" className={claseInput(errores.email)}
                            />
                        </Campo>

                        <Campo etiqueta="Contraseña" nombre="password" error={errores.password}>
                            <div className="relative">
                                <PasswordToggleField.Root>
                                    <PasswordToggleField.Input 
                                        id="password"
                                        name="password"
                                        value={form.password}
                                        onChange={manejarCambio}
                                        placeholder="Tu contraseña"
                                        className={claseInput(errores.password) + " pr-8"} 
                                    />
                                    <PasswordToggleField.Toggle className="absolute right-0 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 focus:outline-none z-10 pb-2">
                                        <PasswordToggleField.Icon
                                            visible={<EyeOpenIcon />}
                                            hidden={<EyeClosedIcon />}
                                        />
                                    </PasswordToggleField.Toggle>
                                </PasswordToggleField.Root>
                            </div>
                        </Campo>

                        <div className="flex justify-end">
                            <a href="#" className="text-sm text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white transition-colors underline">
                                ¿Olvidaste tu contraseña?
                            </a>
                        </div>

                        <div className="pt-2">
                            <BotonOnda
                                type="submit"
                                disabled={estado === "enviando"}
                                className="mt-2 bg-gray-900 dark:bg-sky-600 text-white px-7 py-3 rounded-xl text-sm font-semibold active:bg-gray-700 dark:active:bg-sky-800 transition-colors disabled:opacity-50 w-full"
                            >
                                {estado === "enviando" ? "Ingresando..." : "Ingresar →"}
                            </BotonOnda>
                        </div>

                        {estado === "error" && (
                            <p className="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-xl p-4 text-sm font-semibold text-center">
                                {mensajeError}
                            </p>
                        )}
                    </form>

                    <p className="text-sm text-gray-500 dark:text-gray-400 text-center mt-1">
                        ¿No tienes una cuenta?{' '}
                        <Link to="/register" className="font-semibold text-gray-900 dark:text-white underline hover:text-gray-600 dark:hover:text-gray-300">
                            Regístrate
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}