// src/app/api/analyses/[host]/history/route.ts

import { NextRequest, NextResponse } from 'next/server';

import dbConnect from '@/libs/mongodb';
import AnalysisResult from '@/models/AnalysisResult';

export async function GET(request: NextRequest, { params }: { params: Promise<{ host: string }> }) {
    try {
        await dbConnect();

        const { host } = await params;
        const decodedHost = decodeURIComponent(host);

        const url = new URL(request.url);
        const limit = parseInt(url.searchParams.get('limit') || '5');

        const analyses = await AnalysisResult.find({
            host: decodedHost
        })
            .sort({ createdAt: -1 })
            .limit(limit)
            .select('_id host createdAt processingTime');

        const formattedAnalyses = analyses.map((analysis) => ({
            _id: analysis._id.toString(),
            host: analysis.host,
            createdAt: analysis.createdAt,
            processingTime: analysis.processingTime
        }));

        return NextResponse.json({
            success: true,
            data: {
                analyses: formattedAnalyses,
                total: formattedAnalyses.length
            }
        });
    } catch (error) {
        console.error(error);

        return NextResponse.json(
            {
                success: false,
                error: 'Failed to fetch analysis history'
            },
            { status: 500 }
        );
    }
}
