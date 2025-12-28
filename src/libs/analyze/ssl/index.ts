// src/libs/analyze/ssl/index.ts

import { createHash } from 'crypto';
import tls from 'tls';

import type { AnalysisResult, SSLResult, TLSCertificate } from '@/types';

export async function analyzeSSL(host: string, port: number = 443): Promise<AnalysisResult<SSLResult>> {
    return new Promise((resolve) => {
        const options = {
            host,
            port,
            servername: host,
            rejectUnauthorized: false,
            timeout: 15000
        };

        const socket = tls.connect(options, () => {
            try {
                const cert = socket.getPeerCertificate(true) as TLSCertificate;
                const protocol = socket.getProtocol();
                const cipherInfo = socket.getCipher();

                socket.end();

                if (!cert || Object.keys(cert).length === 0) {
                    resolve({
                        success: false,
                        data: null,
                        error: 'No SSL certificate found'
                    });
                    return;
                }

                const fingerprint = createHash('sha1').update(cert.raw).digest('hex').toUpperCase();
                const fingerprint256 = createHash('sha256').update(cert.raw).digest('hex').toUpperCase();

                const san: string[] = [];
                if (cert.subjectaltname) {
                    const sans = cert.subjectaltname.split(/\s*,\s*/);
                    sans.forEach((sanItem: string) => {
                        if (sanItem.startsWith('DNS:')) {
                            san.push(sanItem.substring(4));
                        } else if (sanItem.startsWith('IP Address:')) {
                            san.push(sanItem);
                        }
                    });
                }

                const subject: Record<string, string> = {};
                if (cert.subject) {
                    Object.entries(cert.subject).forEach(([key, value]) => {
                        if (typeof value === 'string') {
                            subject[key] = value;
                        }
                    });
                }

                const issuer: Record<string, string> = {};
                if (cert.issuer) {
                    Object.entries(cert.issuer).forEach(([key, value]) => {
                        if (typeof value === 'string') {
                            issuer[key] = value;
                        }
                    });
                }

                let cipherName = 'Unknown';
                let keySize = 0;

                if (cipherInfo) {
                    if (typeof cipherInfo === 'string') {
                        cipherName = cipherInfo;
                    } else if (cipherInfo && typeof cipherInfo === 'object') {
                        const cipherObj = cipherInfo as { standardName?: string; name?: string };
                        cipherName = cipherObj.standardName || cipherObj.name || 'Unknown';
                    }

                    if (cipherName && cipherName !== 'Unknown') {
                        const match = cipherName.match(/(?:^|_|-)(128|192|256|384|512)(?:_|-|$)/);
                        if (match) {
                            keySize = parseInt(match[1], 10);
                        }
                    }
                }

                const validTo = new Date(cert.valid_to);
                const now = new Date();
                const daysRemaining = Math.max(0, Math.floor((validTo.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
                const isValid = socket.authorized || true;

                const result: SSLResult = {
                    host,
                    port,
                    timestamp: new Date().toISOString(),
                    details: {
                        subject,
                        issuer,
                        validFrom: cert.valid_from,
                        validTo: cert.valid_to,
                        serialNumber: cert.serialNumber || 'N/A',
                        fingerprint,
                        fingerprint256,
                        san,
                        protocol: protocol || 'TLS',
                        cipher: cipherName,
                        keySize
                    },
                    isValid,
                    daysRemaining
                };

                resolve({ success: true, data: result });
            } catch (error) {
                const message = (error as Error).message;

                socket.destroy();
                resolve({
                    success: false,
                    data: null,
                    error: message
                });
            }
        });

        socket.on('error', (error) => {
            const message = (error as Error).message;

            socket.destroy();
            resolve({
                success: false,
                data: null,
                error: message
            });
        });

        socket.setTimeout(15000, () => {
            socket.destroy();
            resolve({
                success: false,
                data: null,
                error: 'Connection timeout'
            });
        });
    });
}
