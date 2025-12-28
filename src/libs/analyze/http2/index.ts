// src/libs/analyze/http2/index.ts

import http from 'http';
import https from 'https';
import { URL } from 'url';

import type { AnalysisResult, HTTP2Result } from '@/types';

async function analyzeHTTP2(url: string): Promise<AnalysisResult<HTTP2Result>> {
    try {
        let targetUrl = url;
        if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://')) {
            targetUrl = `https://${targetUrl}`;
        }

        const parsedUrl = new URL(targetUrl);
        const isHttps = parsedUrl.protocol === 'https:';
        const pModule = isHttps ? https : http;

        return new Promise((resolve) => {
            const options = {
                hostname: parsedUrl.hostname,
                port: parsedUrl.port || (isHttps ? 443 : 80),
                path: parsedUrl.pathname || '/',
                method: 'HEAD',
                timeout: 10000,
                headers: {
                    'User-Agent': 'Mozilla/5.0 (compatible; HTTP2Checker/1.0)',
                    Accept: '*/*',
                    Connection: 'close'
                },

                ...(isHttps && {
                    ALPNProtocols: ['h2', 'http/1.1'],
                    servername: parsedUrl.hostname
                })
            };

            const req = pModule.request(options, (res) => {
                const headers: Array<{ name: string; value: string }> = [];
                Object.entries(res.headers).forEach(([name, value]) => {
                    if (Array.isArray(value)) {
                        headers.push({ name, value: value.join(', ') });
                    } else {
                        headers.push({ name, value: value || '' });
                    }
                });

                const httpVersion = (res as { httpVersion: string }).httpVersion || '1.1';
                const alpnProtocol = (res.socket as { alpnProtocol?: string })?.alpnProtocol;

                let supportsHTTP2 = false;
                let protocol = 'HTTP/1.1';

                if (httpVersion === '2.0' || httpVersion === '2') {
                    supportsHTTP2 = true;
                    protocol = 'HTTP/2';
                } else if (alpnProtocol === 'h2') {
                    supportsHTTP2 = true;
                    protocol = 'HTTP/2 (via ALPN)';
                } else if (res.headers['x-http2-support']) {
                    supportsHTTP2 = true;
                    protocol = 'HTTP/2 (via header)';
                }

                const altSvc = res.headers['alt-svc'];
                const supportsHTTP3 = altSvc ? altSvc.includes('h3') || altSvc.includes('quic') : false;

                const recommendations: string[] = [];

                if (!supportsHTTP2 && isHttps) {
                    recommendations.push('Consider enabling HTTP/2 for better performance');
                }

                if (supportsHTTP2 && !supportsHTTP3) {
                    recommendations.push('Consider implementing HTTP/3 for even better performance');
                }

                if (!isHttps) {
                    recommendations.push('Consider enabling HTTPS to support HTTP/2 and improve security');
                }

                const result: HTTP2Result = {
                    url: parsedUrl.hostname,
                    timestamp: new Date().toISOString(),
                    supportsHTTP2,
                    protocol,
                    alpnProtocol,
                    httpVersion,
                    supportsHTTP3,
                    supportsHTTPS: isHttps,
                    statusCode: res.statusCode,
                    serverHeader: res.headers['server'] as string,
                    headers,
                    recommendations,
                    status: 'Success'
                };

                res.destroy();
                resolve({ success: true, data: result });
            });

            req.on('error', (error) => {
                if (isHttps) {
                    const fallbackOptions = {
                        hostname: parsedUrl.hostname,
                        port: parsedUrl.port || 443,
                        path: parsedUrl.pathname || '/',
                        method: 'HEAD',
                        timeout: 10000,
                        headers: {
                            'User-Agent': 'Mozilla/5.0 (compatible; HTTP2Checker/1.0)',
                            Accept: '*/*',
                            Connection: 'close'
                        }
                    };

                    const fallbackReq = https.request(fallbackOptions, (res) => {
                        const headers: Array<{ name: string; value: string }> = [];
                        Object.entries(res.headers).forEach(([name, value]) => {
                            if (Array.isArray(value)) {
                                headers.push({ name, value: value.join(', ') });
                            } else {
                                headers.push({ name, value: value || '' });
                            }
                        });

                        const result: HTTP2Result = {
                            url: parsedUrl.hostname,
                            timestamp: new Date().toISOString(),
                            supportsHTTP2: false,
                            protocol: 'HTTP/1.1',
                            httpVersion: (res as { httpVersion: string }).httpVersion || '1.1',
                            supportsHTTP3: false,
                            supportsHTTPS: true,
                            statusCode: res.statusCode,
                            serverHeader: res.headers['server'] as string,
                            headers,
                            recommendations: ['Consider enabling HTTP/2 for better performance'],
                            status: 'Success'
                        };

                        res.destroy();
                        resolve({ success: true, data: result });
                    });

                    fallbackReq.on('error', () => {
                        resolve({
                            success: false,
                            data: {
                                url: parsedUrl.hostname,
                                timestamp: new Date().toISOString(),
                                supportsHTTP2: false,
                                httpVersion: 'Unknown',
                                protocol: 'Unknown',
                                supportsHTTP3: false,
                                supportsHTTPS: isHttps,
                                status: 'Error',
                                error: error.message,
                                headers: [],
                                recommendations: []
                            },
                            error: error.message
                        });
                    });

                    fallbackReq.end();
                } else {
                    resolve({
                        success: false,
                        data: {
                            url: parsedUrl.hostname,
                            timestamp: new Date().toISOString(),
                            supportsHTTP2: false,
                            protocol: 'Unknown',
                            httpVersion: 'Unknown',
                            supportsHTTP3: false,
                            supportsHTTPS: isHttps,
                            status: 'Error',
                            error: error.message,
                            headers: [],
                            recommendations: []
                        },
                        error: error.message
                    });
                }
            });

            req.on('timeout', () => {
                req.destroy();
                resolve({
                    success: false,
                    data: {
                        url: parsedUrl.hostname,
                        timestamp: new Date().toISOString(),
                        supportsHTTP2: false,
                        protocol: 'Unknown',
                        httpVersion: 'Unknown',
                        supportsHTTP3: false,
                        supportsHTTPS: isHttps,
                        status: 'Error',
                        error: 'Request timeout (10 seconds)',
                        headers: [],
                        recommendations: []
                    },
                    error: 'Request timeout (10 seconds)'
                });
            });

            req.end();
        });
    } catch (error) {
        const message = (error as Error).message;

        return {
            success: false,
            data: {
                url: url.replace(/^https?:\/\//, '').replace(/\/$/, ''),
                timestamp: new Date().toISOString(),
                supportsHTTP2: false,
                httpVersion: 'Unknown',
                protocol: 'Unknown',
                supportsHTTP3: false,
                supportsHTTPS: false,
                status: 'Error',
                error: message,
                headers: [],
                recommendations: []
            },
            error: message
        };
    }
}

export { analyzeHTTP2 };
