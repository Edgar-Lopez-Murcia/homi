import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProperties } from '../context/PropertyContext';

export default function AddProperty() {
    const [title, setTitle] = useState('');
    const [price, setPrice] = useState('');
    const [location, setLocation] = useState('');
    const [imageUrl, setImageUrl] = useState('');
    
    const { addProperty } = useProperties();
    const navigate = useNavigate();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        // Validación básica
        if (!title || !price || !location) {
            alert("Por favor llena los campos obligatorios");
            return;
        }

        // Agregamos la propiedad al contexto (simulando que se guardó en el backend)
        addProperty({
            title,
            price: Number(price),
            location,
            // Si no ponen imagen, usamos una por defecto
            imageUrl: imageUrl || "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&q=80&w=800"
        });

        alert("¡Propiedad publicada con éxito!");
        navigate('/'); // Redirigimos al inicio para que vea su propiedad
    };

    return (
        <div className="container mx-auto p-8 max-w-2xl">
            <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100">
                <h1 className="text-2xl font-bold text-sky-900 mb-2">Publicar Propiedad</h1>
                <p className="text-gray-500 mb-6">Llena los datos para poner tu inmueble en arriendo.</p>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Título de la propiedad *</label>
                        <input
                            type="text"
                            required
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-sky-500 focus:border-sky-500"
                            placeholder="Ej: Hermoso apartamento con vista al mar"
                        />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Precio mensual (COP) *</label>
                            <input
                                type="number"
                                required
                                value={price}
                                onChange={(e) => setPrice(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-sky-500 focus:border-sky-500"
                                placeholder="Ej: 1500000"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Ubicación *</label>
                            <input
                                type="text"
                                required
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-sky-500 focus:border-sky-500"
                                placeholder="Ej: Medellín, Antioquia"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">URL de la Imagen (Opcional)</label>
                        <input
                            type="url"
                            value={imageUrl}
                            onChange={(e) => setImageUrl(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-sky-500 focus:border-sky-500"
                            placeholder="https://ejemplo.com/foto.jpg"
                        />
                        <p className="text-xs text-gray-500 mt-1">Si lo dejas vacío, usaremos una imagen por defecto.</p>
                    </div>
                    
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
                            Publicar Propiedad
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}