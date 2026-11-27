import { useParams, useNavigate } from 'react-router-dom';

// Por ahora usaremos los mismos datos falsos para que funcione
const propiedadesFalsas = [
    {
        id: "1",
        title: "Apartamento moderno en el Poblado",
        price: 1500000,
        location: "Medellín, Antioquia",
        imageUrl: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=1200",
        description: "Hermoso apartamento con vista a la ciudad, 2 habitaciones, 2 baños, cocina integral y balcón. Ubicado en el corazón del Poblado, cerca a centros comerciales y transporte público."
    },
    {
        id: "2",
        title: "Casa campestre con piscina",
        price: 3200000,
        location: "Cota, Cundinamarca",
        imageUrl: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=80&w=1200",
        description: "Espectacular casa campestre con amplios espacios, piscina privada, zona de BBQ y jardín. Ideal para familias que buscan tranquilidad cerca de la ciudad."
    },
    {
        id: "3",
        title: "Loft minimalista centro",
        price: 900000,
        location: "Bogotá, Cundinamarca",
        imageUrl: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&q=80&w=1200",
        description: "Loft moderno y minimalista en el centro de la ciudad. Perfecto para profesionales o estudiantes. Incluye servicios públicos y está cerca a universidades."
    }
];

export default function PropertyDetail() {
    // useParams nos permite leer el ID de la URL (ej: /propiedad/1)
    const { id } = useParams();
    const navigate = useNavigate();

    // Buscamos la propiedad que coincida con el ID de la URL
    const propiedad = propiedadesFalsas.find(p => p.id === id);

    // Si no se encuentra la propiedad, mostramos un mensaje
    if (!propiedad) {
        return (
            <div className="container mx-auto p-8 text-center">
                <h1 className="text-2xl font-bold text-gray-800">Propiedad no encontrada</h1>
                <button 
                    onClick={() => navigate('/')}
                    className="mt-4 bg-sky-500 text-white px-4 py-2 rounded-lg"
                >
                    Volver al inicio
                </button>
            </div>
        );
    }

    return (
        <div className="bg-gray-50 min-h-screen pb-12">
            {/* Botón para volver atrás */}
            <div className="container mx-auto px-4 py-4">
                <button 
                    onClick={() => navigate('/')}
                    className="flex items-center text-sky-600 hover:text-sky-800 font-semibold transition-colors"
                >
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path>
                    </svg>
                    Volver a los resultados
                </button>
            </div>

            {/* Imagen Principal */}
            <div className="container mx-auto px-4 mb-8">
                <div className="rounded-2xl overflow-hidden shadow-lg h-[400px] md:h-[500px]">
                    <img 
                        src={propiedad.imageUrl} 
                        alt={propiedad.title} 
                        className="w-full h-full object-cover"
                    />
                </div>
            </div>

            {/* Contenido de la propiedad */}
            <div className="container mx-auto px-4 grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Columna Izquierda: Detalles */}
                <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm p-6 md:p-8">
                    <div className="flex items-center text-sky-600 font-semibold mb-2">
                        <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
                        </svg>
                        {propiedad.location}
                    </div>
                    <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                        {propiedad.title}
                    </h1>
                    
                    <h2 className="text-xl font-bold text-gray-800 mb-3 border-b pb-2">Descripción</h2>
                    <p className="text-gray-600 leading-relaxed mb-8">
                        {propiedad.description}
                    </p>

                    <h2 className="text-xl font-bold text-gray-800 mb-3 border-b pb-2">Características</h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                        <div className="bg-gray-50 p-3 rounded-lg">
                            <span className="block text-2xl font-bold text-sky-600">2</span>
                            <span className="text-sm text-gray-500">Habitaciones</span>
                        </div>
                        <div className="bg-gray-50 p-3 rounded-lg">
                            <span className="block text-2xl font-bold text-sky-600">2</span>
                            <span className="text-sm text-gray-500">Baños</span>
                        </div>
                        <div className="bg-gray-50 p-3 rounded-lg">
                            <span className="block text-2xl font-bold text-sky-600">85m²</span>
                            <span className="text-sm text-gray-500">Área</span>
                        </div>
                        <div className="bg-gray-50 p-3 rounded-lg">
                            <span className="block text-2xl font-bold text-sky-600">1</span>
                            <span className="text-sm text-gray-500">Parqueadero</span>
                        </div>
                    </div>
                </div>

                {/* Columna Derecha: Tarjeta de Precio y Contacto */}
                <div className="lg:col-span-1">
                    <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-24">
                        <p className="text-gray-500 font-medium mb-1">Precio mensual</p>
                        <p className="text-4xl font-extrabold text-sky-700 mb-6">
                            ${propiedad.price.toLocaleString('es-CO')}
                        </p>
                        
                        <button className="w-full bg-sky-500 hover:bg-sky-600 text-white font-bold py-3 px-4 rounded-lg transition-colors mb-3 text-lg">
                            Solicitar Arriendo
                        </button>
                        <button className="w-full bg-white border-2 border-sky-500 text-sky-600 hover:bg-sky-50 font-bold py-3 px-4 rounded-lg transition-colors">
                            Contactar al Arrendador
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}