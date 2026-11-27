import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext'; // <-- Importamos

export default function VerificationForm() {
    const [documento, setDocumento] = useState('');
    const [telefono, setTelefono] = useState('');
    const navigate = useNavigate();
    const { verifyUser } = useAuth(); // <-- Obtenemos la función

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        // Simulamos que el backend aprueba la verificación inmediatamente
        verifyUser(); 
        
        alert("¡Identidad verificada con éxito! Ya puedes publicar propiedades.");
        navigate('/dashboard');
    };

    // ... (el resto del formulario se queda igual)
    return (
        <div className="container mx-auto p-8 max-w-2xl">
            <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100">
                <h1 className="text-2xl font-bold text-sky-900 mb-2">Verificación de Identidad</h1>
                <p className="text-gray-500 mb-6">Completa estos datos para poder publicar tus propiedades.</p>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Número de Documento (Cédula/NIT)</label>
                        <input
                            type="text"
                            required
                            value={documento}
                            onChange={(e) => setDocumento(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-sky-500 focus:border-sky-500"
                            placeholder="Ej: 10203040"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono de contacto</label>
                        <input
                            type="tel"
                            required
                            value={telefono}
                            onChange={(e) => setTelefono(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-sky-500 focus:border-sky-500"
                            placeholder="Ej: +57 300 123 4567"
                        />
                    </div>
                    {/* Aquí podrías agregar un input para subir la foto de la cédula */}
                    
                    <div className="pt-4 flex gap-4">
                        <button
                            type="button"
                            onClick={() => navigate('/dashboard')}
                            className="w-1/3 bg-gray-100 text-gray-700 font-bold py-2 px-4 rounded-lg hover:bg-gray-200 transition-colors"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            className="w-2/3 bg-sky-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-sky-700 transition-colors"
                        >
                            Enviar para Revisión
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}