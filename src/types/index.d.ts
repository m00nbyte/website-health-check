// src/types/index.d.ts

// analyze
export interface AnalysisResult<T> {
    success: boolean;
    data: T | null;
    error?: string;
}

export interface AnalysisData {
    host: string;
    results: unknown;
    processingTime?: number;
}

export interface AnalysisItem {
    _id: string;
    host: string;
    createdAt: string;
    processingTime?: number;
}

export interface DomainValidationResult {
    isValid: boolean;
    domain: string;
    error?: string;
}

// dns
export interface DNSLookupResult {
    host: string;
    timestamp: string;
    records: {
        A: string[];
        AAAA: string[];
        CNAME: string[];
        MX: Array<{
            priority: number;
            exchange: string;
        }>;
        TXT: string[];
        NS: string[];
        SOA: {
            nsname: string;
            hostmaster: string;
            serial: number;
            refresh: number;
            retry: number;
            expire: number;
            minttl: number;
        } | null;
        CAA: Array<{
            critical: number;
            issue?: string;
            issuewild?: string;
            iodef?: string;
            contactemail?: string;
            contactphone?: string;
            validationmethods?: string;
            tag?: string;
            value?: string;
            ttl?: number;
        }>;
    };
    summary: {
        totalRecords: number;
        byType: {
            A: number;
            AAAA: number;
            CNAME: number;
            MX: number;
            TXT: number;
            NS: number;
            SOA: number;
            CAA: number;
        };
    };
}

interface DNSDumpRecord {
    type: string;
    name: string;
    value: string;
    ttl?: number;
    priority?: number;
}

interface CAARecord {
    critical: number;
    issue?: string;
    issuewild?: string;
    iodef?: string;
    contactemail?: string;
    contactphone?: string;
    validationmethods?: string;
    tag?: string;
    value?: string;
    ttl?: number;
}

// ssl
type TLSCertificate = tls.PeerCertificate & {
    bits?: number;
    modulus?: string | Buffer;
    exponent?: string | number;
    pubkey?: {
        type: string;
        curve?: string;
    };
    infoAccess?: string;
};

export interface SSLResult {
    host: string;
    port: number;
    timestamp: string;
    details: {
        subject: Record<string, string>;
        issuer: Record<string, string>;
        validFrom: string;
        validTo: string;
        serialNumber: string;
        fingerprint: string;
        fingerprint256: string;
        san: string[];
        protocol: string;
        cipher: string;
        keySize: number;
    };
    isValid: boolean;
    daysRemaining: number;
}

// http-headers
export interface HTTPHeader {
    name: string;
    value: string;
    category: string;
    description?: string;
}

export interface HTTPHeadersResult {
    url: string;
    timestamp: string;
    statusCode: number;
    statusText: string;
    headers: HTTPHeader[];
    categories: {
        security: HTTPHeader[];
        caching: HTTPHeader[];
        performance: HTTPHeader[];
        server: HTTPHeader[];
        content: HTTPHeader[];
        other: HTTPHeader[];
    };
    recommendations: string[];
    status: 'Success' | 'Error';
    error?: string;
}

// hsts
export interface HstsSecurityHeader {
    name: string;
    value: string;
    present: boolean;
    valid: boolean;
    recommendation: string;
}

export interface HstsSecurityTest {
    name: string;
    passed: boolean;
    description: string;
    importance: 'high' | 'medium' | 'low';
}

export interface HSTSCheckResult {
    url: string;
    timestamp: string;
    hstsInfo: {
        present: boolean;
        valid: boolean;
        status: string;
        headerValue: string;
        maxAge: number;
        maxAgeHuman: string;
        includesSubdomains: boolean;
        preload: boolean;
        parsed: boolean;
    };
    connectionTests: {
        httpsAvailable: boolean;
        httpsStatusCode: number;
        httpsStatusText: string;
        httpRedirectsToHttps: boolean;
        httpRedirectUrl: string;
        httpStatusCode: number;
        httpStatusText: string;
    };
    securityHeaders: HstsSecurityHeader[];
    securityTests: HstsSecurityTest[];
    scores: {
        overallScore: number;
        highPriorityScore: number;
        passedTests: number;
        totalTests: number;
        passedHighTests: number;
        totalHighTests: number;
    };
    analysis: {
        recommendations: string[];
        warnings: string[];
        securityLevel: string;
        preloadEligible: boolean;
        needsImprovement: boolean;
    };
    responseInfo: {
        statusCode: number;
        statusText: string;
        contentType: string;
        server: string;
        responseTime: number;
        ipAddress: string;
    };
    error?: string;
}

// http2
export interface HTTP2Result {
    url: string;
    timestamp: string;
    supportsHTTP2: boolean;
    protocol: string;
    alpnProtocol?: string;
    httpVersion: string;
    supportsHTTP3: boolean;
    supportsHTTPS: boolean;
    statusCode?: number;
    statusText?: string;
    serverHeader?: string;
    headers: Array<{ name: string; value: string }>;
    recommendations: string[];
    status: 'Success' | 'Error';
    error?: string;
}

// ping
export interface PingResult {
    url: string;
    timestamp: string;
    status: 'Online' | 'Offline' | 'Error';
    responseTime: number;
    statusCode: number | null;
    error?: string;
    ipAddress?: string;
}

// stats
export interface TimeSeriesData {
    date: string;
    count: number;
}

export interface RecentHost {
    host: string;
    lastAnalysisDate: string;
    count: number;
}

export interface StatsSummary {
    totalAnalyses: number;
    todayCount: number;
    yesterdayCount: number;
    dailyAverage: number;
    peakDay: {
        date: string;
        count: number;
    };
    weeklyGrowth: number;
}
