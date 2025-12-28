// src/components/results/HTTP2Results.tsx

import { useState } from 'react';

import CTABanner from '@/components/CTABanner';
import type { HTTP2Result } from '@/types';

interface HTTP2ResultsProps {
    http2Results: HTTP2Result | null;
    http2Error: string | null;
}

export default function HTTP2Results({ http2Results, http2Error }: HTTP2ResultsProps) {
    const [isExpanded, setIsExpanded] = useState(true);

    const getProtocolColor = (supportsHTTP2: boolean, supportsHTTP3: boolean) => {
        if (supportsHTTP3) return 'text-purple-400';
        if (supportsHTTP2) return 'text-emerald-400';
        return 'text-yellow-400';
    };

    const getProtocolBgColor = (supportsHTTP2: boolean, supportsHTTP3: boolean) => {
        if (supportsHTTP3) return 'bg-purple-900/30';
        if (supportsHTTP2) return 'bg-emerald-900/30';
        return 'bg-yellow-900/30';
    };

    const getProtocolBorderColor = (supportsHTTP2: boolean, supportsHTTP3: boolean) => {
        if (supportsHTTP3) return 'border-purple-700';
        if (supportsHTTP2) return 'border-emerald-700';
        return 'border-yellow-700';
    };

    const getProtocolIcon = (supportsHTTP2: boolean, supportsHTTP3: boolean) => {
        if (supportsHTTP3) return '🚀';
        if (supportsHTTP2) return '⚡';
        return '🐌';
    };

    const getProtocolName = (protocol: string, supportsHTTP2: boolean, supportsHTTP3: boolean) => {
        if (supportsHTTP3) return 'HTTP/3 (QUIC)';
        if (supportsHTTP2) return 'HTTP/2';
        return protocol;
    };

    const getStatusCodeColor = (statusCode?: number) => {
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
                        <span className="icon-[fa7-solid--satellite] text-emerald-400 mr-2"></span>
                        <span>HTTP/2 Check</span>
                    </h2>
                </div>
                {!http2Error && (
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

            {http2Error ? (
                <div className="mt-3 p-3 bg-rose-900/30 border border-rose-700 rounded">
                    <div className="flex items-center gap-3 text-rose-300">
                        <span className="icon-[mdi--alert-circle] mt-0.5"></span>
                        <div className="flex-1">
                            <p>{http2Error}</p>
                            <CTABanner
                                variant="error"
                                message="Having trouble with this test?"
                                className="my-3 pt-3 border-t border-stone-700"
                            />
                        </div>
                    </div>
                </div>
            ) : http2Results && isExpanded ? (
                <>
                    <CTABanner variant="inline" message="HTTP/2 not working?" className="my-3 pt-3 border-t border-stone-700" />

                    <div className="space-y-6">
                        {http2Results.status === 'Error' ? (
                            <div className="p-6 bg-rose-900/20 border border-rose-700 rounded-lg">
                                <div className="flex items-center gap-3">
                                    <span className="icon-[mdi--alert-circle] text-rose-400 text-2xl"></span>
                                    <div>
                                        <h3 className="text-lg font-semibold text-white mb-1">Check Failed</h3>
                                        <p className="text-rose-300">{http2Results.error || 'Unknown error occurred'}</p>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                <div
                                    className={`p-4 ${getProtocolBgColor(
                                        http2Results.supportsHTTP2,
                                        http2Results.supportsHTTP3
                                    )} border ${getProtocolBorderColor(
                                        http2Results.supportsHTTP2,
                                        http2Results.supportsHTTP3
                                    )} rounded-lg`}
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <div className="text-2xl">
                                                {getProtocolIcon(http2Results.supportsHTTP2, http2Results.supportsHTTP3)}
                                            </div>
                                            <div>
                                                <h3 className="text-xl font-semibold text-white">Protocol Detection</h3>
                                                <div className="flex items-baseline gap-2">
                                                    <span
                                                        className={`text-lg font-bold ${getProtocolColor(
                                                            http2Results.supportsHTTP2,
                                                            http2Results.supportsHTTP3
                                                        )}`}
                                                    >
                                                        {getProtocolName(
                                                            http2Results.protocol,
                                                            http2Results.supportsHTTP2,
                                                            http2Results.supportsHTTP3
                                                        )}
                                                    </span>
                                                    {http2Results.alpnProtocol && (
                                                        <span className="text-lg text-stone-300">
                                                            (via {http2Results.alpnProtocol})
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-sm text-stone-400">HTTP Status</div>
                                            <div
                                                className={`text-2xl font-bold ${getStatusCodeColor(http2Results.statusCode)}`}
                                            >
                                                {http2Results.statusCode || 'N/A'}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                                    <div className="bg-stone-750 p-4 rounded-lg">
                                        <div className="text-sm text-stone-400">HTTP/2 Support</div>
                                        <div
                                            className={`text-xl font-bold ${
                                                http2Results.supportsHTTP2 ? 'text-emerald-400' : 'text-rose-400'
                                            }`}
                                        >
                                            {http2Results.supportsHTTP2 ? '✅ Supported' : '❌ Not Supported'}
                                        </div>
                                        <div className="text-xs text-stone-500 mt-1">Binary protocol, multiplexing</div>
                                    </div>
                                    <div className="bg-stone-750 p-4 rounded-lg">
                                        <div className="text-sm text-stone-400">HTTP/3 Support</div>
                                        <div
                                            className={`text-xl font-bold ${
                                                http2Results.supportsHTTP3 ? 'text-purple-400' : 'text-gray-400'
                                            }`}
                                        >
                                            {http2Results.supportsHTTP3 ? '🚀 Supported' : '❌ Not Detected'}
                                        </div>
                                        <div className="text-xs text-stone-500 mt-1">QUIC protocol, UDP-based</div>
                                    </div>
                                    <div className="bg-stone-750 p-4 rounded-lg">
                                        <div className="text-sm text-stone-400">HTTPS</div>
                                        <div
                                            className={`text-xl font-bold ${
                                                http2Results.supportsHTTPS ? 'text-emerald-400' : 'text-rose-400'
                                            }`}
                                        >
                                            {http2Results.supportsHTTPS ? '🔒 Enabled' : '⚠️ HTTP Only'}
                                        </div>
                                        <div className="text-xs text-stone-500 mt-1">Secure connection</div>
                                    </div>
                                    <div className="bg-stone-750 p-4 rounded-lg">
                                        <div className="text-sm text-stone-400">HTTP Version</div>
                                        <div className="text-xl font-bold text-white">{http2Results.httpVersion || 'N/A'}</div>
                                        <div className="text-xs text-stone-500 mt-1">Detected version</div>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <h3 className="text-lg font-medium text-white mb-3 flex items-center gap-2">
                                        <span className="icon-[mdi--chart-bar] text-purple-400"></span>
                                        HTTP Protocol Comparison
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div className="p-4 bg-stone-750 rounded-lg border border-stone-700">
                                            <div className="flex items-center gap-2 mb-2">
                                                <span className="text-xl">🐌</span>
                                                <span className="font-semibold text-white">HTTP/1.1</span>
                                            </div>
                                            <ul className="text-sm text-stone-300 space-y-1">
                                                <li className="flex items-start gap-1">
                                                    <span className="icon-[mdi--close] text-rose-400 mt-0.5"></span>
                                                    <span>Text-based protocol</span>
                                                </li>
                                                <li className="flex items-start gap-1">
                                                    <span className="icon-[mdi--close] text-rose-400 mt-0.5"></span>
                                                    <span>No multiplexing</span>
                                                </li>
                                                <li className="flex items-start gap-1">
                                                    <span className="icon-[mdi--close] text-rose-400 mt-0.5"></span>
                                                    <span>No header compression</span>
                                                </li>
                                                <li className="flex items-start gap-1">
                                                    <span className="icon-[mdi--check] text-emerald-400 mt-0.5"></span>
                                                    <span>Widely supported</span>
                                                </li>
                                            </ul>
                                        </div>
                                        <div className="p-4 bg-stone-750 rounded-lg border border-stone-700">
                                            <div className="flex items-center gap-2 mb-2">
                                                <span className="text-xl">⚡</span>
                                                <span className="font-semibold text-white">HTTP/2</span>
                                            </div>
                                            <ul className="text-sm text-stone-300 space-y-1">
                                                <li className="flex items-start gap-1">
                                                    <span className="icon-[mdi--check] text-emerald-400 mt-0.5"></span>
                                                    <span>Binary protocol</span>
                                                </li>
                                                <li className="flex items-start gap-1">
                                                    <span className="icon-[mdi--check] text-emerald-400 mt-0.5"></span>
                                                    <span>Request multiplexing</span>
                                                </li>
                                                <li className="flex items-start gap-1">
                                                    <span className="icon-[mdi--check] text-emerald-400 mt-0.5"></span>
                                                    <span>Header compression (HPACK)</span>
                                                </li>
                                                <li className="flex items-start gap-1">
                                                    <span className="icon-[mdi--check] text-emerald-400 mt-0.5"></span>
                                                    <span>Server push support</span>
                                                </li>
                                            </ul>
                                        </div>
                                        <div className="p-4 bg-stone-750 rounded-lg border border-stone-700">
                                            <div className="flex items-center gap-2 mb-2">
                                                <span className="text-xl">🚀</span>
                                                <span className="font-semibold text-white">HTTP/3</span>
                                            </div>
                                            <ul className="text-sm text-stone-300 space-y-1">
                                                <li className="flex items-start gap-1">
                                                    <span className="icon-[mdi--check] text-purple-400 mt-0.5"></span>
                                                    <span>QUIC protocol (UDP-based)</span>
                                                </li>
                                                <li className="flex items-start gap-1">
                                                    <span className="icon-[mdi--check] text-purple-400 mt-0.5"></span>
                                                    <span>Improved multiplexing</span>
                                                </li>
                                                <li className="flex items-start gap-1">
                                                    <span className="icon-[mdi--check] text-purple-400 mt-0.5"></span>
                                                    <span>Zero-RTT connection setup</span>
                                                </li>
                                                <li className="flex items-start gap-1">
                                                    <span className="icon-[mdi--check] text-purple-400 mt-0.5"></span>
                                                    <span>Better mobile performance</span>
                                                </li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </>
            ) : null}
        </div>
    );
}
