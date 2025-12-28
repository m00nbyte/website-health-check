// src/components/cta/CTABanner.tsx

'use client';

import Link from 'next/link';

interface CTABannerProps {
    variant?: 'small' | 'large' | 'inline' | 'error' | 'service' | 'float';
    message?: string;
    className?: string;
}

export default function CTABanner({ variant = 'small', message, className = '' }: CTABannerProps) {
    const baseMessage = 'Need help interpreting results or fixing issues?';
    const displayMessage = message || baseMessage;
    const contactUrl = 'https://moonbyte.at/';

    if (variant === 'inline') {
        return (
            <div className={`text-sm text-stone-400 ${className}`}>
                <span>{displayMessage} </span>
                <Link
                    href={contactUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-emerald-400 hover:text-emerald-300 font-medium transition-colors inline-flex items-center gap-1"
                >
                    Get professional assistance
                    <span className="icon-[mdi--arrow-right] text-xs"></span>
                </Link>
            </div>
        );
    }

    if (variant === 'error') {
        return (
            <div className="mt-2 pt-2 border-t border-rose-800">
                <p className="flex flex-col text-sm text-stone-300">
                    <span>{displayMessage}</span>
                    <Link
                        href={contactUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-emerald-400 hover:text-emerald-300 font-medium transition-colors inline-flex items-center gap-1"
                    >
                        Get troubleshooting help
                        <span className="icon-[mdi--arrow-right] text-xs"></span>
                    </Link>
                </p>
            </div>
        );
    }

    if (variant === 'service') {
        return (
            <div className="bg-stone-800/50 border border-stone-700 rounded-lg p-4">
                <div className="flex items-center gap-4">
                    <span className="icon-[mdi--lightbulb-on] text-emerald-500 text-lg"></span>
                    <div>
                        <p className="flex flex-col text-stone-300">
                            {displayMessage}
                            <a
                                href={contactUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm text-emerald-400 hover:text-emerald-300 font-medium transition-colors inline-flex items-center gap-1"
                            >
                                Get website audit recommendations
                                <span className="icon-[mdi--arrow-right] text-xs"></span>
                            </a>
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    if (variant === 'small') {
        return (
            <div className={`bg-stone-900/50 border border-stone-700 rounded-lg p-4 ${className}`}>
                <div className="flex items-center gap-3">
                    <span className="icon-[mdi--help-circle] text-emerald-500 text-lg mt-0.5"></span>
                    <div className="flex-1">
                        <p className="text-sm text-stone-300 mb-1">{displayMessage}</p>
                        <Link
                            href={contactUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-emerald-400 hover:text-emerald-300 font-medium transition-colors inline-flex items-center gap-1"
                        >
                            Contact for assistance
                            <span className="icon-[mdi--arrow-right] text-xs"></span>
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    if (variant === 'float') {
        return (
            <Link
                href={contactUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="fixed bottom-6 right-6 z-50 animate-fade-in group cursor-pointer"
            >
                <div className="bg-gradient-to-r from-emerald-800 to-emerald-900 rounded-full pl-3 pr-4 py-2 shadow-lg border border-emerald-700">
                    <div className="flex items-center gap-2 text-white font-medium group-hover:text-emerald-100 transition-colors ">
                        <span className="icon-[mdi--help-circle-outline] text-lg"></span>
                        <span className="hidden sm:inline text-sm">{displayMessage}</span>
                    </div>
                </div>
            </Link>
        );
    }

    return (
        <div
            className={`bg-gradient-to-r from-stone-800/50 to-stone-900/50 border border-stone-700 rounded-xl p-6 ${className}`}
        >
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <div className="bg-emerald-900/30 px-3 pt-3 pb-2 rounded-lg">
                        <span className="icon-[mdi--shield-check] text-2xl text-emerald-400"></span>
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-white mb-1">Professional Consultation</h3>
                        <p className="text-stone-300">
                            Get expert help interpreting these results, fixing identified issues, and implementing best
                            practices for your infrastructure.
                        </p>
                    </div>
                </div>
                <Link
                    href={contactUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-3 bg-emerald-700 hover:bg-emerald-600 rounded-lg font-medium transition-colors whitespace-nowrap cursor-pointer flex items-center gap-2"
                >
                    <span className="icon-[mdi--message-text]"></span>
                    Contact
                </Link>
            </div>
        </div>
    );
}
