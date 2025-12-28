// src/libs/analyze/ping/index.ts

import http from 'http';
import https from 'https';
import { URL } from 'url';

import type { AnalysisResult, PingResult } from '@/types';

export async function analyzePing(url: string): Promise<AnalysisResult<PingResult>> {
    return new Promise((resolve) => {
        const startTime = Date.now();
        let targetUrl = url;

        if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://')) {
            targetUrl = `https://${targetUrl}`;
        }

        try {
            const parsedUrl = new URL(targetUrl);
            const isHttps = parsedUrl.protocol === 'https:';
            const pingModule = isHttps ? https : http;

            const options = {
                hostname: parsedUrl.hostname,
                port: parsedUrl.port || (isHttps ? 443 : 80),
                path: parsedUrl.pathname || '/',
                method: 'HEAD',
                timeout: 10000,
                headers: {
                    'User-Agent': 'Mozilla/5.0 (compatible; PingTool/1.0)'
                }
            };

            const req = pingModule.request(options, (res) => {
                const endTime = Date.now();
                const responseTime = endTime - startTime;
                let ipAddress = '';

                if ((req.socket as { remoteAddress: string })?.remoteAddress) {
                    ipAddress = (req.socket as { remoteAddress: string }).remoteAddress;
                }

                const result: PingResult = {
                    url: parsedUrl.hostname,
                    timestamp: new Date().toISOString(),
                    status: res.statusCode && res.statusCode < 400 ? 'Online' : 'Offline',
                    responseTime,
                    statusCode: res.statusCode || null,
                    ipAddress
                };

                res.destroy();
                resolve({ success: true, data: result });
            });

            req.on('error', (error) => {
                const endTime = Date.now();
                const responseTime = endTime - startTime;

                const result: PingResult = {
                    url: parsedUrl.hostname,
                    timestamp: new Date().toISOString(),
                    status: 'Error',
                    responseTime,
                    statusCode: null,
                    error: error.message
                };

                resolve({ success: false, data: result, error: error.message });
            });

            req.on('timeout', () => {
                req.destroy();
                const endTime = Date.now();
                const responseTime = endTime - startTime;

                const result: PingResult = {
                    url: parsedUrl.hostname,
                    timestamp: new Date().toISOString(),
                    status: 'Error',
                    responseTime,
                    statusCode: null,
                    error: 'Request timeout (10 seconds)'
                };

                resolve({ success: false, data: result, error: 'Request timeout' });
            });

            req.end();
        } catch (error) {
            const endTime = Date.now();
            const responseTime = endTime - startTime;
            const message = (error as Error).message;

            const result: PingResult = {
                url: targetUrl.replace(/^https?:\/\//, '').replace(/\/$/, ''),
                timestamp: new Date().toISOString(),
                status: 'Error',
                responseTime,
                statusCode: null,
                error: message
            };

            resolve({
                success: false,
                data: result,
                error: message
            });
        }
    });
}
