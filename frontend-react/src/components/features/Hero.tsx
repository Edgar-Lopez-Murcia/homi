import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';
import casaDia from '../../assets/hero/casa-dia.webp';
import casaNoche from '../../assets/hero/casa-noche.webp';
import salaDia from '../../assets/hero/sala-dia.webp';
import salaNoche from '../../assets/hero/sala-noche.webp';
import fincaDia from '../../assets/hero/finca-dia.webp';
import fincaNoche from '../../assets/hero/finca-noche.webp';
import './Hero.css';

const escenas = [
    { light: casaDia, dark: casaNoche },
    { light: salaDia, dark: salaNoche },
    { light: fincaDia, dark: fincaNoche },
];

export default function Hero() {
    const { theme } = useTheme();
    const reducirMovimiento = useReducedMotion();
    const [actual, setActual] = useState(0);

    useEffect(() => {
        if (reducirMovimiento) return;

        const intervalo = window.setInterval(() => {
            if (!document.hidden) {
                setActual((i) => (i + 1) % escenas.length);
            }
        }, 7000);

        return () => window.clearInterval(intervalo);
    }, [reducirMovimiento]);

    return (
        <section className="homi-hero">
            <div className="hero-fondo" aria-hidden="true">
                {escenas.map((escena, i) => (
                    <img
                        key={escena.light}
                        src={escena[theme]}
                        alt=""
                        fetchPriority={i === 0 ? 'high' : 'low'}
                        className={i === actual ? 'activa' : ''}
                    />
                ))}
            </div>

            <div className="hero-texto">
                <h1>Encuentra tu próximo hogar</h1>
                <p>Casas y apartamentos en arriendo en Colombia.</p>
            </div>
        </section>
    );
}