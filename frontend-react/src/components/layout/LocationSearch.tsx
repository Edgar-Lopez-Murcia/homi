import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useIsPresent } from 'framer-motion';
import { ArrowUpRight, MapPin, SlidersHorizontal } from 'lucide-react';
import { getApiError } from '../../services/api';
import { getLocations, suggestLocations, type LocationSuggestion } from '../../services/location.service';

interface Props {
    panel: 'menu' | 'filters' | null;
    dismissPanel: () => void;
    duration: number;
}

export default function LocationSearch({ panel, dismissPanel, duration }: Props) {
    const present = useIsPresent();
    const [department, setDepartment] = useState('');
    const input = useRef<HTMLInputElement>(null);
    const [query, setQuery] = useState('');
    const [locations, setLocations] = useState<LocationSuggestion[]>([]);
    const [selected, setSelected] = useState<LocationSuggestion | null>(null);
    const [active, setActive] = useState(-1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [retry, setRetry] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        const { signal } = controller;

        getLocations(signal)
            .then((data) => {
                if (!signal.aborted) setLocations(data);
            })
            .catch((reason: unknown) => {
                if (!signal.aborted) setError(getApiError(reason));
            })
            .finally(() => {
                if (!signal.aborted) setLoading(false);
            });

        return () => controller.abort();
    }, [retry]);

    const open = !panel && !selected && query.trim().length >= 2;
    const filtered = department ? locations.filter((item) => item.departamento === department) : locations;
    const options = open ? suggestLocations(filtered, query) : [];
    const departments = useMemo(
        () => [...new Set(locations.map((item) => item.departamento))].sort((a, b) => a.localeCompare(b, 'es')),
        [locations],
    );
    const collapsed = 'inset(0 0 0 calc(100% - 44px) round 24px)';

    function statusMessage() {
        if (selected) {
            const { total, municipio, departamento } = selected;
            const label = total === 1 ? 'inmueble disponible' : 'inmuebles disponibles';
            return `${total} ${label} en ${municipio}, ${departamento}`;
        }

        if (loading) return 'Consultando ubicaciones…';
        if (error) return error;
        if (!locations.length) return 'Aún no hay inmuebles disponibles.';
        return options.length ? 'Sugerencias de ubicación' : 'No encontramos coincidencias.';
    }

    function choose(location: LocationSuggestion) {
        setSelected(location);
        setQuery(`${location.municipio}, ${location.departamento}`);
        setActive(-1);
        input.current?.focus();
        input.current?.select();
    }


    function changeDepartment(value: string) {
        setDepartment(value);
        if (selected) setQuery('');
        setSelected(null);
        setActive(-1);
        dismissPanel();
        input.current?.focus();
    }

    const departmentOptions = (
        <>
            <option value="">Todos los departamentos</option>
            {departments.map((name) => <option key={name}>{name}</option>)}
        </>
    );

    return (
        <motion.form
            id="homi-search"
            role="search"
            inert={!present}
            className="pointer-events-auto absolute inset-y-0 left-0 right-0 lg:left-40"
            initial="closed"
            animate="expanded"
            exit="closed"
            onSubmit={(event) => {
                event.preventDefault();
                const match = options[active] ?? options[0];
                if (match) choose(match);
                else input.current?.focus();
            }}
        >
            <motion.div
                variants={{
                    closed: { clipPath: collapsed, opacity: 0 },
                    expanded: { clipPath: 'inset(0 0 0 calc(0% - 0px) round 24px)', opacity: 1 },
                }}
                transition={{ duration, ease: [0.4, 0, 0.22, 1] }}
                className="flex h-11 items-center rounded-full border border-slate-300 bg-white pr-11 focus-within:border-sky-500 dark:border-slate-600 dark:bg-slate-900"
            >
                <input
                    ref={input}
                    autoFocus
                    role="combobox"
                    aria-label="Municipio o departamento"
                    aria-autocomplete="list"
                    aria-expanded={options.length > 0}
                    aria-controls={options.length ? 'ubicaciones-homi' : undefined}
                    aria-activedescendant={options[active] ? `ubicacion-${active}` : undefined}
                    autoComplete="off"
                    maxLength={120}
                    value={query}
                    className="min-w-0 flex-1 bg-transparent px-4 text-base outline-none"
                    onFocus={dismissPanel}
                    onClick={dismissPanel}
                    onChange={(event) => {
                        dismissPanel();
                        setQuery(event.target.value);
                        setSelected(null);
                        setActive(-1);
                    }}
                    onKeyDown={(event) => {
                        if (!options.length || event.nativeEvent.isComposing) return;

                        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                            event.preventDefault();
                            const next = event.key === 'ArrowDown'
                                ? (active + 1) % options.length
                                : active <= 0 ? options.length - 1 : active - 1;

                            setActive(next);
                            document.getElementById(`ubicacion-${next}`)?.scrollIntoView({ block: 'nearest' });
                        }
                    }}
                />
                <label className="relative grid h-10 w-9 shrink-0 place-items-center lg:hidden">
                    <SlidersHorizontal size={17} className={department ? 'text-sky-500' : ''} />
                    <select
                        aria-label="Filtrar por departamento"
                        className="absolute inset-0 w-full opacity-0"
                        value={department}
                        onChange={(event) => changeDepartment(event.target.value)}
                    >
                        {departmentOptions}
                    </select>
                </label>
            </motion.div>

            <AnimatePresence>
                {present && panel !== 'menu' && (open || selected || panel === 'filters') && (
                    <motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: duration / 2 }}
                        className="absolute left-0 top-full mt-3 max-h-[calc(100dvh-112px)] w-[calc(100%+96px)] overflow-y-auto rounded-2xl bg-white p-2 shadow-xl dark:bg-slate-900 sm:w-[calc(100%+104px)] lg:w-full"
                    >
                        {panel === 'filters' && !error && !loading && locations.length > 0 ? (
                            <label className="grid gap-2 p-3 text-sm">
                                Filtrar sugerencias por departamento
                                <select
                                    value={department}
                                    className="rounded-lg border border-slate-400 bg-white p-3 dark:bg-slate-900"
                                    onChange={(event) => changeDepartment(event.target.value)}
                                >
                                    {departmentOptions}
                                </select>
                            </label>
                        ) : (
                            <div role="status" className="px-3 py-2 text-sm text-slate-600 dark:text-slate-300">
                                {statusMessage()}
                            </div>
                        )}
                        {error && (
                            <button
                                type="button"
                                className="p-3 font-semibold"
                                onClick={() => {
                                    setLoading(true);
                                    setError('');
                                    setRetry(retry + 1);
                                }}
                            >
                                Reintentar
                            </button>
                        )}
                        {options.length > 0 && (
                            <ul id="ubicaciones-homi" role="listbox" aria-label="Ubicaciones">
                                {options.map((item, i) => (
                                    <li
                                        key={JSON.stringify([item.municipio, item.departamento])}
                                        id={`ubicacion-${i}`}
                                        role="option"
                                        aria-selected={active === i}
                                        onClick={() => choose(item)}
                                        className="flex cursor-pointer items-center gap-3 rounded-xl p-3 hover:bg-sky-500/10 aria-selected:bg-sky-500/15"
                                    >
                                        <MapPin size={19} />
                                        <div className="flex-1">
                                            <strong>{item.municipio}</strong>
                                            <div className="text-sm text-slate-500 dark:text-slate-300">{item.departamento}</div>
                                        </div>
                                        <span className="text-sm">{item.total}</span>
                                        <ArrowUpRight size={17} />
                                    </li>
                                ))}
                            </ul>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.form>
    );
}
