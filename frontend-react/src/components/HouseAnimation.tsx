import { useState, useEffect } from 'react';

export default function HouseAnimation() {
    const [tilt, setTilt] = useState({ x: 0, y: 0 });

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            const x = (e.clientX / window.innerWidth - 0.5) * 2;
            const y = (e.clientY / window.innerHeight - 0.5) * 2;
            setTilt({ x: y * 15, y: x * 15 });
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    return (
        <div className="relative w-full h-full flex items-center justify-center overflow-hidden perspective-[1200px]">
            {/* Fondo inmersivo */}
            <div className="absolute w-[800px] h-[800px] bg-homi-accent/10 rounded-full blur-[100px]"></div>
            
            {/* Rejilla técnica de fondo (Muy arquitectónico) */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff0a_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0a_1px,transparent_1px)] bg-[size:40px_40px]"></div>

            <div 
                className="relative w-[300px] h-[300px] preserve-3d transition-transform duration-500 ease-out z-10"
                style={{ transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}
            >
                {/* Base de la Casa */}
                <div className="absolute bottom-10 left-1/2 -translate-x-1/2 w-48 h-48 preserve-3d">
                    {/* Cara Frontal */}
                    <div className="absolute inset-0 bg-homi-surface border border-slate-700 shadow-2xl" style={{ transform: 'translateZ(48px)' }}>
                        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-12 h-20 bg-homi-bg rounded-t-lg border border-slate-600 border-b-0">
                            <div className="absolute top-1/2 right-2 w-1.5 h-1.5 bg-homi-accent rounded-full shadow-[0_0_8px_#38BDF8]"></div>
                        </div>
                        <div className="absolute top-8 left-6 w-8 h-8 bg-homi-bg border border-slate-600 rounded-sm"></div>
                        <div className="absolute top-8 right-6 w-8 h-8 bg-homi-bg border border-slate-600 rounded-sm"></div>
                    </div>
                    {/* Cara Derecha */}
                    <div className="absolute inset-0 bg-[#162032] border border-slate-800" style={{ transform: 'rotateY(90deg) translateZ(48px)' }}>
                         <div className="absolute top-8 left-6 w-8 h-8 bg-homi-bg border border-slate-700 rounded-sm"></div>
                    </div>
                    {/* Cara Superior (Techo) */}
                    <div className="absolute inset-0 bg-[#0B1120] border border-slate-800" style={{ transform: 'rotateX(90deg) translateZ(48px)' }}></div>
                </div>

                {/* Techo Triangular */}
                <div className="absolute bottom-[232px] left-1/2 -translate-x-1/2 w-[220px] h-[100px] preserve-3d">
                    <div className="absolute inset-0 bg-homi-accent/80 border-b-4 border-homi-accent" style={{ clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)', transform: 'translateZ(50px)' }}></div>
                    <div className="absolute inset-0 bg-homi-accent/40" style={{ clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)', transform: 'rotateY(180deg) translateZ(50px)' }}></div>
                    <div className="absolute inset-0 bg-homi-accent/20" style={{ clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)', transform: 'rotateY(-90deg) translateZ(110px) translateX(-50px)' }}></div>
                    <div className="absolute inset-0 bg-homi-accent/60" style={{ clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)', transform: 'rotateY(90deg) translateZ(110px) translateX(50px)' }}></div>
                </div>

                {/* Chimenea */}
                <div className="absolute bottom-[250px] right-10 w-8 h-16 bg-homi-surface preserve-3d border border-slate-700">
                    <div className="absolute inset-0 bg-slate-700" style={{ transform: 'translateZ(16px)' }}></div>
                </div>

                {/* Humo */}
                <div className="absolute bottom-[320px] right-[52px] w-4 h-4 bg-white/40 rounded-full animate-[smoke_3s_ease-out_infinite]"></div>
                <div className="absolute bottom-[320px] right-[52px] w-4 h-4 bg-white/30 rounded-full animate-[smoke_3s_ease-out_infinite_1s]"></div>
                <div className="absolute bottom-[320px] right-[52px] w-4 h-4 bg-white/20 rounded-full animate-[smoke_3s_ease-out_infinite_2s]"></div>

                {/* Sombra */}
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-64 h-12 bg-black/60 blur-xl rounded-full"></div>
            </div>
            
            {/* Texto flotante (Estilo Editorial) */}
            <div className="absolute bottom-12 left-12 z-20">
                <h2 className="font-display text-5xl font-bold text-white leading-tight tracking-tight">
                    Tu próximo<br/>espacio.
                </h2>
                <p className="font-sans text-slate-400 mt-4 max-w-sm text-sm">
                    No solo buscamos casas. Diseñamos la puerta de entrada a tu próxima etapa.
                </p>
            </div>
        </div>
    );
}