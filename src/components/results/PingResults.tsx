// src/components/results/PingResults.tsx

import { useState } from 'react';

import CTABanner from '@/components/CTABanner';
import type { PingResult } from '@/types';

interface PingResultsProps {
    pingResults: PingResult | null;
    pingError: string | null;
}

export default function PingResults({ pingResults, pingError }: PingResultsProps) {
    const [isExpanded, setIsExpanded] = useState(true);

    const formatResponseTime = (ms: number) => {
        return ms.toFixed(2) + ' ms';
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Online':
                return 'text-emerald-400';
            case 'Offline':
                return 'text-yellow-400';
            case 'Error':
                return 'text-rose-400';
            default:
                return 'text-gray-400';
        }
    };

    const getStatusBgColor = (status: string) => {
        switch (status) {
            case 'Online':
                return 'bg-emerald-900/30';
            case 'Offline':
                return 'bg-yellow-900/30';
            case 'Error':
                return 'bg-rose-900/30';
            default:
                return 'bg-gray-900/30';
        }
    };

    const getStatusCodeColor = (statusCode: number | null) => {
        if (!statusCode) return 'text-gray-400';
        if (statusCode >= 200 && statusCode < 300) return 'text-emerald-400';
        if (statusCode >= 300 && statusCode < 400) return 'text-sky-400';
        if (statusCode >= 400 && statusCode < 500) return 'text-yellow-400';
        if (statusCode >= 500) return 'text-rose-400';
        return 'text-gray-400';
    };

    return (
        <div className="bg-stone-800 border border-stone-700 rounded-lg p-4 mb-6">
            <div className={`flex items-center justify-between ${isExpanded ? 'mb-4' : ''}`}>
                <div className="flex items-center gap-3">
                    <h2 className="flex items-center gap-2 text-xl font-semibold text-white">
                        <span className="icon-[mdi--network] text-emerald-400 mr-2"></span>
                        <span>Ping Results</span>
                    </h2>
                </div>
                {!pingError && (
                    <button
                        onClick={() => setIsExpanded(!isExpanded)}
                        className="px-3 py-1 bg-stone-700 hover:bg-stone-600 rounded flex items-center gap-1 cursor-pointer"
                    >
                        <span
                            className={`icon-[mdi--chevron-down] text-xs transition-transform ${
                                isExpanded ? 'rotate-0' : '-rotate-90'
                            }`}
                        ></span>
                        {isExpanded ? 'Collapse' : 'Expand'}
                    </button>
                )}
            </div>

            {pingError ? (
                <div className="mt-3 p-3 bg-rose-900/30 border border-rose-700 rounded">
                    <div className="flex items-center gap-3 text-rose-300">
                        <span className="icon-[mdi--alert-circle] mt-0.5"></span>
                        <div className="flex-1">
                            <p>{pingError}</p>
                            <CTABanner
                                variant="error"
                                message="Having trouble with this test?"
                                className="my-3 pt-3 border-t border-stone-700"
                            />
                        </div>
                    </div>
                </div>
            ) : pingResults && isExpanded ? (
                <>
                    <CTABanner
                        variant="inline"
                        message="Slow response times?"
                        className="my-3 pt-3 border-t border-stone-700"
                    />

                    <div className="space-y-6">
                        <div
                            className={`p-4 ${getStatusBgColor(pingResults.status)} border ${
                                pingResults.status === 'Online'
                                    ? 'border-emerald-700'
                                    : pingResults.status === 'Offline'
                                    ? 'border-yellow-700'
                                    : 'border-rose-700'
                            } rounded-lg`}
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className={`text-2xl ${getStatusColor(pingResults.status)}`}>
                                        {pingResults.status === 'Online'
                                            ? '✅'
                                            : pingResults.status === 'Offline'
                                            ? '⚠️'
                                            : '❌'}
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-semibold text-white">Status</h3>
                                        <p className={`text-lg font-bold ${getStatusColor(pingResults.status)}`}>
                                            {pingResults.status}
                                        </p>
                                    </div>
                                </div>
                                {pingResults.ipAddress && (
                                    <div className="text-right">
                                        <div className="text-sm text-stone-400">IP Address</div>
                                        <div className="text-white font-mono">{pingResults.ipAddress}</div>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                            <div className="bg-stone-750 p-4 rounded-lg">
                                <div className="text-sm text-stone-400">Response Time</div>
                                <div className="text-2xl font-bold text-white">
                                    {formatResponseTime(pingResults.responseTime)}
                                </div>
                                <div className="text-xs text-stone-500 mt-1">
                                    {pingResults.responseTime < 100
                                        ? 'Excellent'
                                        : pingResults.responseTime < 300
                                        ? 'Good'
                                        : pingResults.responseTime < 600
                                        ? 'Average'
                                        : 'Slow'}
                                </div>
                            </div>
                            <div className="bg-stone-750 p-4 rounded-lg">
                                <div className="text-sm text-stone-400">Status Code</div>
                                <div className={`text-2xl font-bold ${getStatusCodeColor(pingResults.statusCode)}`}>
                                    {pingResults.statusCode || 'N/A'}
                                </div>
                                <div className="text-xs text-stone-500 mt-1">
                                    {pingResults.statusCode
                                        ? pingResults.statusCode >= 200 && pingResults.statusCode < 300
                                            ? 'Success'
                                            : pingResults.statusCode >= 300 && pingResults.statusCode < 400
                                            ? 'Redirection'
                                            : pingResults.statusCode >= 400 && pingResults.statusCode < 500
                                            ? 'Client Error'
                                            : 'Server Error'
                                        : 'No response'}
                                </div>
                            </div>
                            <div className="bg-stone-750 p-4 rounded-lg">
                                <div className="text-sm text-stone-400">Protocol</div>
                                <div className="text-2xl font-bold text-white">
                                    {pingResults.url.includes(':') && pingResults.url.split(':')[0] === 'https'
                                        ? 'HTTPS'
                                        : 'HTTP'}
                                </div>
                                <div className="text-xs text-stone-500 mt-1">Secure Connection</div>
                            </div>
                            <div className="bg-stone-750 p-4 rounded-lg">
                                <div className="text-sm text-stone-400">Check Time</div>
                                <div className="text-2xl font-bold text-white">
                                    {formatResponseTime(pingResults.responseTime)}
                                </div>
                                <div className="text-xs text-stone-500 mt-1">Total request time</div>
                            </div>
                        </div>

                        {pingResults.error && (
                            <div className="p-4 bg-rose-900/20 border border-rose-700 rounded-lg">
                                <div className="flex items-start gap-2">
                                    <span className="icon-[mdi--alert-circle] text-rose-400 mt-0.5"></span>
                                    <div>
                                        <h4 className="text-lg font-medium text-white mb-1">Error Details</h4>
                                        <p className="text-rose-300">{pingResults.error}</p>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="space-y-4">
                            <h3 className="text-lg font-medium text-white mb-3 flex items-center gap-2">
                                <span className="icon-[mdi--information] text-sky-400"></span>
                                Response Analysis
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="p-3 bg-stone-750 rounded border border-stone-700">
                                    <div className="text-sm text-stone-400 mb-1">Response Time Interpretation</div>
                                    <ul className="text-sm text-stone-300 space-y-1">
                                        <li className="flex items-center gap-2">
                                            <span
                                                className={`w-3 h-3 rounded-full ${
                                                    pingResults.responseTime < 100 ? 'bg-emerald-500' : 'bg-stone-600'
                                                }`}
                                            ></span>
                                            <span>&lt; 100ms: Excellent</span>
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <span
                                                className={`w-3 h-3 rounded-full ${
                                                    pingResults.responseTime >= 100 && pingResults.responseTime < 300
                                                        ? 'bg-emerald-400'
                                                        : 'bg-stone-600'
                                                }`}
                                            ></span>
                                            <span>100-300ms: Good</span>
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <span
                                                className={`w-3 h-3 rounded-full ${
                                                    pingResults.responseTime >= 300 && pingResults.responseTime < 600
                                                        ? 'bg-yellow-400'
                                                        : 'bg-stone-600'
                                                }`}
                                            ></span>
                                            <span>300-600ms: Average</span>
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <span
                                                className={`w-3 h-3 rounded-full ${
                                                    pingResults.responseTime >= 600 ? 'bg-rose-400' : 'bg-stone-600'
                                                }`}
                                            ></span>
                                            <span>&gt; 600ms: Slow</span>
                                        </li>
                                    </ul>
                                </div>
                                <div className="p-3 bg-stone-750 rounded border border-stone-700">
                                    <div className="text-sm text-stone-400 mb-1">Status Code Guide</div>
                                    <ul className="text-sm text-stone-300 space-y-1">
                                        <li className="flex items-center gap-2">
                                            <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
                                            <span>2xx: Success</span>
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <span className="w-3 h-3 rounded-full bg-sky-500"></span>
                                            <span>3xx: Redirection</span>
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <span className="w-3 h-3 rounded-full bg-yellow-500"></span>
                                            <span>4xx: Client Error</span>
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <span className="w-3 h-3 rounded-full bg-rose-500"></span>
                                            <span>5xx: Server Error</span>
                                        </li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            ) : null}
        </div>
    );
}
