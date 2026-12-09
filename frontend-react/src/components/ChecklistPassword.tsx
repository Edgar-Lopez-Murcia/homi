export function ChecklistPassword({ password }: { password: string }) {
    // Definimos las reglas exactas de tu backend
    const reglas = [
        { id: 'length', label: 'Mínimo 8 caracteres', test: (v: string) => v.length >= 8 },
        { id: 'upper', label: 'Al menos una mayúscula', test: (v: string) => /[A-Z]/.test(v) },
        { id: 'lower', label: 'Al menos una minúscula', test: (v: string) => /[a-z]/.test(v) },
        { id: 'number', label: 'Al menos un número', test: (v: string) => /\d/.test(v) },
    ];

    return (
        <ul className="mt-2 space-y-1.5 text-sm">
            {reglas.map((regla) => {
                const cumple = regla.test(password);
                return (
                    <li 
                        key={regla.id} 
                        className={`flex items-center gap-2 transition-colors duration-200 ${
                            cumple ? 'text-green-600' : 'text-gray-400'
                        }`}
                    >
                        {/* Icono de check o círculo vacío */}
                        {cumple ? (
                            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                            </svg>
                        ) : (
                            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <circle cx="12" cy="12" r="9" strokeWidth="2"></circle>
                            </svg>
                        )}
                        {regla.label}
                    </li>
                );
            })}
        </ul>
    );
}