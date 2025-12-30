import { useState, useCallback } from 'react';

export function useDeepState<T extends object>(initialState: T | (() => T)) {
	const [state, setState] = useState<T>(initialState);

	const setDeepState = useCallback((updater: Partial<T> | ((prev: T) => Partial<T>)) => {
		setState(prev => {
			const updates = typeof updater === 'function' ? updater(prev) : updater;
			return { ...prev, ...updates };
		});
	}, []);

	return [state, setDeepState] as const;
}
