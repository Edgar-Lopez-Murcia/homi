import { useEffect, useState } from "react";

export function useDelayedRender(delay = 100): boolean {
    const safeDelay = Number.isFinite(delay) ? Math.max(0, delay) : 0;
    const [isReady, setIsReady] = useState(() => safeDelay === 0);

    useEffect(() => {
        if (safeDelay === 0) {
            setIsReady(true);
            return;
        }

        setIsReady(false);
        const timer = setTimeout(() => setIsReady(true), safeDelay);

        return () => clearTimeout(timer);
    }, [safeDelay]);

    return isReady;
}
