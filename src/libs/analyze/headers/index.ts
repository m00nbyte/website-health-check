// src/libs/analyze/headers/index.ts

import { URL } from 'url';

import type { AnalysisResult, HTTPHeader, HTTPHeadersResult } from '@/types';

function categorizeHeader(name: string): { category: string; description?: string } {
    const nameLower = name.toLowerCase();

    if (
        nameLower.includes('security') ||
        nameLower.includes('csp') ||
        nameLower.includes('hsts') ||
        nameLower.includes('x-frame') ||
        nameLower.includes('x-content') ||
        nameLower.includes('x-xss') ||
        nameLower.includes('referrer') ||
        nameLower.includes('permissions') ||
        nameLower.includes('feature') ||
        nameLower === 'x-powered-by' ||
        nameLower === 'server'
    ) {
        let description = '';

        switch (nameLower) {
            case 'strict-transport-security':
                description = 'Enforces HTTPS connections';
                break;
            case 'content-security-policy':
                description = 'Controls resources the browser is allowed to load';
                break;
            case 'x-frame-options':
                description = 'Prevents clickjacking attacks';
                break;
            case 'x-content-type-options':
                description = 'Prevents MIME type sniffing';
                break;
            case 'x-xss-protection':
                description = 'Enables cross-site scripting filter';
                break;
            case 'referrer-policy':
                description = 'Controls referrer information';
                break;
            case 'permissions-policy':
                description = 'Controls browser features and APIs';
                break;
            case 'x-powered-by':
                description = 'Reveals server technology (security risk)';
                break;
            case 'server':
                description = 'Reveals server software';
                break;
        }

        return { category: 'security', description };
    }

    if (
        nameLower.includes('cache') ||
        nameLower.includes('expires') ||
        nameLower.includes('etag') ||
        nameLower.includes('last-modified') ||
        nameLower.includes('pragma') ||
        nameLower === 'vary'
    ) {
        let description = '';

        switch (nameLower) {
            case 'cache-control':
                description = 'Directives for caching mechanisms';
                break;
            case 'expires':
                description = 'Date/time after which response is stale';
                break;
            case 'etag':
                description = 'Validator for cache validation';
                break;
            case 'last-modified':
                description = 'Last modification date of resource';
                break;
            case 'pragma':
                description = 'Implementation-specific directives';
                break;
        }

        return { category: 'caching', description };
    }

    if (
        nameLower.includes('encoding') ||
        nameLower.includes('compress') ||
        nameLower === 'accept-ranges' ||
        nameLower === 'content-length' ||
        nameLower.includes('keep-alive') ||
        nameLower === 'connection'
    ) {
        let description = '';

        switch (nameLower) {
            case 'content-encoding':
                description = 'Encoding algorithm used';
                break;
            case 'accept-ranges':
                description = 'Supports partial content requests';
                break;
            case 'content-length':
                description = 'Size of response body in bytes';
                break;
            case 'connection':
                description = 'Connection options';
                break;
        }

        return { category: 'performance', description };
    }

    if (nameLower.includes('server') || nameLower.includes('powered') || nameLower === 'date' || nameLower === 'via') {
        return { category: 'server', description: 'Server information' };
    }

    if (
        nameLower.includes('content') ||
        nameLower.includes('type') ||
        nameLower.includes('language') ||
        nameLower.includes('charset') ||
        nameLower.includes('location') ||
        nameLower === 'allow' ||
        nameLower === 'accept-patch'
    ) {
        let description = '';

        switch (nameLower) {
            case 'content-type':
                description = 'Media type of resource';
                break;
            case 'content-language':
                description = 'Language of content';
                break;
            case 'content-disposition':
                description = 'Presentation style of content';
                break;
            case 'location':
                description = 'URL redirection target';
                break;
        }

        return { category: 'content', description };
    }

    return { category: 'other', description: 'Additional header' };
}

function analyzeHeaders(headers: HTTPHeader[]): string[] {
    const recommendations: string[] = [];
    const headerNames = headers.map((h) => h.name.toLowerCase());

    if (!headerNames.includes('strict-transport-security')) {
        recommendations.push('Consider adding HSTS header for HTTPS enforcement');
    }

    if (!headerNames.includes('content-security-policy')) {
        recommendations.push('Consider adding Content Security Policy header');
    }

    if (!headerNames.includes('x-frame-options')) {
        recommendations.push('Consider adding X-Frame-Options to prevent clickjacking');
    }

    if (!headerNames.includes('x-content-type-options')) {
        recommendations.push('Consider adding X-Content-Type-Options: nosniff');
    }

    if (!headerNames.includes('referrer-policy')) {
        recommendations.push('Consider adding Referrer-Policy header');
    }

    if (headerNames.includes('x-powered-by') || headerNames.includes('server')) {
        recommendations.push('Consider removing or obfuscating server identification headers');
    }

    const cacheControl = headers.find((h) => h.name.toLowerCase() === 'cache-control');
    if (!cacheControl) {
        recommendations.push('Consider adding Cache-Control header for better performance');
    } else if (!cacheControl.value.includes('max-age')) {
        recommendations.push('Consider adding max-age directive to Cache-Control header');
    }

    return recommendations;
}

export async function analyzeHTTPHeaders(url: string): Promise<AnalysisResult<HTTPHeadersResult>> {
    try {
        let targetUrl = url;
        if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://')) {
            targetUrl = `https://${targetUrl}`;
        }

        const response = await fetch(targetUrl, {
            method: 'HEAD',
            headers: {
                'User-Agent': 'Mozilla/5.0 (compatible; HTTPHeadersChecker/1.0)',
                Accept: '*/*',
                'Accept-Encoding': 'gzip, deflate, br'
            },
            redirect: 'follow'
        });

        const headers: HTTPHeader[] = [];
        response.headers.forEach((value, name) => {
            const { category, description } = categorizeHeader(name);
            headers.push({
                name,
                value,
                category,
                description
            });
        });

        headers.sort((a, b) => {
            if (a.category === b.category) {
                return a.name.localeCompare(b.name);
            }
            return a.category.localeCompare(b.category);
        });

        const categories = {
            security: headers.filter((h) => h.category === 'security'),
            caching: headers.filter((h) => h.category === 'caching'),
            performance: headers.filter((h) => h.category === 'performance'),
            server: headers.filter((h) => h.category === 'server'),
            content: headers.filter((h) => h.category === 'content'),
            other: headers.filter((h) => h.category === 'other')
        };

        const recommendations = analyzeHeaders(headers);

        const result: HTTPHeadersResult = {
            url: new URL(targetUrl).hostname,
            timestamp: new Date().toISOString(),
            statusCode: response.status,
            statusText: response.statusText,
            headers,
            categories,
            recommendations,
            status: 'Success'
        };

        return { success: true, data: result };
    } catch (error) {
        const message = (error as Error).message;

        const result: HTTPHeadersResult = {
            url: url.replace(/^https?:\/\//, '').replace(/\/$/, ''),
            timestamp: new Date().toISOString(),
            statusCode: 0,
            statusText: 'Error',
            headers: [],
            categories: {
                security: [],
                caching: [],
                performance: [],
                server: [],
                content: [],
                other: []
            },
            recommendations: [],
            status: 'Error',
            error: message
        };

        return {
            success: false,
            data: result,
            error: message
        };
    }
}
