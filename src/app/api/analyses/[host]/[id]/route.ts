// src/app/api/analyses/[host]/[id]/route.ts

import { NextRequest, NextResponse } from 'next/server';

import dbConnect from '@/libs/mongodb';
import AnalysisResult from '@/models/AnalysisResult';

export async function GET(request: NextRequest, { params }: { params: Promise<{ host: string; id: string }> }) {
    try {
        await dbConnect();

        const { host, id } = await params;
        const decodedHost = decodeURIComponent(host);

        const analysis = await AnalysisResult.findOne({
            _id: id,
            host: decodedHost
        });

        if (!analysis) {
            return NextResponse.json(
                {
                    success: false,
                    error: 'Analysis not found'
                },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            data: analysis.results,
            processingTime: analysis.processingTime,
            cached: false
        });
    } catch (error) {
        console.error(error);

        return NextResponse.json(
            {
                success: false,
                error: 'Failed to fetch historical analysis'
            },
            { status: 500 }
        );
    }
}
