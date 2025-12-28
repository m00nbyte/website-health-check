// src/libs/analyze/hsts/index.ts

import moment from 'moment';
import { URL } from 'url';

import type { AnalysisResult, HSTSCheckResult, HstsSecurityHeader, HstsSecurityTest } from '@/types';

moment.relativeTimeThreshold('s', 0);
moment.relativeTimeThreshold('m', 0);
moment.relativeTimeThreshold('h', 24);
moment.relativeTimeThreshold('d', 365);

function formatDuration(seconds: number): string {
    if (seconds === 0) return '0 seconds';

    const duration = moment.duration(seconds, 'seconds');

    if (seconds < 60) {
        return `${seconds} second${seconds !== 1 ? 's' : ''}`;
    }

    return duration.humanize();
}

export async function analyzeHSTS(url: string): Promise<AnalysisResult<HSTSCheckResult>> {
    const startTime = Date.now();

    try {
        const cleanUrl = url.trim();

        const urlWithoutProtocol = cleanUrl.replace(/^https?:\/\//, '');
        const httpUrl = `http://${urlWithoutProtocol}`;
        const httpsUrl = `https://${urlWithoutProtocol}`;

        try {
            new URL(httpsUrl);
        } catch {
            return {
                success: false,
                data: null,
                error: 'Invalid URL format'
            };
        }

        const httpsResponse = await fetch(httpsUrl, {
            method: 'HEAD',
            headers: {
                'User-Agent': 'Mozilla/5.0 (compatible; HSTSChecker/1.0)'
            },
            redirect: 'manual'
        });

        const httpsResponseTime = Date.now() - startTime;
        const httpsHeaders = httpsResponse.headers;
        const httpsStatusCode = httpsResponse.status;
        const httpsStatusText = httpsResponse.statusText;

        let httpResponse = null;
        let httpStatusCode = 0;
        let httpStatusText = '';
        let httpRedirectsToHttps = false;
        let httpRedirectUrl = '';

        try {
            httpResponse = await fetch(httpUrl, {
                method: 'HEAD',
                headers: {
                    'User-Agent': 'Mozilla/5.0 (compatible; HSTSChecker/1.0)'
                },
                redirect: 'manual'
            });

            httpStatusCode = httpResponse.status;
            httpStatusText = httpResponse.statusText;

            if (httpStatusCode >= 300 && httpStatusCode < 400) {
                const location = httpResponse.headers.get('location');
                if (location && location.toLowerCase().startsWith('https://')) {
                    httpRedirectsToHttps = true;
                    httpRedirectUrl = location;
                }
            }
        } catch (error) {
            console.error(error);
        }

        const strictTransportSecurity = httpsHeaders.get('strict-transport-security');
        const hstsPresent = !!strictTransportSecurity;

        let hstsMaxAge = 0;
        let includesSubdomains = false;
        let preload = false;
        let hstsValid = false;
        let hstsParsed = false;

        if (hstsPresent) {
            const hstsValue = strictTransportSecurity.toLowerCase();

            const maxAgeMatch = hstsValue.match(/max-age=(\d+)/);
            if (maxAgeMatch) {
                hstsMaxAge = parseInt(maxAgeMatch[1], 10);
                hstsParsed = true;
            }

            includesSubdomains = hstsValue.includes('includesubdomains');

            preload = hstsValue.includes('preload');

            hstsValid = hstsParsed && hstsMaxAge > 0;

            if (hstsMaxAge >= 31536000) {
                hstsValid = true;
            } else if (hstsMaxAge >= 10886400) {
                hstsValid = true;
            }
        }

        const securityHeaders: HstsSecurityHeader[] = [
            {
                name: 'Strict-Transport-Security',
                value: strictTransportSecurity || 'Not present',
                present: hstsPresent,
                valid: hstsValid,
                recommendation: hstsPresent
                    ? hstsMaxAge >= 31536000
                        ? 'HSTS properly configured with long max-age'
                        : 'Increase max-age to at least 31536000 seconds (1 year) for preload eligibility'
                    : 'Add HSTS header with "max-age=31536000; includeSubDomains; preload"'
            },
            {
                name: 'Content-Security-Policy',
                value: httpsHeaders.get('content-security-policy') || 'Not present',
                present: !!httpsHeaders.get('content-security-policy'),
                valid: !!httpsHeaders.get('content-security-policy'),
                recommendation: 'Add Content-Security-Policy header for XSS protection'
            },
            {
                name: 'X-Frame-Options',
                value: httpsHeaders.get('x-frame-options') || 'Not present',
                present: !!httpsHeaders.get('x-frame-options'),
                valid: !!httpsHeaders.get('x-frame-options'),
                recommendation: 'Add X-Frame-Options header to prevent clickjacking'
            },
            {
                name: 'X-Content-Type-Options',
                value: httpsHeaders.get('x-content-type-options') || 'Not present',
                present: !!httpsHeaders.get('x-content-type-options'),
                valid: httpsHeaders.get('x-content-type-options')?.toLowerCase() === 'nosniff',
                recommendation: 'Add "X-Content-Type-Options: nosniff" to prevent MIME sniffing'
            },
            {
                name: 'Referrer-Policy',
                value: httpsHeaders.get('referrer-policy') || 'Not present',
                present: !!httpsHeaders.get('referrer-policy'),
                valid: !!httpsHeaders.get('referrer-policy'),
                recommendation: 'Add Referrer-Policy header to control referrer information'
            },
            {
                name: 'Permissions-Policy',
                value: httpsHeaders.get('permissions-policy') || httpsHeaders.get('feature-policy') || 'Not present',
                present: !!(httpsHeaders.get('permissions-policy') || httpsHeaders.get('feature-policy')),
                valid: !!(httpsHeaders.get('permissions-policy') || httpsHeaders.get('feature-policy')),
                recommendation: 'Add Permissions-Policy (formerly Feature-Policy) header'
            }
        ];

        const securityTests: HstsSecurityTest[] = [
            {
                name: 'HTTPS Available',
                passed: httpsStatusCode === 200 || (httpsStatusCode >= 300 && httpsStatusCode < 400),
                description: 'Website is accessible over HTTPS',
                importance: 'high'
            },
            {
                name: 'HTTP Redirects to HTTPS',
                passed: httpRedirectsToHttps,
                description: 'HTTP requests are redirected to HTTPS',
                importance: 'high'
            },
            {
                name: 'HSTS Header Present',
                passed: hstsPresent,
                description: 'Strict-Transport-Security header is present',
                importance: 'high'
            },
            {
                name: 'HSTS Properly Configured',
                passed: hstsValid,
                description: 'HSTS header has valid configuration',
                importance: 'high'
            },
            {
                name: 'HSTS Max-Age ≥ 1 Year',
                passed: hstsMaxAge >= 31536000,
                description: 'HSTS max-age is at least 1 year (required for preload)',
                importance: 'medium'
            },
            {
                name: 'IncludeSubDomains',
                passed: includesSubdomains,
                description: 'HSTS applies to all subdomains',
                importance: 'medium'
            },
            {
                name: 'Preload Directive',
                passed: preload,
                description: 'HSTS includes preload directive',
                importance: 'low'
            },
            {
                name: 'No HTTP Strict Transport Security Violations',
                passed: httpsStatusCode !== 200 || !httpRedirectsToHttps || hstsPresent,
                description: 'No HSTS policy violations detected',
                importance: 'high'
            }
        ];

        const passedTests = securityTests.filter((test) => test.passed).length;
        const totalTests = securityTests.length;
        const securityScore = Math.round((passedTests / totalTests) * 100);

        const passedHighTests = securityTests.filter((test) => test.importance === 'high' && test.passed).length;
        const totalHighTests = securityTests.filter((test) => test.importance === 'high').length;
        const highPriorityScore = totalHighTests > 0 ? Math.round((passedHighTests / totalHighTests) * 100) : 100;

        let hstsStatus = 'Not Enabled';
        if (hstsPresent) {
            if (hstsValid) {
                if (hstsMaxAge >= 31536000 && includesSubdomains && preload) {
                    hstsStatus = 'Preload Ready';
                } else if (hstsMaxAge >= 31536000) {
                    hstsStatus = 'Well Configured';
                } else {
                    hstsStatus = 'Basic Protection';
                }
            } else {
                hstsStatus = 'Misconfigured';
            }
        }

        const server = httpsHeaders.get('server') || '';
        const contentType = httpsHeaders.get('content-type') || '';

        let ipAddress = '';
        try {
            const hostname = new URL(httpsUrl).hostname;
            const dnsResult = await fetch(`https://dns.google/resolve?name=${hostname}&type=A`);
            const dnsData = await dnsResult.json();
            if (dnsData.Answer && dnsData.Answer.length > 0) {
                ipAddress = dnsData.Answer[0].data;
            }
        } catch (error) {
            console.error(error);
        }

        const recommendations: string[] = [];
        const warnings: string[] = [];

        if (!hstsPresent) {
            warnings.push('HSTS header is missing. This leaves your site vulnerable to SSL stripping attacks.');
            recommendations.push(
                'Add Strict-Transport-Security header with "max-age=31536000; includeSubDomains"',
                'Consider adding "preload" directive after ensuring all subdomains support HTTPS'
            );
        } else if (!hstsValid) {
            warnings.push('HSTS header is present but misconfigured.');
            recommendations.push(
                'Ensure HSTS max-age is at least 10886400 seconds (18 weeks)',
                'Fix any syntax errors in the HSTS header'
            );
        } else {
            if (hstsMaxAge < 31536000) {
                recommendations.push('Increase HSTS max-age to at least 31536000 seconds (1 year) for better protection');
            }
            if (!includesSubdomains) {
                recommendations.push('Add "includeSubDomains" directive to protect all subdomains');
            }
            if (!preload && hstsMaxAge >= 31536000 && includesSubdomains) {
                recommendations.push('Consider adding "preload" directive and submitting to HSTS preload list');
            }
        }

        if (!httpRedirectsToHttps) {
            warnings.push('HTTP does not redirect to HTTPS. This allows users to access the site over insecure HTTP.');
            recommendations.push('Configure HTTP to HTTPS redirect on your web server');
        }

        securityHeaders.forEach((header) => {
            if (!header.present && header.name !== 'Strict-Transport-Security') {
                recommendations.push(header.recommendation);
            }
        });

        const result: HSTSCheckResult = {
            url: httpsUrl,
            timestamp: new Date().toISOString(),
            hstsInfo: {
                present: hstsPresent,
                valid: hstsValid,
                status: hstsStatus,
                headerValue: strictTransportSecurity || '',
                maxAge: hstsMaxAge,
                maxAgeHuman: formatDuration(hstsMaxAge),
                includesSubdomains,
                preload,
                parsed: hstsParsed
            },
            connectionTests: {
                httpsAvailable: httpsStatusCode === 200 || (httpsStatusCode >= 300 && httpsStatusCode < 400),
                httpsStatusCode,
                httpsStatusText,
                httpRedirectsToHttps,
                httpRedirectUrl,
                httpStatusCode,
                httpStatusText
            },
            securityHeaders,
            securityTests,
            scores: {
                overallScore: securityScore,
                highPriorityScore,
                passedTests,
                totalTests,
                passedHighTests,
                totalHighTests
            },
            analysis: {
                recommendations,
                warnings,
                securityLevel:
                    securityScore >= 90 ? 'Excellent' : securityScore >= 70 ? 'Good' : securityScore >= 50 ? 'Fair' : 'Poor',
                preloadEligible: hstsMaxAge >= 31536000 && includesSubdomains,
                needsImprovement: securityScore < 90
            },
            responseInfo: {
                statusCode: httpsStatusCode,
                statusText: httpsStatusText,
                contentType,
                server,
                responseTime: httpsResponseTime,
                ipAddress
            }
        };

        return { success: true, data: result };
    } catch (error) {
        const message = (error as Error).message;

        const errorResult: HSTSCheckResult = {
            url: url,
            timestamp: new Date().toISOString(),
            hstsInfo: {
                present: false,
                valid: false,
                status: 'Error',
                headerValue: '',
                maxAge: 0,
                maxAgeHuman: 'N/A',
                includesSubdomains: false,
                preload: false,
                parsed: false
            },
            connectionTests: {
                httpsAvailable: false,
                httpsStatusCode: 0,
                httpsStatusText: message,
                httpRedirectsToHttps: false,
                httpRedirectUrl: '',
                httpStatusCode: 0,
                httpStatusText: ''
            },
            securityHeaders: [],
            securityTests: [],
            scores: {
                overallScore: 0,
                highPriorityScore: 0,
                passedTests: 0,
                totalTests: 0,
                passedHighTests: 0,
                totalHighTests: 0
            },
            analysis: {
                recommendations: [`Error: Could not check HSTS - ${message}`],
                warnings: ['Unable to check HSTS due to connection error'],
                securityLevel: 'Error',
                preloadEligible: false,
                needsImprovement: true
            },
            responseInfo: {
                statusCode: 0,
                statusText: message,
                contentType: '',
                server: '',
                responseTime: Date.now() - startTime,
                ipAddress: ''
            },
            error: message
        };

        return { success: false, data: errorResult, error: message };
    }
}
