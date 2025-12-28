// src/libs/analyze/index.ts

import { analyzeDNS } from '@/libs/analyze/dns';
import { analyzeHTTPHeaders } from '@/libs/analyze/headers';
import { analyzeHSTS } from '@/libs/analyze/hsts';
import { analyzeHTTP2 } from '@/libs/analyze/http2';
import { analyzePing } from '@/libs/analyze/ping';
import { analyzeSSL } from '@/libs/analyze/ssl';
import { normalizeHost } from '@/utils/normalize-host';

export async function performCompleteAnalysis(host: string) {
    const normalizedHost = normalizeHost(host);

    if (!normalizedHost) {
        throw new Error('Invalid hostname provided. Please enter a valid domain like example.com');
    }

    const [dnsResult, sslResult, hstsResult, http2Result, pingResult, httpHeadersResult] = await Promise.all([
        analyzeDNS(normalizedHost),
        analyzeSSL(normalizedHost),
        analyzeHSTS(normalizedHost),
        analyzeHTTP2(normalizedHost),
        analyzePing(normalizedHost),
        analyzeHTTPHeaders(normalizedHost)
    ]);

    return {
        results: {
            dns: dnsResult.data,
            ssl: sslResult.data,
            hsts: hstsResult.data,
            http2: http2Result.data,
            ping: pingResult.data,
            httpHeaders: httpHeadersResult.data
        },
        errors: {
            dns: dnsResult.error,
            ssl: sslResult.error,
            hsts: hstsResult.error,
            http2: http2Result.error,
            ping: pingResult.error,
            httpHeaders: httpHeadersResult.error
        },
        metadata: {
            timestamp: new Date().toISOString(),
            host: normalizedHost
        }
    };
}
