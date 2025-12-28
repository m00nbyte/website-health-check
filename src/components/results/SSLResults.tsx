// src/components/results/SSLResults.tsx

import moment from 'moment';
import { useState } from 'react';

import CTABanner from '@/components/CTABanner';
import type { SSLResult } from '@/types';

export default function SSLResults({ sslResults, sslError }: { sslResults: SSLResult | null; sslError: string | null }) {
    const [isExpanded, setIsExpanded] = useState(true);

    const getCertificateStatusColor = (daysRemaining: number) => {
        if (daysRemaining > 30) return 'text-emerald-400';
        if (daysRemaining > 7) return 'text-yellow-400';
        return 'text-rose-400';
    };

    return (
        <div className="bg-stone-800 border border-stone-700 rounded-lg p-4 mb-6">
            <div className={`flex items-center justify-between ${isExpanded ? 'mb-4' : ''}`}>
                <div className="flex items-center gap-3">
                    <h2 className="flex items-center gap-2 text-xl font-semibold text-white">
                        <span className="icon-[mdi--lock] text-emerald-400 mr-2"></span>
                        <span>SSL Certificate</span>
                    </h2>
                </div>
                {!sslError && (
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

            {sslError ? (
                <div className="mt-3 p-3 bg-rose-900/30 border border-rose-700 rounded">
                    <div className="flex items-center gap-3 text-rose-300">
                        <span className="icon-[mdi--alert-circle] mt-0.5"></span>
                        <div className="flex-1">
                            <p>{sslError}</p>
                            <CTABanner
                                variant="error"
                                message="Having trouble with this test?"
                                className="my-3 pt-3 border-t border-stone-700"
                            />
                        </div>
                    </div>
                </div>
            ) : sslResults && isExpanded ? (
                <>
                    <CTABanner
                        variant="inline"
                        message="SSL certificate issues?"
                        className="my-3 pt-3 border-t border-stone-700"
                    />

                    <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                            <div className="bg-stone-750 p-4 rounded-lg">
                                <div className="text-sm text-stone-400">Certificate Status</div>
                                <div
                                    className={`text-2xl font-bold ${
                                        sslResults.isValid ? 'text-emerald-400' : 'text-rose-400'
                                    }`}
                                >
                                    {sslResults.isValid ? 'Valid ✓' : 'Invalid ✗'}
                                </div>
                            </div>
                            <div className="bg-stone-750 p-4 rounded-lg">
                                <div className="text-sm text-stone-400">Days Remaining</div>
                                <div className={`text-2xl font-bold ${getCertificateStatusColor(sslResults.daysRemaining)}`}>
                                    {sslResults.daysRemaining}
                                </div>
                            </div>
                            <div className="bg-stone-750 p-4 rounded-lg">
                                <div className="text-sm text-stone-400">Protocol</div>
                                <div className="text-2xl font-bold text-white">{sslResults.details.protocol}</div>
                            </div>
                            <div className="bg-stone-750 p-4 rounded-lg">
                                <div className="text-sm text-stone-400">Key Size</div>
                                <div className="text-2xl font-bold text-white">{sslResults.details.keySize} bits</div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <h3 className="text-lg font-medium text-white mb-3 flex items-center gap-2">
                                    <span className="icon-[mdi--certificate] text-emerald-400"></span>
                                    Certificate Details
                                </h3>
                                <div className="space-y-3">
                                    <div className="p-3 bg-stone-750 rounded border border-stone-700">
                                        <div className="text-sm text-stone-400 mb-1">Valid From</div>
                                        <div className="text-white font-medium">
                                            {moment(sslResults.details.validFrom).format('D. MMMM YYYY HH:mm')}
                                        </div>
                                    </div>
                                    <div className="p-3 bg-stone-750 rounded border border-stone-700">
                                        <div className="text-sm text-stone-400 mb-1">Valid To</div>
                                        <div className="text-white font-medium">
                                            {moment(sslResults.details.validTo).format('D. MMMM YYYY HH:mm')}
                                        </div>
                                    </div>
                                    <div className="p-3 bg-stone-750 rounded border border-stone-700">
                                        <div className="text-sm text-stone-400 mb-1">Serial Number</div>
                                        <code className="text-yellow-300 break-all">{sslResults.details.serialNumber}</code>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <h3 className="text-lg font-medium text-white mb-3 flex items-center gap-2">
                                    <span className="icon-[mdi--key] text-sky-400"></span>
                                    Subject & Issuer
                                </h3>
                                <div className="space-y-3">
                                    <div className="p-3 bg-stone-750 rounded border border-stone-700">
                                        <div className="text-sm text-stone-400 mb-1">Common Name (CN)</div>
                                        <div className="text-white font-medium">{sslResults.details.subject.CN || 'N/A'}</div>
                                    </div>
                                    <div className="p-3 bg-stone-750 rounded border border-stone-700">
                                        <div className="text-sm text-stone-400 mb-1">Organization (O)</div>
                                        <div className="text-white font-medium">{sslResults.details.subject.O || 'N/A'}</div>
                                    </div>
                                    <div className="p-3 bg-stone-750 rounded border border-stone-700">
                                        <div className="text-sm text-stone-400 mb-1">Issuer</div>
                                        <div className="text-white font-medium">
                                            {sslResults.details.issuer.O || sslResults.details.issuer.CN || 'Unknown'}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {sslResults.details.san.length > 0 && (
                            <div className="space-y-4">
                                <h3 className="text-lg font-medium text-white mb-3 flex items-center gap-2">
                                    <span className="icon-[mdi--earth] text-cyan-400"></span>
                                    Subject Alternative Names (SAN)
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                    {sslResults.details.san.map((san, index) => (
                                        <div key={index} className="p-3 bg-stone-750 rounded border border-stone-700">
                                            <code className="text-cyan-300">{san}</code>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="space-y-4">
                            <h3 className="text-lg font-medium text-white mb-3 flex items-center gap-2">
                                <span className="icon-[mdi--fingerprint] text-purple-400"></span>
                                Fingerprints & Security
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div className="p-3 bg-stone-750 rounded border border-stone-700">
                                    <div className="text-sm text-stone-400 mb-1">SHA-1 Fingerprint</div>
                                    <code className="text-emerald-300 text-sm break-all">{sslResults.details.fingerprint}</code>
                                </div>
                                <div className="p-3 bg-stone-750 rounded border border-stone-700">
                                    <div className="text-sm text-stone-400 mb-1">SHA-256 Fingerprint</div>
                                    <code className="text-sky-300 text-sm break-all">{sslResults.details.fingerprint256}</code>
                                </div>
                            </div>
                            <div className="p-3 bg-stone-750 rounded border border-stone-700">
                                <div className="text-sm text-stone-400 mb-1">Cipher Suite</div>
                                <div className="text-white font-medium">{sslResults.details.cipher}</div>
                            </div>
                        </div>
                    </div>
                </>
            ) : null}
        </div>
    );
}
