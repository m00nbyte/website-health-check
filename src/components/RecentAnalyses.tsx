// src/components/RecentAnalyses.tsx

'use client';

import moment from 'moment';

import { AnalysisItem } from '@/types';

interface RecentAnalysesProps {
    onSelectAnalysis: (host: string, id?: string, timestamp?: string, isLatest?: boolean) => void;
    onRefreshList?: () => void;
    currentHost?: string;
    recentAnalyses: AnalysisItem[];
    isLoading?: boolean;
    error?: string | null;
    currentAnalysisId?: string | null;
    currentAnalysisTimestamp?: string | null;
    isViewingLatest?: boolean;
    freshAnalysisId?: string | null;
    isViewingHistorical?: boolean;
}

export default function RecentAnalyses({
    onSelectAnalysis,
    onRefreshList,
    currentHost,
    recentAnalyses,
    isLoading = false,
    error = null,
    currentAnalysisId,
    currentAnalysisTimestamp,
    isViewingLatest = true,
    freshAnalysisId,
    isViewingHistorical = false
}: RecentAnalysesProps) {
    const isCurrentAnalysis = (analysis: AnalysisItem, index: number) => {
        //
        if (freshAnalysisId && analysis._id === freshAnalysisId) {
            return true;
        }

        if (isViewingLatest && index === 0 && !isViewingHistorical) {
            return true;
        }

        if (currentAnalysisId && analysis._id === currentAnalysisId) {
            return true;
        }

        if (currentAnalysisTimestamp && moment(analysis.createdAt).isSame(moment(currentAnalysisTimestamp), 'minute')) {
            return true;
        }

        return false;
    };

    const formatTime = (timestamp: string) => {
        if (!timestamp) return 'Unknown time';

        const date = moment(timestamp);
        if (!date.isValid()) {
            return 'Invalid date';
        }

        return date.fromNow();
    };

    const formatDetailedTime = (timestamp: string) => {
        if (!timestamp) return '';

        const date = moment(timestamp);
        if (!date.isValid()) {
            return '';
        }

        return date.format('D. MMM YYYY HH:mm');
    };

    const formatHost = (host: string) => {
        return host.replace(/^(https?:\/\/)?(www\.)?/, '');
    };

    if (!currentHost) {
        return null;
    }

    if (isLoading && recentAnalyses.length === 0) {
        return (
            <div className="bg-stone-800 border border-stone-700 rounded-lg p-4 mb-6">
                <div className="flex items-center gap-2 text-stone-400">
                    <span className="icon-[gg--spinner] animate-spin"></span>
                    Loading analysis history for {formatHost(currentHost)}...
                </div>
            </div>
        );
    }

    if (error && recentAnalyses.length === 0) {
        return (
            <div className="bg-stone-800 border border-stone-700 rounded-lg p-4 mb-6">
                <div className="text-rose-400 flex items-center gap-2">
                    <span className="icon-[mdi--alert-circle]"></span>
                    {error}
                </div>
            </div>
        );
    }

    if (recentAnalyses.length === 0) {
        return null;
    }

    return (
        <div className="bg-stone-800 border border-stone-700 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-stone-700">
                <div className="flex items-center gap-2">
                    <div className="flex items-center gap-3">
                        <h2 className="flex items-center gap-2 text-xl font-semibold text-white">
                            <span className="icon-[mdi--history] text-emerald-400 mr-2"></span>
                            <span>Last 5 Analyses</span>
                        </h2>
                    </div>
                </div>
                <button
                    onClick={onRefreshList}
                    className="text-sm text-stone-400 hover:text-white transition-colors flex items-center gap-1 cursor-pointer"
                    title="Refresh history"
                >
                    <span className="icon-[mdi--refresh]"></span>
                    Refresh
                </button>
            </div>

            <div className="space-y-2">
                {recentAnalyses.map((analysis, index) => {
                    const isCurrent = isCurrentAnalysis(analysis, index);
                    const isLatest = index === 0;
                    const isFreshAnalysis = freshAnalysisId === analysis._id;
                    const shouldBeLatest = isLatest && !isViewingHistorical;

                    return (
                        <button
                            key={`${analysis._id}-${analysis.createdAt}`}
                            onClick={() => onSelectAnalysis(analysis.host, analysis._id, analysis.createdAt, shouldBeLatest)}
                            className={`w-full text-left p-3 rounded-lg transition-all hover:bg-stone-700/50 active:scale-[0.98] group border border-stone-700/50 cursor-pointer ${
                                isCurrent
                                    ? isFreshAnalysis || shouldBeLatest
                                        ? 'bg-emerald-900/40 border-emerald-700/50'
                                        : 'bg-yellow-900/40 border-yellow-700/50 hover:border-stone-700/50'
                                    : isLatest
                                    ? 'bg-emerald-900/20 border-emerald-700/30'
                                    : ''
                            }`}
                            title={formatDetailedTime(analysis.createdAt)}
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div
                                        className={`w-8 h-8 rounded-full flex items-center justify-center ${
                                            isCurrent
                                                ? isFreshAnalysis || shouldBeLatest
                                                    ? 'bg-emerald-800 text-emerald-300'
                                                    : 'bg-yellow-800 text-yellow-300 group-hover:bg-stone-600 group-hover:text-stone-300'
                                                : isLatest
                                                ? 'bg-emerald-800 text-emerald-300'
                                                : 'bg-stone-700 text-stone-300 group-hover:bg-stone-600'
                                        }`}
                                    >
                                        {isCurrent && !isFreshAnalysis && !shouldBeLatest ? (
                                            <span className="icon-[mdi--eye]"></span>
                                        ) : isLatest ? (
                                            <span className="icon-[mdi--clock-check]"></span>
                                        ) : (
                                            index
                                        )}
                                    </div>
                                    <div>
                                        <div
                                            className={`flex items-center gap-2 text-sm font-medium group-hover:text-emerald-300 transition-colors ${
                                                isCurrent
                                                    ? isFreshAnalysis || shouldBeLatest
                                                        ? 'text-emerald-300'
                                                        : 'text-yellow-300'
                                                    : 'text-white'
                                            }`}
                                        >
                                            {formatTime(analysis.createdAt)}
                                            {isCurrent && isFreshAnalysis && (
                                                <span className="text-xs bg-emerald-800/50 px-2 py-0.5 rounded">Latest</span>
                                            )}
                                            {isCurrent && !isFreshAnalysis && !shouldBeLatest && (
                                                <span className="text-xs bg-yellow-800/50 px-2 py-0.5 rounded">Viewing</span>
                                            )}
                                            {isCurrent && shouldBeLatest && !isFreshAnalysis && (
                                                <span className="text-xs bg-emerald-800/50 px-2 py-0.5 rounded">Current</span>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-2 text-xs text-stone-400">
                                            {isLatest && !isCurrent && (
                                                <span className="flex items-center gap-1 text-emerald-400">
                                                    <span className="icon-[mdi--check]"></span>
                                                    Latest
                                                </span>
                                            )}
                                            <span className="hidden sm:inline text-stone-400">
                                                {formatDetailedTime(analysis.createdAt)}
                                            </span>
                                        </div>
                                        <div className="text-xs text-stone-500">
                                            {analysis.processingTime && (
                                                <span className="flex items-center gap-1 -ml-1">
                                                    <span className="icon-[mdi--speedometer]"></span>
                                                    <span className="mt-0.5">{analysis.processingTime}ms</span>
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <span
                                    className={`icon-[mdi--chevron-right] text-xl transition-transform group-hover:translate-x-1 ${
                                        isCurrent
                                            ? isFreshAnalysis || shouldBeLatest
                                                ? 'text-emerald-400'
                                                : 'text-yellow-400 group-hover:text-stone-400'
                                            : isLatest
                                            ? 'text-emerald-400'
                                            : 'text-stone-500'
                                    }`}
                                ></span>
                            </div>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
