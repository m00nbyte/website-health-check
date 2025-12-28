// src/models/AnalysisResult.ts

import mongoose, { Document, Schema } from 'mongoose';

export interface IAnalysisResult extends Document {
    host: string;
    results: {
        dns?: unknown;
        ssl?: unknown;
        hsts?: unknown;
        http2?: unknown;
        ping?: unknown;
        httpHeaders?: unknown;
        errors?: {
            dns?: string;
            ssl?: string;
            hsts?: string;
            http2?: string;
            ping?: string;
            httpHeaders?: string;
        };
    };
    processingTime?: number;
    createdAt: Date;
    updatedAt: Date;
}

const AnalysisResultSchema = new Schema<IAnalysisResult>(
    {
        host: {
            type: String,
            required: true,
            trim: true,
            index: true
        },
        results: {
            type: Schema.Types.Mixed,
            required: true
        },
        processingTime: {
            type: Number
        }
    },
    {
        timestamps: true
    }
);

AnalysisResultSchema.index({ createdAt: -1 });
AnalysisResultSchema.index({ host: 1, createdAt: -1 });

export default mongoose.models.AnalysisResult || mongoose.model<IAnalysisResult>('Result', AnalysisResultSchema);
