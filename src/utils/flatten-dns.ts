// src/utils/flatten-dns.ts

import type { DNSDumpRecord, DNSLookupResult } from '@/types';

export const flattenDNSRecords = (data: DNSLookupResult): DNSDumpRecord[] => {
    const records: DNSDumpRecord[] = [];

    data.records.A.forEach((ip) => {
        records.push({
            type: 'A',
            name: data.host,
            value: ip
        });
    });

    data.records.AAAA.forEach((ip) => {
        records.push({
            type: 'AAAA',
            name: data.host,
            value: ip
        });
    });

    data.records.CNAME.forEach((cname) => {
        records.push({
            type: 'CNAME',
            name: data.host,
            value: cname
        });
    });

    data.records.MX.forEach((mx) => {
        records.push({
            type: 'MX',
            name: data.host,
            value: mx.exchange,
            priority: mx.priority
        });
    });

    data.records.NS.forEach((ns) => {
        records.push({
            type: 'NS',
            name: data.host,
            value: ns
        });
    });

    data.records.TXT.forEach((txt) => {
        records.push({
            type: 'TXT',
            name: data.host,
            value: txt
        });
    });

    if (data.records.SOA) {
        records.push({
            type: 'SOA',
            name: data.host,
            value: `nsname: ${data.records.SOA.nsname}, hostmaster: ${data.records.SOA.hostmaster}, serial: ${data.records.SOA.serial}`
        });
    }

    data.records.CAA.forEach((caa) => {
        const value =
            caa.issue ||
            caa.issuewild ||
            caa.iodef ||
            caa.contactemail ||
            caa.contactphone ||
            caa.validationmethods ||
            caa.value ||
            '';
        records.push({
            type: 'CAA',
            name: data.host,
            value: `${caa.tag || 'unknown'}: ${value}`,
            ttl: caa.ttl
        });
    });

    return records;
};
