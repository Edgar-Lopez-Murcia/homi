interface ChecklistPasswordProps {
    password: string;
}

const REGLAS = [
    { id: 'length', label: 'Mínimo 8 caracteres', test: (v: string) => v.length >= 8 },
    { id: 'upper', label: 'Al menos una mayúscula', test: (v: string) => /[A-Z]/.test(v) },
    { id: 'lower', label: 'Al menos una minúscula', test: (v: string) => /[a-z]/.test(v) },
    { id: 'number', label: 'Al menos un número', test: (v: string) => /\d/.test(v) },
] as const;

export function ChecklistPassword({ password }: ChecklistPasswordProps) {
    return (
        <ul className="mt-2 space-y-1.5 text-xs font-medium">
            {REGLAS.map((regla) => {
                const cumple = regla.test(password);
                return (
                    <li
                        key={regla.id}
                        className={`flex items-center gap-2 transition-colors duration-300 ${
                            cumple
                                ? 'text-green-600 dark:text-green-400'
                                : 'text-gray-400 dark:text-gray-500'
                        }`}
                    >
                        {cumple ? (
                            <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                            </svg>
                        ) : (
                            <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <circle cx="12" cy="12" r="9" strokeWidth="2" />
                            </svg>
                        )}
                        {regla.label}
                    </li>
                );
            })}
        </ul>
    );
}