// src/hooks/useSearchInput.ts

import { useCallback, useEffect, useRef, useState } from 'react';

import { useAnalysisStore } from '@/store/analysis-store';

export const useSearchInput = (initialValue: string = '', delay: number = 500) => {
    const [debouncedValue, setDebouncedValue] = useState(initialValue);
    const timeoutRef = useRef<NodeJS.Timeout>(null);

    const { hostInput, isSearching, setSearchState } = useAnalysisStore();

    useEffect(() => {
        if (hostInput !== debouncedValue) {
            setDebouncedValue(hostInput);
        }
    }, [debouncedValue, hostInput]);

    useEffect(() => {
        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, []);

    const handleSearchInputChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const value = e.target.value;
            setSearchState({ hostInput: value });

            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }

            timeoutRef.current = setTimeout(() => {
                setDebouncedValue(value);
            }, delay);
        },
        [delay, setSearchState]
    );

    const clearInput = useCallback(() => {
        setSearchState({ hostInput: '' });
        setDebouncedValue('');

        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }
    }, [setSearchState]);

    const setIsSearching = useCallback(
        (value: boolean) => {
            setSearchState({ isSearching: value });
        },
        [setSearchState]
    );

    return {
        searchInputValue: hostInput,
        debouncedValue,
        isSearching,
        handleSearchInputChange,
        clearInput,
        setIsSearching
    };
};
