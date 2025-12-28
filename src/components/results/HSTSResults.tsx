// src/components/results/HSTSResults.tsx

import { useState } from 'react';

import CTABanner from '@/components/CTABanner';
import type { HSTSCheckResult } from '@/types';

interface HSTSResultsProps {
    hstsResults: HSTSCheckResult | null;
    hstsError: string | null;
}

export default function HSTSResults({ hstsResults, hstsError }: HSTSResultsProps) {
    const [isExpanded, setIsExpanded] = useState(true);

    const getStatusColor = (status: string) => {
        switch (status.toLowerCase()) {
            case 'preload ready':
            case 'well configured':
                return 'text-emerald-400';
            case 'basic protection':
                return 'text-yellow-400';
            case 'misconfigured':
                return 'text-orange-400';
            case 'not enabled':
                return 'text-rose-400';
            default:
                return 'text-stone-400';
        }
    };

    const getStatusBg = (status: string) => {
        switch (status.toLowerCase()) {
            case 'preload ready':
            case 'well configured':
                return 'bg-emerald-900/30 border-emerald-700';
            case 'basic protection':
                return 'bg-yellow-900/30 border-yellow-700';
            case 'misconfigured':
                return 'bg-orange-900/30 border-orange-700';
            case 'not enabled':
                return 'bg-rose-900/30 border-rose-700';
            default:
                return 'bg-stone-750 border-stone-700';
        }
    };

    const getSecurityLevelColor = (level: string) => {
        switch (level.toLowerCase()) {
            case 'excellent':
                return 'text-emerald-400';
            case 'good':
                return 'text-yellow-400';
            case 'fair':
                return 'text-orange-400';
            case 'poor':
                return 'text-rose-400';
            default:
                return 'text-stone-400';
        }
    };

    const getSecurityLevelBg = (level: string) => {
        switch (level.toLowerCase()) {
            case 'excellent':
                return 'bg-emerald-900/30 border-emerald-700';
            case 'good':
                return 'bg-yellow-900/30 border-yellow-700';
            case 'fair':
                return 'bg-orange-900/30 border-orange-700';
            case 'poor':
                return 'bg-rose-900/30 border-rose-700';
            default:
                return 'bg-stone-750 border-stone-700';
        }
    };

    const getTestColor = (passed: boolean, importance: string) => {
        if (passed) return 'text-emerald-400';
        if (importance === 'high') return 'text-rose-400';
        if (importance === 'medium') return 'text-orange-400';
        return 'text-yellow-400';
    };

    const getTestBg = (passed: boolean, importance: string) => {
        if (passed) return 'bg-emerald-900/20 border-emerald-700/50';
        if (importance === 'high') return 'bg-rose-900/20 border-rose-700/50';
        if (importance === 'medium') return 'bg-orange-900/20 border-orange-700/50';
        return 'bg-yellow-900/20 border-yellow-700/50';
    };

    return (
        <div className="bg-stone-800 border border-stone-700 rounded-lg p-4 mb-6">
            <div className={`flex items-center justify-between ${isExpanded ? 'mb-4' : ''}`}>
                <div className="flex items-center gap-3">
                    <h2 className="flex items-center gap-2 text-xl font-semibold text-white">
                        <span className="icon-[mdi--security] text-emerald-400 mr-2"></span>
                        <span>HSTS Analysis</span>
                    </h2>
                </div>
                {!hstsError && (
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

            {hstsError ? (
                <div className="mt-3 p-3 bg-rose-900/30 border border-rose-700 rounded">
                    <div className="flex items-center gap-3 text-rose-300">
                        <span className="icon-[mdi--alert-circle] mt-0.5"></span>
                        <div className="flex-1">
                            <p>{hstsError}</p>
                            <CTABanner
                                variant="error"
                                message="Having trouble with this test?"
                                className="my-3 pt-3 border-t border-stone-700"
                            />
                        </div>
                    </div>
                </div>
            ) : hstsResults && isExpanded ? (
                <>
                    <CTABanner
                        variant="inline"
                        message="Need help with security headers?"
                        className="my-3 pt-3 border-t border-stone-700"
                    />

                    <div className="space-y-6">
                        <div className={`rounded-lg p-4 ${getStatusBg(hstsResults.hstsInfo.status)}`}>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className={`text-2xl ${getStatusColor(hstsResults.hstsInfo.status)}`}>
                                        {hstsResults.hstsInfo.status === 'Not Enabled' ? (
                                            <span className="icon-[mdi--shield-off]"></span>
                                        ) : hstsResults.hstsInfo.status === 'Preload Ready' ? (
                                            <span className="icon-[mdi--shield-star]"></span>
                                        ) : (
                                            <span className="icon-[mdi--shield-check]"></span>
                                        )}
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold">HSTS: {hstsResults.hstsInfo.status}</h3>
                                        <p className="text-stone-300">
                                            {hstsResults.hstsInfo.present
                                                ? `Strict-Transport-Security header is ${
                                                      hstsResults.hstsInfo.valid
                                                          ? 'properly configured'
                                                          : 'present but may have issues'
                                                  }`
                                                : 'No HSTS header found. Site may be vulnerable to SSL stripping attacks.'}
                                        </p>
                                    </div>
                                </div>
                                <div
                                    className={`px-4 py-2 rounded-full ${getStatusBg(
                                        hstsResults.hstsInfo.status
                                    )} ${getStatusColor(hstsResults.hstsInfo.status)} border`}
                                >
                                    {hstsResults.hstsInfo.status.toUpperCase()}
                                </div>
                            </div>

                            {hstsResults.hstsInfo.headerValue && (
                                <div className="mt-4 p-4 bg-stone-900/50 rounded border border-stone-700">
                                    <div className="text-sm text-stone-400 mb-1">HSTS Header Value</div>
                                    <div className="font-mono text-emerald-300 break-all">
                                        {hstsResults.hstsInfo.headerValue}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="bg-stone-750 p-5 rounded-lg">
                                <div className="text-sm text-stone-400 mb-2">Overall Security Score</div>
                                <div className="text-3xl font-bold text-white mb-2">{hstsResults.scores.overallScore}%</div>
                                <div className="w-full bg-stone-700 h-3 rounded-full">
                                    <div
                                        className="h-full bg-gradient-to-r from-emerald-500 to-yellow-500 rounded-full"
                                        style={{ width: `${hstsResults.scores.overallScore}%` }}
                                    ></div>
                                </div>
                                <div className="text-xs text-stone-400 mt-2">
                                    {hstsResults.scores.passedTests} of {hstsResults.scores.totalTests} tests passed
                                </div>
                            </div>
                            <div className={`p-5 rounded-lg ${getSecurityLevelBg(hstsResults.analysis.securityLevel)}`}>
                                <div className="text-sm text-stone-400 mb-2">Security Level</div>
                                <div
                                    className={`text-3xl font-bold ${getSecurityLevelColor(
                                        hstsResults.analysis.securityLevel
                                    )}`}
                                >
                                    {hstsResults.analysis.securityLevel}
                                </div>
                                <div className="text-sm text-stone-300 mt-2">
                                    {hstsResults.analysis.securityLevel === 'Excellent'
                                        ? 'Excellent HSTS configuration'
                                        : 'Consider improving HSTS settings'}
                                </div>
                            </div>
                            <div className="bg-stone-750 p-5 rounded-lg">
                                <div className="text-sm text-stone-400 mb-2">High Priority Score</div>
                                <div className="text-3xl font-bold text-white mb-2">
                                    {hstsResults.scores.highPriorityScore}%
                                </div>
                                <div className="w-full bg-stone-700 h-3 rounded-full">
                                    <div
                                        className="h-full bg-gradient-to-r from-rose-500 to-orange-500 rounded-full"
                                        style={{ width: `${hstsResults.scores.highPriorityScore}%` }}
                                    ></div>
                                </div>
                                <div className="text-xs text-stone-400 mt-2">
                                    {hstsResults.scores.passedHighTests} of {hstsResults.scores.totalHighTests} critical tests
                                    passed
                                </div>
                            </div>
                        </div>

                        <div className="bg-stone-750 border border-stone-700 rounded-lg p-5">
                            <h3 className="text-lg font-semibold text-white mb-4">HSTS Configuration Details</h3>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <div className="p-4 rounded bg-stone-800">
                                    <div className="text-sm text-stone-400 mb-1">Max-Age</div>
                                    <div
                                        className={`text-xl font-bold ${
                                            hstsResults.hstsInfo.maxAge >= 31536000 ? 'text-emerald-400' : 'text-yellow-400'
                                        }`}
                                    >
                                        {hstsResults.hstsInfo.maxAgeHuman}
                                    </div>
                                    <div className="text-xs text-stone-400 mt-1">
                                        {hstsResults.hstsInfo.maxAge >= 31536000
                                            ? '✓ Meets 1-year requirement'
                                            : 'Should be at least 1 year'}
                                    </div>
                                </div>
                                <div
                                    className={`p-4 rounded ${
                                        hstsResults.hstsInfo.includesSubdomains
                                            ? 'bg-emerald-900/20 border border-emerald-700'
                                            : 'bg-yellow-900/20 border border-yellow-700'
                                    }`}
                                >
                                    <div className="text-sm text-stone-400 mb-1">IncludeSubDomains</div>
                                    <div
                                        className={`text-xl font-bold ${
                                            hstsResults.hstsInfo.includesSubdomains ? 'text-emerald-400' : 'text-yellow-400'
                                        }`}
                                    >
                                        {hstsResults.hstsInfo.includesSubdomains ? 'Yes' : 'No'}
                                    </div>
                                    <div className="text-xs text-stone-400 mt-1">
                                        {hstsResults.hstsInfo.includesSubdomains
                                            ? '✓ Protects all subdomains'
                                            : 'Does not protect subdomains'}
                                    </div>
                                </div>
                                <div
                                    className={`p-4 rounded ${
                                        hstsResults.hstsInfo.preload
                                            ? 'bg-emerald-900/20 border border-emerald-700'
                                            : 'bg-sky-900/20 border border-sky-700'
                                    }`}
                                >
                                    <div className="text-sm text-stone-400 mb-1">Preload Directive</div>
                                    <div
                                        className={`text-xl font-bold ${
                                            hstsResults.hstsInfo.preload ? 'text-emerald-400' : 'text-sky-400'
                                        }`}
                                    >
                                        {hstsResults.hstsInfo.preload ? 'Yes' : 'No'}
                                    </div>
                                    <div className="text-xs text-stone-400 mt-1">
                                        {hstsResults.hstsInfo.preload
                                            ? '✓ Included in preload list'
                                            : 'Not submitted for preloading'}
                                    </div>
                                </div>
                                <div className="p-4 rounded bg-stone-800">
                                    <div className="text-sm text-stone-400 mb-1">Preload Eligible</div>
                                    <div
                                        className={`text-xl font-bold ${
                                            hstsResults.analysis.preloadEligible ? 'text-emerald-400' : 'text-yellow-400'
                                        }`}
                                    >
                                        {hstsResults.analysis.preloadEligible ? 'Yes' : 'No'}
                                    </div>
                                    <div className="text-xs text-stone-400 mt-1">
                                        {hstsResults.analysis.preloadEligible
                                            ? '✓ Meets preload requirements'
                                            : 'Does not meet all requirements'}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {hstsResults.securityTests && hstsResults.securityTests.length > 0 && (
                            <div className="bg-stone-750 border border-stone-700 rounded-lg p-5">
                                <h3 className="text-lg font-semibold text-white mb-4">Security Tests</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {hstsResults.securityTests.map((test, index) => (
                                        <div
                                            key={index}
                                            className={`p-4 rounded border ${getTestBg(test.passed, test.importance)}`}
                                        >
                                            <div className="flex items-start gap-3">
                                                <span
                                                    className={`text-xl mt-0.5 ${getTestColor(test.passed, test.importance)}`}
                                                >
                                                    {test.passed ? '✓' : '✗'}
                                                </span>
                                                <div className="flex-1">
                                                    <div className="flex items-center justify-between mb-2">
                                                        <div className="font-medium text-white">{test.name}</div>
                                                        <span
                                                            className={`text-xs px-2 py-1 rounded-full ${
                                                                test.importance === 'high'
                                                                    ? 'bg-rose-900/40 text-rose-300'
                                                                    : test.importance === 'medium'
                                                                    ? 'bg-yellow-900/40 text-yellow-300'
                                                                    : 'bg-sky-900/40 text-sky-300'
                                                            }`}
                                                        >
                                                            {test.importance.toUpperCase()}
                                                        </span>
                                                    </div>
                                                    <div className="text-sm text-stone-300">{test.description}</div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </>
            ) : null}
        </div>
    );
}
