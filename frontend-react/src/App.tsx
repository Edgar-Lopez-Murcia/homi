import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import PropertyDetail from './pages/PropertyDetail'; // <-- Importamos la nueva página

function App() {
    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <main>
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/login" element={<Login />} />
                    {/* Ruta dinámica para el detalle de la propiedad */}
                    <Route path="/propiedad/:id" element={<PropertyDetail />} /> 
                </Routes>
            </main>
        </div>
    );
}

export default App;