import { useState, useEffect } from "react";

const URL_COLOMBIA = "https://api-colombia.com/api/v1";

// Definimos cómo se ven los datos que llegan de la API
interface Ubicacion {
    id: number;
    name: string;
}

export default function useColombia(departamento: string) {
    const [departamentos, setDepartamentos] = useState<Ubicacion[]>([]);
    const [municipios, setMunicipios] = useState<Ubicacion[]>([]);

    const elegido = departamentos.find((d) => d.name === departamento);
    const departamentoId = elegido ? elegido.id : null;

    // Cargar departamentos al iniciar
    useEffect(() => {
        fetch(URL_COLOMBIA + "/Department")
            .then((res) => res.json())
            .then((datos: Ubicacion[]) => {
                // Ordenamos alfabéticamente
                setDepartamentos(datos.sort((a, b) => a.name.localeCompare(b.name)));
            })
            .catch(() => setDepartamentos([]));
    }, []);

    // Cargar municipios cuando cambia el departamento
    useEffect(() => {
        if (!departamentoId) {
            setMunicipios([]);
            return;
        }
        let vigente = true;

        fetch(URL_COLOMBIA + "/Department/" + departamentoId + "/cities")
            .then((res) => res.json())
            .then((datos: Ubicacion[]) => {
                if (vigente) {
                    setMunicipios(datos.sort((a, b) => a.name.localeCompare(b.name)));
                }
            })
            .catch(() => {
                if (vigente) setMunicipios([]);
            });

        return () => {
            vigente = false;
        };
    }, [departamentoId]);

    // Retornamos los datos para que los use el componente
    return { departamentos, municipios };
}