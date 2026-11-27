import { createContext, useState, useContext } from 'react';
import type { ReactNode } from 'react';

// 1. Definimos qué datos tendrá nuestro usuario
interface User {
    id: number;
    name: string;
    email: string;
    role: 'arrendador' | 'arrendatario';
}

// 2. Definimos qué cosas podrá hacer nuestro contexto
interface AuthContextType {
    user: User | null;
    login: (email: string) => void; // Simulamos login solo con email por ahora
    logout: () => void;
}

// 3. Creamos el contexto
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// 4. Creamos el "Proveedor" (El que envuelve la app y da acceso a los datos)
export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);

    const login = (email: string) => {
    // 1. Extraemos la parte antes del @
    const nombreExtraido = email.split('@')[0];
    
    // 2. Reemplazamos puntos o guiones bajos por espacios (ej: pepe.aurelio -> pepe aurelio)
    const nombreConEspacios = nombreExtraido.replace(/[._]/g, ' ');
    
    // 3. Ponemos en mayúscula la primera letra de cada palabra
    const nombreFormateado = nombreConEspacios
        .split(' ')
        .map(palabra => palabra.charAt(0).toUpperCase() + palabra.slice(1))
        .join(' ');

    setUser({
        id: 1,
        name: nombreFormateado, 
        email: email,
        role: 'arrendatario' 
    });
};

    const logout = () => {
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

// 5. Creamos un Hook personalizado para usar el contexto fácilmente
export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth debe ser usado dentro de un AuthProvider');
    }
    return context;
}