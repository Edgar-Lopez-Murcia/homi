import { createContext, useState, useContext } from 'react';
import type { ReactNode } from 'react';

interface User {
    id: number;
    name: string;
    email: string;
    role: 'arrendador' | 'arrendatario';
    isVerified: boolean; // <-- NUEVO CAMPO
}

interface AuthContextType {
    user: User | null;
    login: (email: string) => void;
    logout: () => void;
    verifyUser: () => void; // <-- NUEVA FUNCIÓN
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);

    const login = (email: string) => {
        const nombreExtraido = email.split('@')[0];
        const nombreConEspacios = nombreExtraido.replace(/[._]/g, ' ');
        const nombreFormateado = nombreConEspacios
            .split(' ')
            .map(palabra => palabra.charAt(0).toUpperCase() + palabra.slice(1))
            .join(' ');

        setUser({
            id: 1,
            name: nombreFormateado,
            email: email,
            role: 'arrendatario',
            isVerified: false // <-- Por defecto, nadie está verificado
        });
    };

    const logout = () => {
        setUser(null);
    };

    // Nueva función para simular la verificación
    const verifyUser = () => {
        if (user) {
            setUser({ ...user, isVerified: true });
        }
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, verifyUser }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth debe ser usado dentro de un AuthProvider');
    }
    return context;
}