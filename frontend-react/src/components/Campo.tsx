import type { ReactNode } from "react";

interface CampoProps {
    etiqueta: string;
    nombre: string;
    error?: string;
    children: ReactNode;
}

export default function Campo({ etiqueta, nombre, error, children }: CampoProps) {
    return (
        // Usamos gap-2 para separar la etiqueta del input
        <div className="flex flex-col gap-2">
            <label htmlFor={nombre} className="text-[11px] font-bold text-gray-500 uppercase tracking-widest">
                {etiqueta}
            </label>
            {children}
            {error && <span className="text-xs text-red-500 font-medium mt-1">{error}</span>}
        </div>
    );
}

// Ajustamos el padding vertical (py-3) y el tamaño de la letra
export function claseInput(error?: string) {
    const base = "w-full bg-transparent px-0 py-3 text-gray-900 outline-none transition-all duration-300 border-0 border-b";
    
    // Línea gris normal, línea azul al enfocar, línea roja si hay error
    const normal = "border-gray-300 focus:border-gray-900";
    const errorClase = "border-red-500 focus:border-red-500";
    
    return `${base} ${error ? errorClase : normal}`;
}