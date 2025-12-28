// src/app/page.tsx

'use client';

import moment from 'moment';
import { useCallback, useEffect, useState } from 'react';

import CTABanner from '@/components/CTABanner';
import RecentAnalyses from '@/components/RecentAnalyses';
import DNSResults from '@/components/results/DNSResults';
import HeaderResults from '@/components/results/HeaderResults';
import HSTSResults from '@/components/results/HSTSResults';
import HTTP2Results from '@/components/results/HTTP2Results';
import PingResults from '@/components/results/PingResults';
import SSLResults from '@/components/results/SSLResults';
import ServiceInfo from '@/components/ServiceInfo';
import { useSearchInput } from '@/hooks/useSearchInput';
import { useAnalysisStore } from '@/store/analysis-store';
import type { AnalysisItem } from '@/types';
import { generateMermaidDiagram } from '@/utils/generate-mermaid';
import { normalizeHost } from '@/utils/normalize-host';

export default function Home() {
    const {
        searchInputValue: hostInput,
        debouncedValue: debouncedHostInput,
        isSearching,
        handleSearchInputChange,
        clearInput,
        setIsSearching
    } = useSearchInput('', 500);

    const {
        loading,
        error,
        cacheInfo,
        results,
        errors,
        mermaidCode,
        currentAnalysisId,
        currentAnalysisTimestamp,
        isViewingLatest,
        freshAnalysisId,
        freshAnalysisTimestamp,
        isViewingHistorical,
        recentAnalyses,
        recentAnalysesLoading,
        recentAnalysesError,

        setSearchState,
        setResults,
        setErrors,
        setMermaidCode,
        setAnalysisTracking,
        setCacheInfo,
        setRecentAnalyses,
        setRecentAnalysesLoading,
        setRecentAnalysesError,
        clearAllResults,
        clearSearch
    } = useAnalysisStore();

    const [abortController, setAbortController] = useState<AbortController | null>(null);

    const hasResults = Object.values(results).some((result) => result !== null);

    const fetchRecentAnalysesForHost = useCallback(
        async (host: string) => {
            if (!host.trim()) return;

            setRecentAnalysesLoading(true);
            setRecentAnalysesError(null);

            try {
                const response = await fetch(`/api/analyses/${encodeURIComponent(host)}/history?limit=5&t=${Date.now()}`);
                const data = await response.json();

                if (data.success) {
                    const analyses = data.data.analyses.map((item: AnalysisItem) => ({
                        ...item,
                        createdAt: item.createdAt
                    }));
                    setRecentAnalyses(analyses);
                } else {
                    setRecentAnalysesError(data.error || 'Failed to load recent analyses');
                }
            } catch (error) {
                console.error(error);
                setRecentAnalysesError('Failed to load recent analyses');
            } finally {
                setRecentAnalysesLoading(false);
            }
        },
        [setRecentAnalyses, setRecentAnalysesError, setRecentAnalysesLoading]
    );

    const fetchAllData = useCallback(
        async (host: string, signal?: AbortSignal, analysisData?: { id?: string; timestamp?: string; isLatest?: boolean }) => {
            setSearchState({ loading: true, error: null });

            const { id: analysisId, timestamp, isLatest = true } = analysisData || {};
            const viewingHistorical = !isLatest || (analysisId !== undefined && !isLatest);

            setAnalysisTracking({
                currentAnalysisId: analysisId || null,
                currentAnalysisTimestamp: timestamp || null,
                isViewingLatest: isLatest,
                isViewingHistorical: viewingHistorical
            });

            clearAllResults();

            try {
                const endpoint = viewingHistorical ? `/api/analyses/${encodeURIComponent(host)}/${analysisId}` : '/api/analyze';

                const method = viewingHistorical ? 'GET' : 'POST';
                const body = viewingHistorical ? undefined : JSON.stringify({ host });

                const response = await fetch(endpoint, {
                    method,
                    headers: { 'Content-Type': 'application/json' },
                    body,
                    signal
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.error || data.details || 'Analysis failed');
                }

                if (!viewingHistorical && data.cached && data.cacheInfo) {
                    setCacheInfo({
                        ageSeconds: data.cacheInfo.ageSeconds,
                        expiresInSeconds: data.cacheInfo.expiresInSeconds,
                        createdAt: data.cacheInfo.createdAt
                    });
                } else {
                    setCacheInfo(null);
                }

                if (!viewingHistorical && data.data && data.analysisId) {
                    setAnalysisTracking({
                        freshAnalysisId: data.analysisId,
                        freshAnalysisTimestamp: new Date().toISOString()
                    });

                    setTimeout(() => {
                        if (host.trim()) {
                            fetchRecentAnalysesForHost(host.trim());
                        }
                    }, 1000);
                }

                if (data.data) {
                    const { results, errors } = data.data;

                    if (results?.dns) {
                        setResults({ dns: results.dns });

                        const mermaidCode = await generateMermaidDiagram(results.dns);
                        setMermaidCode(mermaidCode);
                    } else {
                        setErrors({ dns: errors?.dns || 'DNS analysis failed' });
                    }

                    if (results?.ssl) {
                        setResults({ ssl: results.ssl });
                    } else {
                        setErrors({ ssl: errors?.ssl || 'SSL analysis failed' });
                    }

                    if (results?.hsts) {
                        setResults({ hsts: results?.hsts });
                    } else {
                        setErrors({ hsts: errors?.hsts || 'HSTS analysis failed' });
                    }

                    if (results?.http2) {
                        setResults({ http2: results?.http2 });
                    } else {
                        setErrors({ http2: errors?.http2 || 'HTTP/2 analysis failed' });
                    }

                    if (results?.ping) {
                        setResults({ ping: results?.ping });
                    } else {
                        setErrors({ ping: errors?.ping || 'Ping analysis failed' });
                    }

                    if (results?.httpHeaders) {
                        setResults({ httpHeaders: results?.httpHeaders });
                    } else {
                        setErrors({ httpHeaders: errors?.httpHeaders || 'HTTP headers analysis failed' });
                    }
                }
            } catch (error) {
                const message = (error as Error).message;
                setSearchState({ error: message });
            } finally {
                setSearchState({ loading: false });
            }
        },
        [
            clearAllResults,
            fetchRecentAnalysesForHost,
            setCacheInfo,
            setSearchState,
            setResults,
            setErrors,
            setMermaidCode,
            setAnalysisTracking
        ]
    );

    const handleSelectAnalysis = (host: string, id?: string, timestamp?: string, isLatest?: boolean) => {
        if (abortController) {
            abortController.abort();
        }

        const normalizedHost = normalizeHost(host);

        const controller = new AbortController();
        setAbortController(controller);

        setIsSearching(true);
        setSearchState({ error: null });

        fetchAllData(normalizedHost, controller.signal, {
            id,
            timestamp,
            isLatest: isLatest !== undefined ? isLatest : true
        }).finally(() => {
            setIsSearching(false);
            setAbortController(null);

            if (normalizedHost.trim()) {
                fetchRecentAnalysesForHost(normalizedHost.trim());
            }
        });
    };

    const handleSubmit = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();

        if (!hostInput.trim()) {
            setSearchState({ error: 'Please enter a host/domain' });
            return;
        }

        const normalizedHost = normalizeHost(hostInput);

        if (!normalizedHost) {
            setSearchState({ error: 'Please enter a valid domain or hostname' });
            return;
        }

        if (normalizedHost !== hostInput) {
            handleSearchInputChange({ target: { value: normalizedHost } } as React.ChangeEvent<HTMLInputElement>);
        }

        if (abortController) {
            abortController.abort();
        }

        const controller = new AbortController();
        setAbortController(controller);

        setIsSearching(true);

        try {
            await fetchAllData(normalizedHost, controller.signal, { isLatest: true });
        } catch (error) {
            const message = (error as Error).message;
            setSearchState({ error: message });
        } finally {
            setIsSearching(false);
            setAbortController(null);
        }
    };

    const handleClearSearch = useCallback(() => {
        if (abortController) {
            abortController.abort();
        }

        clearInput();
        clearSearch();
        clearAllResults();
    }, [clearInput, clearSearch, clearAllResults, abortController]);

    const handleInputBlur = () => {
        if (hostInput.trim()) {
            const normalized = normalizeHost(hostInput);
            if (normalized && normalized !== hostInput) {
                handleSearchInputChange({ target: { value: normalized } } as React.ChangeEvent<HTMLInputElement>);
            }
        }
    };

    const handleRefreshRecentList = useCallback(() => {
        if (hostInput.trim()) {
            fetchRecentAnalysesForHost(hostInput.trim());
        }
    }, [fetchRecentAnalysesForHost, hostInput]);

    const getCurrentAnalysisId = () => {
        if (freshAnalysisId && isViewingLatest) {
            return freshAnalysisId;
        }
        return currentAnalysisId;
    };

    const getCurrentAnalysisTimestamp = () => {
        if (freshAnalysisTimestamp && isViewingLatest) {
            return freshAnalysisTimestamp;
        }
        return currentAnalysisTimestamp;
    };

    useEffect(() => {
        return () => {
            if (abortController) {
                abortController.abort();
            }
        };
    }, [abortController]);

    useEffect(() => {
        if (!hostInput.trim()) {
            clearAllResults();
        }
    }, [hostInput, clearAllResults]);

    return (
        <div className="container mx-auto bg-stone-900 text-white p-4 md:p-6">
            <div className="max-w-7xl mx-auto">
                <div className="mb-8">
                    <div className="flex items-center gap-3 mb-2 cursor-pointer" onClick={handleClearSearch}>
                        <span className="icon-[solar--health-bold] text-3xl text-rose-500"></span>
                        <h1 className="text-3xl font-bold">Website Health Check</h1>
                    </div>
                    <p className="text-stone-400">
                        Analyze DNS configuration, SSL certificates, security headers, and network performance
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-6">
                    <div className="space-y-6">
                        <div className="bg-stone-800 border border-stone-700 rounded-lg p-4 mb-6">
                            <form onSubmit={handleSubmit}>
                                <label htmlFor="host-input" className="block text-sm font-medium text-stone-300 mb-2">
                                    Enter Host/Domain
                                </label>
                                <div className="flex gap-3">
                                    <div className="relative flex-1">
                                        <input
                                            type="text"
                                            id="host-input"
                                            value={hostInput}
                                            onChange={handleSearchInputChange}
                                            onBlur={handleInputBlur}
                                            placeholder="example.com"
                                            className="flex-1 px-4 py-3 bg-stone-700 border border-stone-600 rounded-lg focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all text-white w-full"
                                            disabled={isSearching}
                                            autoComplete="off"
                                        />
                                        {hostInput && (
                                            <button
                                                onClick={handleClearSearch}
                                                className="absolute inset-y-0 right-0 flex items-center pr-3 text-stone-400 hover:text-white transition-all cursor-pointer"
                                                data-tooltip-id="custom-tooltip"
                                                data-tooltip-content="Clear search"
                                                data-tooltip-place="bottom"
                                                type="button"
                                            >
                                                <span className="icon-[mdi--close]"></span>
                                            </button>
                                        )}
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={isSearching || !hostInput.trim()}
                                        className="px-6 py-3 bg-emerald-700 hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg font-medium transition-colors cursor-pointer"
                                    >
                                        {isSearching ? (
                                            <span className="flex items-center gap-2">
                                                <span className="icon-[gg--spinner] animate-spin"></span>
                                                Analyzing...
                                            </span>
                                        ) : (
                                            <span className="flex items-center gap-2">
                                                <span className="icon-[ix--analyze]"></span>
                                                Analyze
                                            </span>
                                        )}
                                    </button>
                                </div>
                                {error && (
                                    <div className="mt-3 p-3 bg-rose-900/30 border border-rose-700 rounded text-rose-300">
                                        <span className="icon-[mdi--alert-circle] mr-2"></span>
                                        {error}
                                    </div>
                                )}
                            </form>
                        </div>

                        {!hasResults && !loading && <ServiceInfo />}

                        {loading ? (
                            <div className="mt-4 p-4 bg-stone-750 rounded-md border border-emerald-900">
                                <div className="flex items-center gap-2 text-emerald-300">
                                    <span className="icon-[gg--spinner] animate-spin"></span>
                                    Analyzing host...
                                </div>
                            </div>
                        ) : hasResults ? (
                            <>
                                {cacheInfo && (
                                    <div className="mt-3 p-4 bg-emerald-900/30 border border-emerald-700 rounded-lg text-emerald-300">
                                        <div className="flex items-center gap-3 mb-3">
                                            <span className="icon-[mdi--cached] text-xl text-emerald-400"></span>
                                            <div>
                                                <h4 className="font-bold text-white-200">
                                                    Generated {moment(cacheInfo.createdAt).fromNow()}
                                                </h4>
                                                <p className="text-sm text-white-400">
                                                    <span className="text-xs text-white-500 block">
                                                        {moment(cacheInfo.createdAt).format('MMMM Do, h:mm:ss a')}
                                                    </span>
                                                </p>
                                            </div>
                                            <button
                                                onClick={() => {
                                                    const refreshHost = hostInput.trim();
                                                    if (refreshHost) {
                                                        handleSubmit();
                                                    }
                                                }}
                                                className="ml-auto text-sm text-emerald-400 hover:text-white transition-colors flex items-center gap-1 cursor-pointer"
                                            >
                                                <span className="icon-[mdi--refresh]"></span>
                                                Refresh
                                            </button>
                                        </div>

                                        <div className="mt-3 pt-3 border-t border-emerald-800/50 text-xs text-emerald-500">
                                            <p className="flex items-center gap-1">
                                                <span className="icon-[mdi--lightbulb]"></span>
                                                Results are cached for 10 minutes to balance freshness with performance.
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {isViewingHistorical && (
                                    <div className="mt-3 p-4 bg-emerald-900/30 border border-emerald-700 rounded-lg text-emerald-300">
                                        <div className="flex items-center gap-2 text-emerald-200">
                                            <span className="icon-[mdi--history]"></span>
                                            <span className="flex flex-col gap-1">
                                                <span className="text-sm">Viewing historical analysis</span>
                                                {currentAnalysisTimestamp && (
                                                    <span className="text-xs text-stone-400">
                                                        {moment(currentAnalysisTimestamp).format('MMM D, YYYY h:mm A')}
                                                    </span>
                                                )}
                                            </span>
                                        </div>
                                    </div>
                                )}

                                <div className="mb-6">
                                    <CTABanner
                                        variant="large"
                                        message="Get expert help with DNS configuration, SSL setup, and security hardening"
                                    />
                                </div>

                                <div className="space-y-4">
                                    <DNSResults dnsResults={results.dns} mermaidCode={mermaidCode} dnsError={errors.dns} />
                                    <CTABanner
                                        variant="small"
                                        message="Need help with DNS configuration or fixing DNS issues?"
                                        className="mt-2"
                                    />
                                </div>

                                <div className="space-y-4">
                                    <SSLResults sslResults={results.ssl} sslError={errors.ssl} />
                                    <CTABanner
                                        variant="small"
                                        message="Need SSL certificate installation or configuration help?"
                                        className="mt-2"
                                    />
                                </div>

                                <div className="space-y-4">
                                    <HSTSResults hstsResults={results.hsts} hstsError={errors.hsts} />
                                    <CTABanner
                                        variant="small"
                                        message="Need help implementing security headers correctly?"
                                        className="mt-2"
                                    />
                                </div>

                                <div className="space-y-4">
                                    <HTTP2Results http2Results={results.http2} http2Error={errors.http2} />
                                    <CTABanner
                                        variant="small"
                                        message="Need help optimizing HTTP/2 or server configuration?"
                                        className="mt-2"
                                    />
                                </div>

                                <div className="space-y-4">
                                    <PingResults pingResults={results.ping} pingError={errors.ping} />
                                    <CTABanner
                                        variant="small"
                                        message="Need help with performance optimization or server tuning?"
                                        className="mt-2"
                                    />
                                </div>

                                <div className="space-y-4">
                                    <HeaderResults
                                        httpHeadersResults={results.httpHeaders}
                                        httpHeadersError={errors.httpHeaders}
                                    />
                                    <CTABanner
                                        variant="small"
                                        message="Need help implementing proper HTTP headers?"
                                        className="mt-2"
                                    />
                                </div>
                            </>
                        ) : null}

                        {!loading && hasResults && (
                            <div className="mt-16">
                                <RecentAnalyses
                                    onSelectAnalysis={handleSelectAnalysis}
                                    onRefreshList={handleRefreshRecentList}
                                    currentHost={debouncedHostInput.trim()}
                                    recentAnalyses={recentAnalyses}
                                    isLoading={recentAnalysesLoading}
                                    error={recentAnalysesError}
                                    currentAnalysisId={getCurrentAnalysisId()}
                                    currentAnalysisTimestamp={getCurrentAnalysisTimestamp()}
                                    isViewingLatest={isViewingLatest}
                                    freshAnalysisId={freshAnalysisId}
                                    isViewingHistorical={isViewingHistorical}
                                />
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
