// src/libs/analyze/dns/index.ts

import { MxRecord, SoaRecord } from 'dns';
import dns from 'dns/promises';

import type { AnalysisResult, CAARecord, DNSLookupResult } from '@/types';

export function decodeCAARecord(data: string, ttl: number): CAARecord | null {
    try {
        if (data.startsWith('\\# ')) {
            const parts = data.split(' ');

            if (parts.length < 3) {
                return null;
            }

            const hexData = parts.slice(2).join('');
            return decodeHexCAAData(hexData, ttl);
        }

        if (/^[0-9a-fA-F\s]+$/.test(data)) {
            const cleanHex = data.replace(/\s/g, '');
            return decodeHexCAAData(cleanHex, ttl);
        }

        const match = data.match(/(\d+)\s+(\S+)\s+(.+)/);
        if (match) {
            const [, flags, tag, rawValue] = match;
            const critical = parseInt(flags) & 0x80 ? 1 : 0;
            const value = rawValue.replace(/"/g, '');

            const record: CAARecord = {
                critical,
                tag: tag.toLowerCase(),
                value,
                ttl
            };

            mapTagToProperty(record);
            return record;
        }

        return null;
    } catch (error) {
        console.error(error);
        return null;
    }
}

function decodeHexCAAData(hexData: string, ttl: number): CAARecord | null {
    try {
        const buffer = Buffer.from(hexData, 'hex');

        if (buffer.length < 2) {
            return null;
        }

        const flags = buffer[0];
        const critical = flags & 0x80 ? 1 : 0;
        const tagLength = buffer[1];

        if (buffer.length < 2 + tagLength) {
            return null;
        }

        const tagBuffer = buffer.slice(2, 2 + tagLength);
        const tag = tagBuffer.toString('ascii').toLowerCase();
        const valueBuffer = buffer.slice(2 + tagLength);
        const value = valueBuffer.toString('ascii');

        const record: CAARecord = {
            critical,
            tag,
            value,
            ttl
        };

        mapTagToProperty(record);
        return record;
    } catch (error) {
        console.error(error);
        return null;
    }
}

function mapTagToProperty(record: CAARecord) {
    if (!record.tag) return;

    switch (record.tag) {
        case 'issue':
            record.issue = record.value;
            break;
        case 'issuewild':
            record.issuewild = record.value;
            break;
        case 'iodef':
            record.iodef = record.value;
            break;
        case 'contactemail':
            record.contactemail = record.value;
            break;
        case 'contactphone':
            record.contactphone = record.value;
            break;
        case 'validationmethods':
            record.validationmethods = record.value;
            break;
    }
}

export async function getCAARecords(hostname: string): Promise<CAARecord[]> {
    const caaRecords: CAARecord[] = [];
    const dnsProviders = ['https://1.1.1.1/dns-query'];

    for (const provider of dnsProviders) {
        try {
            const url = `${provider}?name=${encodeURIComponent(hostname)}&type=CAA`;
            const response = await fetch(url, {
                headers: { Accept: 'application/dns-json' },
                signal: AbortSignal.timeout(5000)
            });

            if (!response.ok) continue;

            const data = await response.json();
            if (data.Status !== 0 || !data.Answer || data.Answer.length === 0) continue;

            for (const answer of data.Answer) {
                if (answer.type === 257) {
                    const caaRecord = decodeCAARecord(answer.data, answer.TTL);
                    if (caaRecord) caaRecords.push(caaRecord);
                }
            }

            if (caaRecords.length > 0) break;
        } catch (error) {
            console.error(error);
            continue;
        }
    }

    return caaRecords;
}

export async function analyzeDNS(hostname: string): Promise<AnalysisResult<DNSLookupResult>> {
    try {
        const caaRecords = await getCAARecords(hostname);

        const [aRecords, aaaaRecords, cnameRecords, mxRecords, txtRecords, nsRecords, soaRecord] = await Promise.allSettled([
            dns.resolve4(hostname).catch(() => [] as string[]),
            dns.resolve6(hostname).catch(() => [] as string[]),
            dns.resolveCname(hostname).catch(() => [] as string[]),
            dns.resolveMx(hostname).catch(() => [] as MxRecord[]),
            dns.resolveTxt(hostname).catch(() => [] as string[][]),
            dns.resolveNs(hostname).catch(() => [] as string[]),
            dns.resolveSoa(hostname).catch(() => null as SoaRecord | null)
        ]);

        const result: DNSLookupResult = {
            host: hostname,
            timestamp: new Date().toISOString(),
            records: {
                A: aRecords.status === 'fulfilled' ? aRecords.value : [],
                AAAA: aaaaRecords.status === 'fulfilled' ? aaaaRecords.value : [],
                CNAME: cnameRecords.status === 'fulfilled' ? cnameRecords.value : [],
                MX:
                    mxRecords.status === 'fulfilled'
                        ? mxRecords.value.map((mx) => ({
                              priority: mx.priority,
                              exchange: mx.exchange
                          }))
                        : [],
                TXT: txtRecords.status === 'fulfilled' ? txtRecords.value.flat() : [],
                NS: nsRecords.status === 'fulfilled' ? nsRecords.value : [],
                SOA:
                    soaRecord.status === 'fulfilled' && soaRecord.value
                        ? {
                              nsname: soaRecord.value.nsname,
                              hostmaster: soaRecord.value.hostmaster,
                              serial: soaRecord.value.serial,
                              refresh: soaRecord.value.refresh,
                              retry: soaRecord.value.retry,
                              expire: soaRecord.value.expire,
                              minttl: soaRecord.value.minttl
                          }
                        : null,
                CAA: caaRecords
            },
            summary: {
                totalRecords: 0,
                byType: {
                    A: 0,
                    AAAA: 0,
                    CNAME: 0,
                    MX: 0,
                    TXT: 0,
                    NS: 0,
                    SOA: 0,
                    CAA: 0
                }
            }
        };

        result.summary.byType.A = result.records.A.length;
        result.summary.byType.AAAA = result.records.AAAA.length;
        result.summary.byType.CNAME = result.records.CNAME.length;
        result.summary.byType.MX = result.records.MX.length;
        result.summary.byType.TXT = result.records.TXT.length;
        result.summary.byType.NS = result.records.NS.length;
        result.summary.byType.SOA = result.records.SOA ? 1 : 0;
        result.summary.byType.CAA = result.records.CAA.length;
        result.summary.totalRecords = Object.values(result.summary.byType).reduce((a, b) => a + b, 0);

        return { success: true, data: result };
    } catch (error) {
        const message = (error as Error).message;

        return {
            success: false,
            data: null,
            error: message
        };
    }
}
