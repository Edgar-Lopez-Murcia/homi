import type { ReactNode } from "react";

interface CampoProps {
    etiqueta: string;
    nombre: string;
    error?: string;
    children: ReactNode;
}

export default function Campo({ etiqueta, nombre, error, children }: CampoProps) {
    return (
        <div className="flex flex-col gap-1">
            <label
                htmlFor={nombre}
                className="text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest"
            >
                {etiqueta}
            </label>
            {children}
            {error && (
                <span className="text-xs text-red-500 font-medium mt-1" role="alert">
                    {error}
                </span>
            )}
        </div>
    );
}

export function claseInput(error?: string) {
    const base = "w-full bg-transparent px-0 py-2 text-gray-900 dark:text-white outline-none transition-all duration-300 border-0 border-b-2 placeholder:text-gray-400 dark:placeholder:text-gray-600";
    const normal = "border-gray-200 dark:border-slate-600 focus:border-sky-600 dark:focus:border-sky-400";
    const errorClase = "border-red-500 focus:border-red-500";
    return `${base} ${error ? errorClase : normal}`;
}