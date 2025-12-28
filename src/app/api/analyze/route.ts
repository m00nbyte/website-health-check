// src/app/api/analyze/route.ts

import { NextRequest, NextResponse } from 'next/server';

import { performCompleteAnalysis } from '@/libs/analyze';
import { getCachedAnalysis, saveAnalysisResult } from '@/utils/analysis-storage';
import { normalizeHost } from '@/utils/normalize-host';

export async function POST(request: NextRequest) {
    const startTime = Date.now();

    try {
        const body = await request.json();
        const { host } = body;

        if (!host || typeof host !== 'string') {
            return NextResponse.json({ error: 'Host is required' }, { status: 400 });
        }

        const normalizedHost = normalizeHost(host);

        if (!normalizedHost) {
            return NextResponse.json({ error: 'Invalid hostname provided' }, { status: 400 });
        }

        const cachedResult = await getCachedAnalysis(normalizedHost, 10);

        if (cachedResult) {
            const cacheAgeMs = Date.now() - new Date(cachedResult.createdAt).getTime();
            const cacheAgeSeconds = Math.floor(cacheAgeMs / 1000);
            const cacheAgeMinutes = Math.floor(cacheAgeMs / 60000);
            const cacheAgeRemainingMs = Math.max(0, 10 * 60 * 1000 - cacheAgeMs);
            const cacheAgeRemainingSeconds = Math.floor(cacheAgeRemainingMs / 1000);

            return NextResponse.json({
                success: true,
                data: cachedResult.results,
                processingTime: Date.now() - startTime,
                cached: true,
                analysisId: cachedResult._id.toString(),
                cacheInfo: {
                    ageMs: cacheAgeMs,
                    ageSeconds: cacheAgeSeconds,
                    ageMinutes: cacheAgeMinutes,
                    createdAt: cachedResult.createdAt,
                    originalProcessingTime: cachedResult.processingTime || 0,
                    expiresInMs: cacheAgeRemainingMs,
                    expiresInSeconds: cacheAgeRemainingSeconds,
                    expiresInMinutes: Math.floor(cacheAgeRemainingSeconds / 60)
                }
            });
        }

        const result = await performCompleteAnalysis(normalizedHost);
        const processingTime = Date.now() - startTime;

        const savedAnalysis = await saveAnalysisResult({
            host: normalizedHost,
            results: result,
            processingTime
        });

        return NextResponse.json({
            success: true,
            data: result,
            processingTime,
            cached: false,
            analysisId: savedAnalysis
        });
    } catch (error) {
        const message = (error as Error).message;

        return NextResponse.json(
            {
                error: 'Analysis failed',
                details: message
            },
            { status: 500 }
        );
    }
}
