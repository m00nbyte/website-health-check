// src/components/results/HeaderResults.tsx

import { useState } from 'react';

import CTABanner from '@/components/CTABanner';
import type { HTTPHeadersResult } from '@/types';

interface HeadersResultsProps {
    httpHeadersResults: HTTPHeadersResult | null;
    httpHeadersError: string | null;
}

export default function HeadersResults({ httpHeadersResults, httpHeadersError }: HeadersResultsProps) {
    const [isExpanded, setIsExpanded] = useState(true);

    const getCategoryColor = (category: string) => {
        switch (category) {
            case 'security':
                return 'text-rose-400';
            case 'caching':
                return 'text-sky-400';
            case 'performance':
                return 'text-emerald-400';
            case 'server':
                return 'text-yellow-400';
            case 'content':
                return 'text-purple-400';
            default:
                return 'text-gray-400';
        }
    };

    const getCategoryBgColor = (category: string) => {
        switch (category) {
            case 'security':
                return 'bg-rose-900/20';
            case 'caching':
                return 'bg-sky-900/20';
            case 'performance':
                return 'bg-emerald-900/20';
            case 'server':
                return 'bg-yellow-900/20';
            case 'content':
                return 'bg-purple-900/20';
            default:
                return 'bg-gray-900/20';
        }
    };

    const getCategoryIcon = (category: string) => {
        switch (category) {
            case 'security':
                return 'icon-[mdi--shield]';
            case 'caching':
                return 'icon-[mdi--cached]';
            case 'performance':
                return 'icon-[mdi--speedometer]';
            case 'server':
                return 'icon-[mdi--server]';
            case 'content':
                return 'icon-[mdi--file-document]';
            default:
                return 'icon-[mdi--dots-horizontal]';
        }
    };

    return (
        <div className="bg-stone-800 border border-stone-700 rounded-lg p-4 mb-6">
            <div className={`flex items-center justify-between ${isExpanded ? 'mb-4' : ''}`}>
                <div className="flex items-center gap-3">
                    <h2 className="flex items-center gap-2 text-xl font-semibold text-white">
                        <span className="icon-[octicon--north-star-16] text-emerald-400 mr-2"></span>
                        <span>HTTP Headers</span>
                    </h2>
                </div>
                {!httpHeadersError && (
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

            {httpHeadersError ? (
                <div className="mt-3 p-3 bg-rose-900/30 border border-rose-700 rounded">
                    <div className="flex items-center gap-3 text-rose-300">
                        <span className="icon-[mdi--alert-circle] mt-0.5"></span>
                        <div className="flex-1">
                            <p>{httpHeadersError}</p>
                            <CTABanner
                                variant="error"
                                message="Having trouble with this test?"
                                className="my-3 pt-3 border-t border-stone-700"
                            />
                        </div>
                    </div>
                </div>
            ) : httpHeadersResults && isExpanded ? (
                <>
                    <CTABanner
                        variant="inline"
                        message="Headers configuration complex?"
                        className="my-3 pt-3 border-t border-stone-700"
                    />

                    <div className="space-y-6">
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
                            {[
                                { id: 'security', label: 'Security', count: httpHeadersResults.categories.security.length },
                                { id: 'caching', label: 'Caching', count: httpHeadersResults.categories.caching.length },
                                {
                                    id: 'performance',
                                    label: 'Performance',
                                    count: httpHeadersResults.categories.performance.length
                                },
                                { id: 'server', label: 'Server', count: httpHeadersResults.categories.server.length },
                                { id: 'content', label: 'Content', count: httpHeadersResults.categories.content.length },
                                { id: 'other', label: 'Other', count: httpHeadersResults.categories.other.length }
                            ].map((category) => (
                                <div
                                    key={category.id}
                                    className={`p-3 rounded-lg border border-stone-600 ${getCategoryBgColor(category.id)}`}
                                >
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className={getCategoryIcon(category.id)}></span>
                                        <span className="font-semibold text-white">{category.label}</span>
                                    </div>
                                    <div className={`text-xl font-bold ${getCategoryColor(category.id)}`}>{category.count}</div>
                                </div>
                            ))}
                        </div>

                        <div className="space-y-4">
                            <h3 className="text-lg font-medium text-white mb-3 flex items-center gap-2">
                                <span className="icon-[mdi--format-list-bulleted] text-cyan-400"></span>
                                All HTTP Headers
                            </h3>
                            <div className="space-y-3">
                                {httpHeadersResults.headers.map((header, index) => (
                                    <div
                                        key={index}
                                        className={`p-4 rounded-lg border border-stone-600 ${getCategoryBgColor(
                                            header.category
                                        )}`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className={`p-2 rounded ${getCategoryBgColor(header.category)}`}>
                                                <span
                                                    className={`${getCategoryIcon(header.category)} ${getCategoryColor(
                                                        header.category
                                                    )}`}
                                                ></span>
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center justify-between mb-1">
                                                    <div className={`font-semibold ${getCategoryColor(header.category)}`}>
                                                        {header.name}
                                                    </div>
                                                    <span
                                                        className={`text-xs px-2 py-1 rounded ${getCategoryBgColor(
                                                            header.category
                                                        )} ${getCategoryColor(header.category)}`}
                                                    >
                                                        {header.category}
                                                    </span>
                                                </div>
                                                <div className="text-sm text-stone-300 break-words font-mono bg-stone-900/50 p-2 rounded mt-1">
                                                    {header.value}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </>
            ) : null}
        </div>
    );
}
