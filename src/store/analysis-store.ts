// src/store/analysis-store.ts

import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

import type {
    AnalysisItem,
    DNSLookupResult,
    HSTSCheckResult,
    HTTP2Result,
    HTTPHeadersResult,
    PingResult,
    SSLResult
} from '@/types';

interface CacheInfo {
    ageSeconds: number;
    expiresInSeconds: number;
    createdAt: string;
}

interface AnalysisResults {
    dns: DNSLookupResult | null;
    ssl: SSLResult | null;
    hsts: HSTSCheckResult | null;
    http2: HTTP2Result | null;
    ping: PingResult | null;
    httpHeaders: HTTPHeadersResult | null;
}

interface AnalysisErrors {
    dns: string | null;
    ssl: string | null;
    hsts: string | null;
    http2: string | null;
    ping: string | null;
    httpHeaders: string | null;
}

interface AnalysisState {
    hostInput: string;
    isSearching: boolean;
    loading: boolean;
    error: string | null;
    results: AnalysisResults;
    errors: AnalysisErrors;
    mermaidCode: string;
    currentAnalysisId: string | null;
    currentAnalysisTimestamp: string | null;
    isViewingLatest: boolean;
    freshAnalysisId: string | null;
    freshAnalysisTimestamp: string | null;
    isViewingHistorical: boolean;
    cacheInfo: CacheInfo | null;
    recentAnalyses: AnalysisItem[];
    recentAnalysesLoading: boolean;
    recentAnalysesError: string | null;
}

interface AnalysisActions {
    setSearchState: (state: Partial<Pick<AnalysisState, 'hostInput' | 'isSearching' | 'loading' | 'error'>>) => void;
    setResults: (results: Partial<AnalysisResults>) => void;
    setErrors: (errors: Partial<AnalysisErrors>) => void;
    setMermaidCode: (code: string) => void;
    setAnalysisTracking: (
        tracking: Partial<
            Pick<
                AnalysisState,
                | 'currentAnalysisId'
                | 'currentAnalysisTimestamp'
                | 'isViewingLatest'
                | 'freshAnalysisId'
                | 'freshAnalysisTimestamp'
                | 'isViewingHistorical'
            >
        >
    ) => void;
    setCacheInfo: (info: CacheInfo | null) => void;
    setRecentAnalyses: (analyses: AnalysisItem[]) => void;
    setRecentAnalysesLoading: (loading: boolean) => void;
    setRecentAnalysesError: (error: string | null) => void;
    clearAllResults: () => void;
    clearSearch: () => void;
    resetAll: () => void;
}

type AnalysisStore = AnalysisState & AnalysisActions;

const initialResults: AnalysisResults = {
    dns: null,
    ssl: null,
    hsts: null,
    http2: null,
    ping: null,
    httpHeaders: null
};

const initialErrors: AnalysisErrors = {
    dns: null,
    ssl: null,
    hsts: null,
    http2: null,
    ping: null,
    httpHeaders: null
};

const initialState: AnalysisState = {
    hostInput: '',
    isSearching: false,
    loading: false,
    error: null,
    results: initialResults,
    errors: initialErrors,
    mermaidCode: '',
    currentAnalysisId: null,
    currentAnalysisTimestamp: null,
    isViewingLatest: true,
    freshAnalysisId: null,
    freshAnalysisTimestamp: null,
    isViewingHistorical: false,
    cacheInfo: null,
    recentAnalyses: [],
    recentAnalysesLoading: false,
    recentAnalysesError: null
};

export const useAnalysisStore = create<AnalysisStore>()(
    devtools(
        persist(
            (set) => ({
                ...initialState,
                setSearchState: (state) => set((current) => ({ ...current, ...state })),
                setResults: (results) =>
                    set((current) => ({
                        ...current,
                        results: { ...current.results, ...results }
                    })),
                setErrors: (errors) =>
                    set((current) => ({
                        ...current,
                        errors: { ...current.errors, ...errors }
                    })),
                setMermaidCode: (code) => set({ mermaidCode: code }),
                setAnalysisTracking: (tracking) => set((current) => ({ ...current, ...tracking })),
                setCacheInfo: (info) => set({ cacheInfo: info }),
                setRecentAnalyses: (analyses) => set({ recentAnalyses: analyses }),
                setRecentAnalysesLoading: (loading) => set({ recentAnalysesLoading: loading }),
                setRecentAnalysesError: (error) => set({ recentAnalysesError: error }),
                clearAllResults: () =>
                    set({
                        results: initialResults,
                        errors: initialErrors,
                        mermaidCode: '',
                        cacheInfo: null
                    }),
                clearSearch: () =>
                    set({
                        hostInput: '',
                        error: null,
                        cacheInfo: null,
                        currentAnalysisId: null,
                        currentAnalysisTimestamp: null,
                        isViewingLatest: true,
                        isViewingHistorical: false,
                        freshAnalysisId: null,
                        freshAnalysisTimestamp: null,
                        recentAnalyses: [],
                        recentAnalysesError: null
                    }),
                resetAll: () => set(initialState)
            }),
            {
                name: 'analysis-store',
                partialize: (state) => ({
                    hostInput: state.hostInput,
                    recentAnalyses: state.recentAnalyses
                })
            }
        )
    )
);
