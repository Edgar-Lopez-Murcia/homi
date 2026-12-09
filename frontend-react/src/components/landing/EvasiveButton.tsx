import { useState, useRef, useEffect } from 'react';

interface EvasiveButtonProps {
    isFormValid: boolean;
    onClick: () => void;
    text?: string;
}

export default function EvasiveButton({ isFormValid, onClick, text = "Registrarme" }: EvasiveButtonProps) {
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [isEscaped, setIsEscaped] = useState(false);
    
    const buttonRef = useRef<HTMLButtonElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    
    const currentPos = useRef({ x: 0, y: 0 });
    const mousePos = useRef({ x: -1000, y: -1000 });
    const animationFrame = useRef<number | null>(null);

    // Volver a casa si el formulario es válido
    useEffect(() => {
        if (isFormValid) {
            setIsEscaped(false);
            currentPos.current = { x: 0, y: 0 };
            setPosition({ x: 0, y: 0 });
        }
    }, [isFormValid]);

    useEffect(() => {
        const handleMouseMove = (e: globalThis.MouseEvent) => {
            mousePos.current = { x: e.clientX, y: e.clientY };
        };

        const animate = () => {
            if (isFormValid || !containerRef.current) {
                animationFrame.current = requestAnimationFrame(animate);
                return;
            }

            // ¡AQUÍ ESTÁ EL TRUCO! 
            // Usamos el contenedor (la base) como punto de referencia FIJO, 
            // no el botón en movimiento. Así evitamos el bucle de retroalimentación.
            const containerRect = containerRef.current.getBoundingClientRect();
            const baseX = containerRect.left + containerRect.width / 2;
            const baseY = containerRect.top + containerRect.height / 2;

            // Distancia entre el ratón y la BASE (no el botón)
            const dx = mousePos.current.x - baseX;
            const dy = mousePos.current.y - baseY;
            const distance = Math.sqrt(dx * dx + dy * dy);

            // Configuración
            const escapeRadius = 160; // Radio de acción
            const maxDistance = 180;  // Qué tanto se puede estirar el lazo
            const force = 0.08;       // Qué tan suave se mueve (más bajo = más suave)

            let targetX = 0;
            let targetY = 0;

            if (distance < escapeRadius) {
                setIsEscaped(true);
                
                // Calculamos el vector de escape basándonos en la BASE
                const safeDistance = Math.max(distance, 1); 
                
                // El objetivo es siempre opuesto al ratón, a una distancia fija
                targetX = -(dx / safeDistance) * maxDistance;
                targetY = -(dy / safeDistance) * maxDistance;
            } else {
                if (distance > escapeRadius + 50) {
                    setIsEscaped(false);
                }
                // Si el ratón se aleja, el objetivo es volver a 0,0
                targetX = 0;
                targetY = 0;
            }

            // Interpolación suave
            currentPos.current.x += (targetX - currentPos.current.x) * force;
            currentPos.current.y += (targetY - currentPos.current.y) * force;

            // Solo actualizamos el estado si hay un cambio significativo para evitar re-renders innecesarios
            if (Math.abs(currentPos.current.x - position.x) > 0.1 || Math.abs(currentPos.current.y - position.y) > 0.1) {
                setPosition({ 
                    x: currentPos.current.x, 
                    y: currentPos.current.y 
                });
            }

            animationFrame.current = requestAnimationFrame(animate);
        };

        window.addEventListener('mousemove', handleMouseMove);
        animationFrame.current = requestAnimationFrame(animate);

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            if (animationFrame.current) cancelAnimationFrame(animationFrame.current);
        };
    }, [isFormValid, position.x, position.y]); // Añadimos position para que el chequeo del if funcione

    return (
        <div 
            ref={containerRef}
            className="relative w-full h-40 flex justify-center items-center"
        >
            {/* LAZO (z-0) */}
            <svg 
                className="absolute inset-0 w-full h-full pointer-events-none z-0 overflow-visible"
                style={{ display: isEscaped && !isFormValid ? 'block' : 'none' }}
            >
                <line 
                    x1="50%" 
                    y1="50%" 
                    x2={`calc(50% + ${position.x}px)`} 
                    y2={`calc(50% + ${position.y}px)`} 
                    stroke="#0ea5e9" 
                    strokeWidth="6" 
                    strokeLinecap="round"
                />
            </svg>

            {/* BASE (z-10) */}
            <div className="absolute inset-0 flex justify-center items-center pointer-events-none z-10">
                <div className="w-[200px] h-[52px] rounded-2xl bg-slate-100 shadow-inner flex items-center justify-center border-2 border-slate-300 border-dashed relative overflow-hidden">
                    <span className="text-slate-400 font-medium text-sm">Bloqueado</span>
                </div>
            </div>

            {/* BOTÓN REAL (z-20) */}
            <button
                ref={buttonRef}
                type="button"
                onClick={isFormValid ? onClick : undefined}
                style={{
                    transform: `translate(${position.x}px, ${position.y}px)`,
                    transition: 'none' // El movimiento lo maneja el requestAnimationFrame
                }}
                className={`
                    relative z-20 w-[200px] h-[52px] rounded-2xl font-bold text-lg flex justify-center items-center
                    ${isFormValid 
                        ? 'bg-gradient-to-b from-sky-400 to-sky-600 text-white shadow-[0_10px_20px_-10px_rgba(14,165,233,0.8)] border-b-4 border-sky-700 active:border-b-0 active:translate-y-1 cursor-pointer hover:brightness-110' 
                        : 'bg-sky-200 text-sky-700 shadow-lg border-b-4 border-sky-300'}
                `}
            >
                {text}
            </button>
        </div>
    );
}