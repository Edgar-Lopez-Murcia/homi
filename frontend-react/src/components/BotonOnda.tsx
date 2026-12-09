import { useState, type MouseEvent, type ButtonHTMLAttributes } from "react";


interface BotonOndaProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    children: React.ReactNode;
}

export function BotonOnda({ children, className, onClick, ...props }: BotonOndaProps) {
    const [ondas, setOndas] = useState<{ x: number; y: number; id: number }[]>([]);

    const manejarClic = (e: MouseEvent<HTMLButtonElement>) => {
        const boton = e.currentTarget;
        const rect = boton.getBoundingClientRect();
        
        // Calculamos la posición del clic
        const nuevaOnda = {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
            id: Date.now(),
        };

        setOndas((prev) => [...prev, nuevaOnda]);

        // Borramos la onda después de que termine la animación (600ms)
        setTimeout(() => {
            setOndas((prev) => prev.filter((o) => o.id !== nuevaOnda.id));
        }, 600);

        // Ejecutamos la acción original del botón (ej: enviar el formulario)
        if (onClick) onClick(e);
    };

    return (
        <button
            onClick={manejarClic}
            // Aquí está la magia: 
            // 1. overflow-hidden (oculta la onda al salir)
            // 2. active:scale-95 (hace que el botón se hunda al presionar)
            className={`relative overflow-hidden active:scale-95 transition-transform duration-150 ${className}`}
            {...props}
        >
            {/* El contenido del botón siempre va arriba de la onda (z-10) */}
            <span className="relative z-10">{children}</span>

            {/* Aquí se dibujan las ondas */}
            {ondas.map((onda) => (
                <span
                    key={onda.id}
                    className="absolute rounded-full bg-white/40 animate-ripple pointer-events-none"
                    style={{
                        left: onda.x,
                        top: onda.y,
                        width: "100px",
                        height: "100px",
                        transform: "translate(-50%, -50%)", // Centra la onda en el clic
                    }}
                />
            ))}
        </button>
    );
}