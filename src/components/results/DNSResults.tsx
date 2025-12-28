// src/components/results/DNSResults.tsx

import saveAs from 'file-saver';
import { useState } from 'react';

import CTABanner from '@/components/CTABanner';
import MermaidDiagram from '@/components/MermaidDiagram';
import type { DNSLookupResult } from '@/types';
import { flattenDNSRecords } from '@/utils/flatten-dns';

interface DnsDumpProps {
    dnsResults: DNSLookupResult | null;
    mermaidCode: string;
    dnsError: string | null;
}

export default function DnsDump({ dnsResults, mermaidCode, dnsError }: DnsDumpProps) {
    const [isExpanded, setIsExpanded] = useState(true);

    const exportToCSV = (results: DNSLookupResult) => {
        if (!results) return;

        const records = flattenDNSRecords(results);
        const csvContent = [
            ['Type', 'Name', 'Value', 'TTL', 'Priority', 'Timestamp'],
            ...records.map((record) => [
                record.type,
                record.name,
                `"${record.value.replace(/"/g, '""')}"`,
                record.ttl || '',
                record.priority || ''
            ])
        ]
            .map((row) => row.join(','))
            .join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        saveAs(blob, `dns-dump-${results.host}-${new Date().toISOString().split('T')[0]}.csv`);
    };

    return (
        <>
            <div className="bg-stone-800 border border-stone-700 rounded-lg p-4 mb-6">
                <div className={`flex items-center justify-between ${isExpanded ? 'mb-4' : ''}`}>
                    <div className="flex items-center gap-3">
                        <h2 className="flex items-center gap-2 text-xl font-semibold text-white">
                            <span className="icon-[carbon--dns-services] text-emerald-400 mr-2"></span>
                            <span>DNS Dump</span>
                        </h2>
                    </div>
                    {!dnsError && (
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

                {dnsError ? (
                    <div className="mt-3 p-3 bg-rose-900/30 border border-rose-700 rounded">
                        <div className="flex items-center gap-3 text-rose-300">
                            <span className="icon-[mdi--alert-circle] mt-0.5"></span>
                            <div className="flex-1">
                                <p>{dnsError}</p>
                                <CTABanner
                                    variant="error"
                                    message="Having trouble with this test?"
                                    className="my-3 pt-3 border-t border-stone-700"
                                />
                            </div>
                        </div>
                    </div>
                ) : dnsResults && isExpanded ? (
                    <>
                        <CTABanner
                            variant="inline"
                            message="DNS configuration confusing?"
                            className="my-3 pt-3 border-t border-stone-700"
                        />

                        <div className="mb-8 bg-stone-900 border border-stone-700 rounded-lg p-4">
                            <div className="flex items-center justify-between mb-3">
                                <h3 className="text-lg font-medium text-white">DNS Structure</h3>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => exportToCSV(dnsResults)}
                                        className="pl-2 pr-3 py-1 text-sm bg-stone-700 hover:bg-stone-600 rounded flex items-center gap-2 cursor-pointer"
                                    >
                                        <span className="icon-[mdi--file-delimited] text-xs"></span>
                                        Export CSV
                                    </button>
                                    <button
                                        onClick={() => {
                                            const blob = new Blob([mermaidCode], { type: 'text/plain' });
                                            saveAs(blob, `dns-diagram-${dnsResults.host}.mmd`);
                                        }}
                                        className="px-3 py-1 text-sm bg-stone-700 hover:bg-stone-600 rounded flex items-center gap-1 cursor-pointer"
                                        title="Download Mermaid file"
                                    >
                                        <span className="icon-[mdi--download] text-xs"></span>
                                        Download (.mmd)
                                    </button>
                                </div>
                            </div>

                            <MermaidDiagram chart={mermaidCode} />
                        </div>

                        <div className="space-y-6">
                            <div className="space-y-4">
                                {dnsResults.records.NS.length > 0 && (
                                    <div>
                                        <h3 className="text-lg font-medium text-white mb-2 flex items-center gap-2">
                                            <span className="text-purple-400">NS</span> Records
                                            <span className="text-sm text-stone-400">({dnsResults.records.NS.length})</span>
                                        </h3>
                                        <div className="grid grid-cols-1 gap-2">
                                            {dnsResults.records.NS.map((ns, index) => (
                                                <div key={index} className="bg-stone-750 p-3 rounded border border-stone-700">
                                                    <code className="text-purple-300">{ns}</code>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {dnsResults.records.A.length > 0 && (
                                    <div>
                                        <h3 className="text-lg font-medium text-white mb-2 flex items-center gap-2">
                                            <span className="text-emerald-400">A</span> Records
                                            <span className="text-sm text-stone-400">({dnsResults.records.A.length})</span>
                                        </h3>
                                        <div className="grid grid-cols-1 gap-2">
                                            {dnsResults.records.A.map((ip, index) => (
                                                <div key={index} className="bg-stone-750 p-3 rounded border border-stone-700">
                                                    <code className="text-emerald-300">{ip}</code>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {dnsResults.records.AAAA.length > 0 && (
                                    <div>
                                        <h3 className="text-lg font-medium text-white mb-2 flex items-center gap-2">
                                            <span className="text-sky-400">AAAA</span> Records
                                            <span className="text-sm text-stone-400">({dnsResults.records.AAAA.length})</span>
                                        </h3>
                                        <div className="grid grid-cols-1 gap-2">
                                            {dnsResults.records.AAAA.map((ip, index) => (
                                                <div key={index} className="bg-stone-750 p-3 rounded border border-stone-700">
                                                    <code className="text-sky-300">{ip}</code>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {dnsResults.records.MX.length > 0 && (
                                    <div>
                                        <h3 className="text-lg font-medium text-white mb-2 flex items-center gap-2">
                                            <span className="text-yellow-400">MX</span> Records
                                            <span className="text-sm text-stone-400">({dnsResults.records.MX.length})</span>
                                        </h3>
                                        <div className="space-y-2">
                                            {dnsResults.records.MX.map((mx, index) => (
                                                <div key={index} className="bg-stone-750 p-3 rounded border border-stone-700">
                                                    <div className="flex justify-between items-center">
                                                        <code className="text-yellow-300">{mx.exchange}</code>
                                                        <span className="text-sm text-stone-400">Priority: {mx.priority}</span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {dnsResults.records.TXT.length > 0 && (
                                    <div>
                                        <h3 className="text-lg font-medium text-white mb-2 flex items-center gap-2">
                                            <span className="text-pink-400">TXT</span> Records
                                            <span className="text-sm text-stone-400">({dnsResults.records.TXT.length})</span>
                                        </h3>
                                        <div className="space-y-2">
                                            {dnsResults.records.TXT.map((txt, index) => (
                                                <div key={index} className="bg-stone-750 p-3 rounded border border-stone-700">
                                                    <code className="text-pink-300 break-all">{txt}</code>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {dnsResults.records.CNAME.length > 0 && (
                                    <div>
                                        <h3 className="text-lg font-medium text-white mb-2 flex items-center gap-2">
                                            <span className="text-cyan-400">CNAME</span> Records
                                            <span className="text-sm text-stone-400">({dnsResults.records.CNAME.length})</span>
                                        </h3>
                                        <div className="grid grid-cols-1 gap-2">
                                            {dnsResults.records.CNAME.map((cname, index) => (
                                                <div key={index} className="bg-stone-750 p-3 rounded border border-stone-700">
                                                    <code className="text-cyan-300">{cname}</code>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {dnsResults.records.SOA && (
                                    <div>
                                        <h3 className="text-lg font-medium text-white mb-2 flex items-center gap-2">
                                            <span className="text-orange-400">SOA</span> Record
                                        </h3>
                                        <div className="bg-stone-750 p-4 rounded border border-stone-700">
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <div className="text-sm text-stone-400">Name Server</div>
                                                    <code className="text-orange-300">{dnsResults.records.SOA.nsname}</code>
                                                </div>
                                                <div>
                                                    <div className="text-sm text-stone-400">Hostmaster</div>
                                                    <code className="text-orange-300">{dnsResults.records.SOA.hostmaster}</code>
                                                </div>
                                                <div>
                                                    <div className="text-sm text-stone-400">Serial</div>
                                                    <code className="text-orange-300">{dnsResults.records.SOA.serial}</code>
                                                </div>
                                                <div>
                                                    <div className="text-sm text-stone-400">Refresh</div>
                                                    <code className="text-orange-300">{dnsResults.records.SOA.refresh}</code>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {dnsResults.records.CAA.length > 0 && (
                                    <div>
                                        <h3 className="text-lg font-medium text-white mb-2 flex items-center gap-2">
                                            <span className="text-indigo-400">CAA</span> Records
                                            <span className="text-sm text-stone-400">({dnsResults.records.CAA.length})</span>
                                        </h3>

                                        <div className="overflow-x-auto">
                                            <table className="min-w-full divide-y divide-stone-700">
                                                <thead>
                                                    <tr className="bg-stone-750">
                                                        <th className="px-4 py-3 text-left text-xs font-medium text-stone-300 uppercase tracking-wider">
                                                            Type
                                                        </th>
                                                        <th className="px-4 py-3 text-left text-xs font-medium text-stone-300 uppercase tracking-wider">
                                                            Host
                                                        </th>
                                                        <th className="px-4 py-3 text-left text-xs font-medium text-stone-300 uppercase tracking-wider">
                                                            TTL
                                                        </th>
                                                        <th className="px-4 py-3 text-left text-xs font-medium text-stone-300 uppercase tracking-wider">
                                                            Flags
                                                        </th>
                                                        <th className="px-4 py-3 text-left text-xs font-medium text-stone-300 uppercase tracking-wider">
                                                            Tag
                                                        </th>
                                                        <th className="px-4 py-3 text-left text-xs font-medium text-stone-300 uppercase tracking-wider">
                                                            Value
                                                        </th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-stone-800">
                                                    {dnsResults.records.CAA.map((caa, index) => (
                                                        <tr key={index} className="hover:bg-stone-750 transition-colors">
                                                            <td className="px-4 py-3 whitespace-nowrap">
                                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-900/30 text-indigo-300">
                                                                    CAA
                                                                </span>
                                                            </td>
                                                            <td className="px-4 py-3 whitespace-nowrap text-sm text-stone-300">
                                                                {dnsResults.host}
                                                            </td>
                                                            <td className="px-4 py-3 whitespace-nowrap text-sm text-stone-300">
                                                                {caa.ttl ? (
                                                                    <span className="font-mono">{caa.ttl}s</span>
                                                                ) : (
                                                                    <span className="text-stone-500">N/A</span>
                                                                )}
                                                            </td>
                                                            <td className="px-4 py-3 whitespace-nowrap">
                                                                <span
                                                                    className={`inline-flex items-center px-2 py-1 rounded text-xs ${
                                                                        caa.critical === 1
                                                                            ? 'bg-rose-900/30 text-rose-300'
                                                                            : 'bg-sky-900/30 text-sky-300'
                                                                    }`}
                                                                >
                                                                    {caa.critical === 1
                                                                        ? 'Critical (128)'
                                                                        : `Non-critical (${caa.critical || 0})`}
                                                                </span>
                                                            </td>
                                                            <td className="px-4 py-3 whitespace-nowrap">
                                                                <span className="text-sm font-medium text-white">
                                                                    {caa.tag || 'unknown'}
                                                                </span>
                                                            </td>
                                                            <td className="px-4 py-3">
                                                                <div className="text-sm">
                                                                    {caa.issue && (
                                                                        <div>
                                                                            <span className="text-stone-400">Issue: </span>
                                                                            <code className="text-emerald-300 break-all">
                                                                                {caa.issue}
                                                                            </code>
                                                                        </div>
                                                                    )}
                                                                    {caa.issuewild && (
                                                                        <div>
                                                                            <span className="text-stone-400">
                                                                                Issue Wildcard:{' '}
                                                                            </span>
                                                                            <code className="text-sky-300 break-all">
                                                                                {caa.issuewild}
                                                                            </code>
                                                                        </div>
                                                                    )}
                                                                    {caa.iodef && (
                                                                        <div>
                                                                            <span className="text-stone-400">IODE: </span>
                                                                            <code className="text-purple-300 break-all">
                                                                                {caa.iodef}
                                                                            </code>
                                                                        </div>
                                                                    )}
                                                                    {caa.contactemail && (
                                                                        <div>
                                                                            <span className="text-stone-400">
                                                                                Contact Email:{' '}
                                                                            </span>
                                                                            <code className="text-yellow-300 break-all">
                                                                                {caa.contactemail}
                                                                            </code>
                                                                        </div>
                                                                    )}
                                                                    {caa.contactphone && (
                                                                        <div>
                                                                            <span className="text-stone-400">
                                                                                Contact Phone:{' '}
                                                                            </span>
                                                                            <code className="text-pink-300 break-all">
                                                                                {caa.contactphone}
                                                                            </code>
                                                                        </div>
                                                                    )}
                                                                    {caa.validationmethods && (
                                                                        <div>
                                                                            <span className="text-stone-400">
                                                                                Validation Methods:{' '}
                                                                            </span>
                                                                            <code className="text-cyan-300 break-all">
                                                                                {caa.validationmethods}
                                                                            </code>
                                                                        </div>
                                                                    )}
                                                                    {caa.value &&
                                                                        !caa.issue &&
                                                                        !caa.issuewild &&
                                                                        !caa.iodef &&
                                                                        !caa.contactemail &&
                                                                        !caa.contactphone &&
                                                                        !caa.validationmethods && (
                                                                            <code className="text-indigo-300 break-all">
                                                                                {caa.value}
                                                                            </code>
                                                                        )}
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </>
                ) : null}
            </div>
        </>
    );
}
