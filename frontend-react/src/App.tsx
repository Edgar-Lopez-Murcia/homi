import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import VerificationForm from './pages/VerificationForm';
import PropertyDetail from './pages/PropertyDetail'; // <-- Importamos la nueva página

function App() {
    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <main>
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/verificacion" element={<VerificationForm />} />
                    <Route path="/propiedad/:id" element={<PropertyDetail />} /> 
                </Routes>
            </main>
        </div>
    );
}

export default App;