import React, { useRef, useEffect, useState } from 'react';
import type { FormEvent } from 'react';

// ===== TIPOS =====
interface ParticleType {
    x: number;
    y: number;
    vx: number;
    vy: number;
    radius: number;
    update: () => void;
    draw: (ctx: CanvasRenderingContext2D) => void;
}

export default function LoginPage(): React.JSX.Element {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const draggedParticleRef = useRef<ParticleType | null>(null);
    const particlesRef = useRef<ParticleType[]>([]);
    const animationRef = useRef<number>(0);

    const [email, setEmail] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const [remember, setRemember] = useState<boolean>(false);

    // ===== LÓGICA DEL CANVAS (red de partículas) =====
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let width: number = 0;
        let height: number = 0;
        const PARTICLE_COUNT = 90;
        const MAX_DISTANCE = 140;

        function resizeCanvas(): void {
            width = canvas!.width = window.innerWidth;
            height = canvas!.height = window.innerHeight;
        }
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        class Particle implements ParticleType {
            x: number;
            y: number;
            vx: number;
            vy: number;
            radius: number;

            constructor() {
                this.x = Math.random() * width;
                this.y = Math.random() * height;
                this.vx = (Math.random() - 0.5) * 0.6;
                this.vy = (Math.random() - 0.5) * 0.6;
                this.radius = 2.5;
            }

            update(): void {
                if (this === draggedParticleRef.current) return;

                this.x += this.vx;
                this.y += this.vy;

                if (this.x <= 0 || this.x >= width) this.vx *= -1;
                if (this.y <= 0 || this.y >= height) this.vy *= -1;

                this.vx *= 0.998;
                this.vy *= 0.998;
            }

            draw(context: CanvasRenderingContext2D): void {
                context.beginPath();
                context.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
                context.fillStyle = '#000';
                context.fill();
            }
        }

        particlesRef.current = Array.from(
            { length: PARTICLE_COUNT },
            () => new Particle()
        );

        const lastMouse = { x: 0, y: 0 };

        function getNearestParticle(
            x: number,
            y: number,
            maxDist = 25
        ): ParticleType | null {
            let nearest: ParticleType | null = null;
            let minDist = maxDist;
            particlesRef.current.forEach((p) => {
                const d = Math.hypot(p.x - x, p.y - y);
                if (d < minDist) {
                    minDist = d;
                    nearest = p;
                }
            });
            return nearest;
        }

        function startDrag(x: number, y: number): void {
            draggedParticleRef.current = getNearestParticle(x, y);
            lastMouse.x = x;
            lastMouse.y = y;
        }

        function moveDrag(x: number, y: number): void {
            particlesRef.current.forEach((p) => {
                if (p === draggedParticleRef.current) return;
                const dx = p.x - x;
                const dy = p.y - y;
                const dist = Math.hypot(dx, dy);
                if (dist > 0 && dist < 80) {
                    const force = (80 - dist) / 80;
                    p.x += (dx / dist) * force * 2;
                    p.y += (dy / dist) * force * 2;
                }
            });

            const dp = draggedParticleRef.current;
            if (dp) {
                dp.vx = (x - lastMouse.x) * 0.3;
                dp.vy = (y - lastMouse.y) * 0.3;
                dp.x = x;
                dp.y = y;
            }

            lastMouse.x = x;
            lastMouse.y = y;
        }

        function endDrag(): void {
            draggedParticleRef.current = null;
        }

        const handleMouseDown = (e: MouseEvent) => startDrag(e.clientX, e.clientY);
        const handleMouseMove = (e: MouseEvent) => moveDrag(e.clientX, e.clientY);
        const handleMouseUp = () => endDrag();

        const handleTouchStart = (e: TouchEvent) => {
            const t = e.touches[0];
            if (!t) return;
            startDrag(t.clientX, t.clientY);
        };
        const handleTouchMove = (e: TouchEvent) => {
            const t = e.touches[0];
            if (!t) return;
            moveDrag(t.clientX, t.clientY);
        };
        const handleTouchEnd = () => endDrag();

        canvas.addEventListener('mousedown', handleMouseDown);
        canvas.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);
        canvas.addEventListener('touchstart', handleTouchStart);
        canvas.addEventListener('touchmove', handleTouchMove);
        canvas.addEventListener('touchend', handleTouchEnd);

        function animate(): void {
            if (!ctx) return;
            ctx.clearRect(0, 0, width, height);

            particlesRef.current.forEach((p) => {
                p.update();
                p.draw(ctx);
            });

            for (let i = 0; i < particlesRef.current.length; i++) {
                for (let j = i + 1; j < particlesRef.current.length; j++) {
                    const pi = particlesRef.current[i];
                    const pj = particlesRef.current[j];
                    const dx = pi.x - pj.x;
                    const dy = pi.y - pj.y;
                    const dist = Math.hypot(dx, dy);

                    if (dist < MAX_DISTANCE) {
                        const opacity = 1 - dist / MAX_DISTANCE;
                        ctx.beginPath();
                        ctx.moveTo(pi.x, pi.y);
                        ctx.lineTo(pj.x, pj.y);
                        ctx.strokeStyle = `rgba(0, 0, 0, ${opacity * 0.5})`;
                        ctx.lineWidth = 1;
                        ctx.stroke();
                    }
                }
            }

            animationRef.current = requestAnimationFrame(animate);
        }

        animate();

        return () => {
            window.removeEventListener('resize', resizeCanvas);
            canvas.removeEventListener('mousedown', handleMouseDown);
            canvas.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
            canvas.removeEventListener('touchstart', handleTouchStart);
            canvas.removeEventListener('touchmove', handleTouchMove);
            canvas.removeEventListener('touchend', handleTouchEnd);
            cancelAnimationFrame(animationRef.current);
        };
    }, []);

    // ===== LÓGICA DEL FORMULARIO =====
    const handleSubmit = (e: FormEvent<HTMLFormElement>): void => {
        e.preventDefault();
        // 👉 Aquí conectas tu backend real / API de autenticación
        console.log('Intento de login:', { email, password, remember });
        alert('Login enviado (conecta esto a tu backend real)');
    };

    return (
        <div className="login-page-wrapper">
            {/* ===== CSS EMBEBIDO ===== */}
            <style>{`
                .login-page-wrapper * {
                    margin: 0;
                    padding: 0;
                    box-sizing: border-box;
                    font-family: 'Segoe UI', Arial, sans-serif;
                }

                .login-page-wrapper {
                    position: relative;
                    width: 100%;
                    height: 100vh;
                    background: #ffffff;
                    overflow: hidden;
                }

                .network-canvas {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    z-index: 1;
                    background: #ffffff;
                }

                .login-page {
                    position: relative;
                    z-index: 2;
                    display: flex;
                    width: 100%;
                    height: 100vh;
                }

                .image-panel {
                    width: 50%;
                    height: 100%;
                    overflow: hidden;
                }

                .image-panel img {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                }

                .form-panel {
                    width: 50%;
                    height: 100%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .login-card {
                    width: 100%;
                    max-width: 380px;
                    padding: 40px;
                    background: rgba(255, 255, 255, 0.85);
                    backdrop-filter: blur(8px);
                    border-radius: 16px;
                    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.08);
                }

                .login-card h1 {
                    font-size: 28px;
                    color: #111;
                    margin-bottom: 6px;
                }

                .subtitle {
                    color: #666;
                    font-size: 14px;
                    margin-bottom: 30px;
                }

                .input-group {
                    margin-bottom: 18px;
                }

                .input-group label {
                    display: block;
                    font-size: 13px;
                    color: #333;
                    margin-bottom: 6px;
                    font-weight: 600;
                }

                .input-group input {
                    width: 100%;
                    padding: 12px 14px;
                    border: 1px solid #ddd;
                    border-radius: 8px;
                    font-size: 14px;
                    outline: none;
                    transition: border-color 0.2s;
                }

                .input-group input:focus {
                    border-color: #111;
                }

                .form-options {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 24px;
                    font-size: 13px;
                }

                .remember {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    color: #444;
                }

                .forgot {
                    color: #111;
                    text-decoration: none;
                }

                .forgot:hover {
                    text-decoration: underline;
                }

                .submit-btn {
                    width: 100%;
                    padding: 13px;
                    background: #111;
                    color: #fff;
                    border: none;
                    border-radius: 8px;
                    font-size: 15px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: background 0.2s;
                }

                .submit-btn:hover {
                    background: #333;
                }

                .signup-text {
                    text-align: center;
                    margin-top: 20px;
                    font-size: 13px;
                    color: #555;
                }

                .signup-text a {
                    color: #111;
                    font-weight: 600;
                    text-decoration: none;
                }

                @media (max-width: 768px) {
                    .login-page {
                        flex-direction: column;
                    }
                    .image-panel,
                    .form-panel {
                        width: 100%;
                        height: 50%;
                    }
                }
            `}</style>

            <canvas ref={canvasRef} className="network-canvas" />

            <div className="login-page">
                <div className="image-panel">
                    <img src="https://bienesybienes.com/portal/wp-content/uploads/2017/03/TERRAMAR-2014.jpg" alt="Edificio de apartamentos" />
                </div>

                <div className="form-panel">
                    <div className="login-card">
                        <h1>Bienvenido</h1>
                        <p className="subtitle">
                            Inicia sesión para encontrar tu próximo hogar
                        </p>

                        <form onSubmit={handleSubmit}>
                            <div className="input-group">
                                <label htmlFor="email">Correo electrónico</label>
                                <input
                                    type="email"
                                    id="email"
                                    placeholder="correo@ejemplo.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="input-group">
                                <label htmlFor="password">Contraseña</label>
                                <input
                                    type="password"
                                    id="password"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="form-options">
                                <label className="remember">
                                    <input
                                        type="checkbox"
                                        checked={remember}
                                        onChange={(e) => setRemember(e.target.checked)}
                                    />
                                    Recordarme
                                </label>
                                <a href="#" className="forgot">
                                    ¿Olvidaste tu contraseña?
                                </a>
                            </div>

                            <button type="submit" className="submit-btn">
                                Iniciar sesión
                            </button>
                        </form>

                        <p className="signup-text">
                            ¿No tienes cuenta? <a href="#">Regístrate</a>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}