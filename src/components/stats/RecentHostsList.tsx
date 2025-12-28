// src/components/stats/RecentHostsList.tsx

'use client';

import Image from 'next/image';
import { useState } from 'react';

import { RecentHost } from '@/types';

interface RecentHostsListProps {
    loading: boolean;
    recentHosts: RecentHost[];
}

export default function RecentHostsList({ loading, recentHosts }: RecentHostsListProps) {
    return (
        <div className="bg-stone-800 border border-stone-700 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-stone-700">
                <div className="flex items-center gap-2">
                    <div className="flex items-center gap-3">
                        <h2 className="flex items-center gap-2 text-xl font-semibold text-white">
                            <span className="icon-[mdi--history] text-emerald-400 mr-2"></span>
                            <span>Recent Analyses</span>
                        </h2>
                    </div>
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center items-center h-32">
                    <div className="flex items-center gap-2 text-emerald-400">
                        <span className="icon-[gg--spinner] animate-spin"></span>
                        Loading recent analyses...
                    </div>
                </div>
            ) : (
                <>
                    {recentHosts.length === 0 ? (
                        <div className="text-center py-8 text-stone-400">
                            <p>No hosts analyzed yet</p>
                            <p className="text-sm mt-2">Be the first to analyze a website!</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                            {recentHosts.map((hostData, index) => (
                                <RecentHostItem key={`${hostData.host}-${index}`} hostData={hostData} />
                            ))}
                        </div>
                    )}
                </>
            )}
        </div>
    );
}

function RecentHostItem({ hostData }: { hostData: RecentHost }) {
    const [faviconError, setFaviconError] = useState(false);

    return (
        <div className="flex items-center gap-2 rounded-lg">
            <div className="relative flex-shrink-0">
                <div className="w-4 h-4 flex items-center justify-center">
                    {!faviconError ? (
                        <Image
                            src={`https://www.google.com/s2/favicons?domain=${hostData.host}&sz=32`}
                            alt={`${hostData.host} favicon`}
                            width={16}
                            height={16}
                            className="w-4 h-4"
                            onError={() => setFaviconError(true)}
                        />
                    ) : (
                        <span className="icon-[mdi--earth] text-lg text-stone-400"></span>
                    )}
                </div>
            </div>
            <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                    <span className="text-sm truncate pr-2">{hostData.host}</span>
                </div>
            </div>
        </div>
    );
}
