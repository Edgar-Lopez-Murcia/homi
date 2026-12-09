import { createContext, useState, useContext } from 'react';
import type { ReactNode } from 'react';
import { loginRequest, registerRequest } from '../services/auth.service';

interface User {
    id: string;
    name: string;
    email: string;
    role: string; 
    isVerified: boolean; 
}

interface AuthContextType {
    user: User | null;
    login: (email: string, password: string) => Promise<boolean>;
    register: (userData: any) => Promise<boolean>;
    logout: () => void;
    verifyUser: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);

    const login = async (email: string, password: string): Promise<boolean> => {
        try {
            const data = await loginRequest(email, password);
            
            localStorage.setItem('homi_token', data.token);
            
            setUser({
                id: data.usuario.id,
                name: data.usuario.nombre, 
                email: data.usuario.email,
                role: data.usuario.tipoUsuario || 'arrendatario',
                isVerified: data.usuario.verificado || false
            });
            
            return true; 
                } catch (error: any) {
    console.error("Error completo (objeto de Axios):", error);
    console.error("¿Tiene response?:", !!error.response);
    console.error("¿Tiene request?:", !!error.request);
    console.error("Mensaje de error de Axios:", error.message);

    // Esto forzará a la consola a mostrar la respuesta completa si existe
    if (error.response) {
        console.dir(error.response.data, { depth: null });
    }

    alert("Error: " + (error.message || "Error al iniciar sesión"));
    return false;
}
    };

    const register = async (userData: any): Promise<boolean> => {
        try {
            await registerRequest(userData);
            return true; // Registro exitoso
        } catch (error: any) {
            console.error("Detalle del error en registro:", error.response?.data);
            const errorMsg = error.response?.data?.errors?.[0]?.message || error.response?.data?.message || "Error al registrarse";
            alert(errorMsg);
            return false;
        }
    };

    const logout = () => {
        localStorage.removeItem('homi_token');
        setUser(null);
    };

    const verifyUser = () => {
        if (user) {
            setUser({ ...user, isVerified: true });
        }
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout, verifyUser }}>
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