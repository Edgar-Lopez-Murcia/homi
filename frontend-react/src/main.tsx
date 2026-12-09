import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { PropertyProvider } from './context/PropertyContext'
import { ThemeProvider } from './context/ThemeContext'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <BrowserRouter>
            <AuthProvider> 
                <PropertyProvider>
                    <ThemeProvider>
                        <App />
                    </ThemeProvider>
                </PropertyProvider>
            </AuthProvider>
        </BrowserRouter>
    </StrictMode>,
)
