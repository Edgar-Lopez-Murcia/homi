import { Link } from 'react-router-dom';

export default function Navbar() {
    return (
        <nav className="bg-sky-600 p-4 text-white shadow-md">
            <div className="container mx-auto flex justify-between items-center">
                <Link to="/" className="text-2xl font-bold tracking-wider">
                    Homi 🏠
                </Link>
                <div className="flex gap-6">
                    <Link to="/" className="hover:text-sky-200 transition-colors">Inicio</Link>
                    <Link to="/login" className="bg-sky-700 px-4 py-2 rounded-lg hover:bg-sky-800 transition-colors">Ingresar</Link>
                </div>
            </div>
        </nav>
    );
}