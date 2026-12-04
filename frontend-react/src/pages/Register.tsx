import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import EvasiveButton from '../components/EvasiveButton';

export default function Register() {
    const [formData, setFormData] = useState({
        nombre: '',
        email: '',
        password: '',
        departamento: '',
        municipio: ''
    });
    const [isLoading, setIsLoading] = useState(false);
    
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // Lógica para validar si el formulario está listo para enviarse
    const isFormValid = 
        formData.nombre.trim().length >= 3 &&
        formData.email.includes('@') &&
        formData.password.length >= 8 &&
        formData.departamento.trim() !== '' &&
        formData.municipio.trim() !== '';

    const handleSubmit = async () => {
        if (!isFormValid) return; // Seguro extra
        
        setIsLoading(true);
        const exito = await register(formData);

        if (exito) {
            alert("Usuario registrado con éxito. Ahora puedes iniciar sesión.");
            navigate('/login');
        }
        setIsLoading(false);
    };

    return (
        // Contenedor principal dividido en 2 columnas (50/50) en pantallas grandes
        <div className="min-h-screen flex flex-col md:flex-row bg-gray-50">
            
            {/* MITAD IZQUIERDA: Vacía por ahora (para el diseño futuro) */}
            <div className="hidden md:flex md:w-1/2 bg-sky-900 relative">
                {/* Aquí irá tu imagen o ilustración después */}
                <div className="absolute inset-0 flex items-center justify-center text-sky-200 opacity-20">
                    <span className="text-4xl font-bold">Espacio para Imagen</span>
                </div>
            </div>

            {/* MITAD DERECHA: El Formulario */}
            <div className="w-full md:w-1/2 flex items-center justify-center p-8 bg-white overflow-hidden relative">
                <div className="max-w-md w-full space-y-6">
                    <div>
                        <h2 className="text-center text-3xl font-extrabold text-sky-900">
                            Crea tu cuenta en Homi
                        </h2>
                        <p className="mt-2 text-center text-sm text-gray-600">
                            Únete a la comunidad de arriendos más grande.
                        </p>
                    </div>
                    
                    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
                        {/* Nombre */}
                        <div>
                            <input
                                type="text"
                                name="nombre"
                                required
                                value={formData.nombre}
                                onChange={handleChange}
                                className="appearance-none block w-full px-4 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all"
                                placeholder="Nombre completo"
                            />
                        </div>
                        
                        {/* Email */}
                        <div>
                            <input
                                type="email"
                                name="email"
                                required
                                value={formData.email}
                                onChange={handleChange}
                                className="appearance-none block w-full px-4 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all"
                                placeholder="Correo electrónico"
                            />
                        </div>
                        
                        {/* Password */}
                        <div>
                            <input
                                type="password"
                                name="password"
                                required
                                value={formData.password}
                                onChange={handleChange}
                                className="appearance-none block w-full px-4 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all"
                                placeholder="Contraseña (Mín. 8 carac, 1 Mayus, 1 Minus, 1 Número)"
                            />
                        </div>
                        
                        {/* Departamento y Municipio en fila */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <input
                                    type="text"
                                    name="departamento"
                                    required
                                    value={formData.departamento}
                                    onChange={handleChange}
                                    className="appearance-none block w-full px-4 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all"
                                    placeholder="Departamento"
                                />
                            </div>
                            <div>
                                <input
                                    type="text"
                                    name="municipio"
                                    required
                                    value={formData.municipio}
                                    onChange={handleChange}
                                    className="appearance-none block w-full px-4 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all"
                                    placeholder="Municipio"
                                />
                            </div>
                        </div>

                        {/* Aquí usamos nuestro nuevo botón */}
                        <EvasiveButton 
                            isFormValid={isFormValid} 
                            onClick={handleSubmit} 
                            text={isLoading ? "Registrando..." : "Registrarme"} 
                        />
                    </form>

                    <div className="text-center text-sm text-gray-600">
                        ¿Ya tienes cuenta?{' '}
                        <Link to="/login" className="text-sky-600 hover:text-sky-800 font-semibold transition-colors">
                            Inicia sesión aquí
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}