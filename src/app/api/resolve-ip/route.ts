// src/app/api/resolve-ip/route.ts

import dns from 'dns/promises';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { hostnames } = body;

        if (!hostnames || !Array.isArray(hostnames)) {
            return NextResponse.json({ error: 'Hostnames array is required' }, { status: 400 });
        }

        const invalidHostname = hostnames.find((h) => typeof h !== 'string');
        if (invalidHostname) {
            return NextResponse.json({ error: 'All hostnames must be strings' }, { status: 400 });
        }

        const resolutionPromises = hostnames.map(async (hostname) => {
            try {
                const aRecords = await dns.resolve4(hostname).catch(() => []);
                if (aRecords.length > 0) {
                    return { hostname, ip: aRecords[0] };
                }

                const aaaaRecords = await dns.resolve6(hostname).catch(() => []);
                if (aaaaRecords.length > 0) {
                    return { hostname, ip: aaaaRecords[0] };
                }

                return { hostname, ip: null };
            } catch (error) {
                console.error(error);
                return { hostname, ip: null };
            }
        });

        const results = await Promise.all(resolutionPromises);

        const ipMap = results.reduce((acc, { hostname, ip }) => {
            acc[hostname] = ip;
            return acc;
        }, {} as Record<string, string | null>);

        return NextResponse.json({
            success: true,
            ips: ipMap
        });
    } catch (error) {
        console.error(error);

        return NextResponse.json(
            {
                success: false,
                error: 'Failed to resolve hostnames'
            },
            { status: 500 }
        );
    }
}
