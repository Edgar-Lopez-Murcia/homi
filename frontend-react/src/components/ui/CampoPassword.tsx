import type { ChangeEvent, ReactNode } from "react";
import { unstable_PasswordToggleField as PasswordToggleField } from "radix-ui";
import { EyeClosedIcon, EyeOpenIcon } from "@radix-ui/react-icons";
import Campo, { claseInput } from "./Campo";

interface CampoPasswordProps {
    etiqueta: string;
    nombre: string;
    value: string;
    onChange: (e: ChangeEvent<HTMLInputElement>) => void;
    placeholder?: string;
    error?: string;
    autoComplete?: "new-password" | "current-password";
    onFocus?: () => void;
    onBlur?: () => void;
    /** Contenido extra bajo el input (por ejemplo, la checklist de requisitos). */
    children?: ReactNode;
}

export default function CampoPassword({
    etiqueta,
    nombre,
    value,
    onChange,
    placeholder,
    error,
    autoComplete = "new-password",
    onFocus,
    onBlur,
    children,
}: CampoPasswordProps) {
    return (
        <Campo etiqueta={etiqueta} nombre={nombre} error={error}>
            <div className="relative">
                <PasswordToggleField.Root>
                    <PasswordToggleField.Input
                        id={nombre}
                        name={nombre}
                        value={value}
                        onChange={onChange}
                        onFocus={onFocus}
                        onBlur={onBlur}
                        placeholder={placeholder}
                        autoComplete={autoComplete}
                        aria-invalid={Boolean(error)}
                        className={`${claseInput(error)} pr-8`}
                    />
                    <PasswordToggleField.Toggle className="absolute right-0 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 focus:outline-none z-10 pb-2">
                        <PasswordToggleField.Icon visible={<EyeOpenIcon />} hidden={<EyeClosedIcon />} />
                    </PasswordToggleField.Toggle>
                </PasswordToggleField.Root>
            </div>
            {children}
        </Campo>
    );
}