// src/utils/generate-mermaid.ts

import type { DNSLookupResult } from '@/types';
import { getIPv4CIDRRange, getIPv6CIDRRange } from '@/utils/get-ip-ranges';

const resolveHostnamesToIPs = async (hostnames: string[]): Promise<Record<string, string | null>> => {
    if (hostnames.length === 0) {
        return {};
    }

    try {
        const response = await fetch('/api/resolve-ip', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ hostnames })
        });

        if (response.ok) {
            const data = await response.json();
            return data.ips || {};
        }
    } catch (error) {
        console.error(error);
    }

    const fallbackResult: Record<string, string | null> = {};
    hostnames.forEach((hostname) => {
        fallbackResult[hostname] = null;
    });
    return fallbackResult;
};

export const generateMermaidDiagram = async (data: DNSLookupResult) => {
    let mermaid = 'graph TD\n';

    mermaid += "%%{init: {'theme': 'dark', 'themeVariables': {'primaryColor': '#1e3a8a'}}}%%\n\n";
    mermaid += `  Domain("${data.host}")\n`;

    const nsHostnames = data.records.NS;
    const mxHostnames = data.records.MX.map((mx) => mx.exchange);
    const allHostnames = [...nsHostnames, ...mxHostnames];

    const ipMap = await resolveHostnamesToIPs(allHostnames);

    const nsIPs = nsHostnames.map((hostname) => ipMap[hostname] || null);
    const mxIPs = mxHostnames.map((hostname) => ipMap[hostname] || null);

    if (data.records.NS.length > 0) {
        mermaid += `  DNS_Group[DNS]\n`;
        mermaid += `  Domain --> DNS_Group\n`;

        data.records.NS.forEach((ns, index) => {
            const ip = nsIPs[index];
            mermaid += `  NS_Hostname${index + 1}["${ns}"]\n`;
            mermaid += `  DNS_Group --> NS_Hostname${index + 1}\n`;

            if (ip) {
                const netRange = ip.includes(':') ? getIPv6CIDRRange(ip) : getIPv4CIDRRange(ip);
                mermaid += `  NS_IP${index + 1}["${ip}<br/>net: ${netRange}"]\n`;
                mermaid += `  NS_Hostname${index + 1} --> NS_IP${index + 1}\n`;
            } else {
                mermaid += `  NS_Fallback${index + 1}["DNS Server"]\n`;
                mermaid += `  NS_Hostname${index + 1} --> NS_Fallback${index + 1}\n`;
            }
        });
    }

    if (data.records.A.length > 0) {
        mermaid += `  A_Group[A]\n`;
        mermaid += `  Domain --> A_Group\n`;

        data.records.A.forEach((ip, index) => {
            const netRange = getIPv4CIDRRange(ip);
            mermaid += `  A${index + 1}["${ip}<br/>net: ${netRange}"]\n`;
            mermaid += `  A_Group --> A${index + 1}\n`;
        });
    }

    if (data.records.AAAA.length > 0) {
        mermaid += `  AAAA_Group[AAAA]\n`;
        mermaid += `  Domain --> AAAA_Group\n`;

        data.records.AAAA.forEach((ip, index) => {
            const netRange = getIPv6CIDRRange(ip);
            mermaid += `  AAAA${index + 1}["${ip}<br/>net: ${netRange}"]\n`;
            mermaid += `  AAAA_Group --> AAAA${index + 1}\n`;
        });
    }

    if (data.records.MX.length > 0) {
        mermaid += `  MX_Group[MX]\n`;
        mermaid += `  Domain --> MX_Group\n`;

        data.records.MX.forEach((mx, index) => {
            const ip = mxIPs[index];
            mermaid += `  MX_Hostname${index + 1}["${mx.priority} ${mx.exchange}"]\n`;
            mermaid += `  MX_Group --> MX_Hostname${index + 1}\n`;

            if (ip) {
                const netRange = ip.includes(':') ? getIPv6CIDRRange(ip) : getIPv4CIDRRange(ip);
                mermaid += `  MX_IP${index + 1}["${ip}<br/>net: ${netRange}"]\n`;
                mermaid += `  MX_Hostname${index + 1} --> MX_IP${index + 1}\n`;
            } else {
                mermaid += `  MX_Fallback${index + 1}["Mail Server"]\n`;
                mermaid += `  MX_Hostname${index + 1} --> MX_Fallback${index + 1}\n`;
            }
        });
    }

    if (
        data.records.NS.length === 0 &&
        data.records.A.length === 0 &&
        data.records.AAAA.length === 0 &&
        data.records.MX.length === 0
    ) {
        mermaid += '  NoRecords[No DNS records found]\n';
        mermaid += '  Domain --> NoRecords\n';
    }

    mermaid += '\n  %% Style definitions\n';
    mermaid += '  classDef primary fill:#1e3a8a,color:#fff,stroke:#1d4ed8\n';
    mermaid += '  classDef success fill:#065f46,color:#fff,stroke:#10b981\n';
    mermaid += '  classDef info fill:#1e40af,color:#fff,stroke:#3b82f6\n';
    mermaid += '  classDef warning fill:#92400e,color:#fff,stroke:#f59e0b\n';
    mermaid += '  classDef dark fill:#6b7280,color:#fff,stroke:#9ca3af\n';

    mermaid += '  classDef ns-color fill:#22d3ee,color:#000,stroke:#06b6d4\n';
    mermaid += '  classDef mx-color fill:#fbbf24,color:#000,stroke:#f59e0b\n';
    mermaid += '  classDef a-color fill:#34d399,color:#000,stroke:#10b981\n';
    mermaid += '  classDef aaaa-color fill:#60a5fa,color:#000,stroke:#3b82f6\n';
    mermaid += '  classDef fallback fill:#9ca3af,color:#000,stroke:#6b7280\n';

    mermaid += '\n  %% Apply classes\n';
    mermaid += '  class Domain primary\n';
    mermaid += '  class DNS_Group dark\n';
    mermaid += '  class A_Group success\n';
    mermaid += '  class AAAA_Group info\n';
    mermaid += '  class MX_Group warning\n';
    mermaid += '  class NoRecords dark\n';

    if (data.records.A.length > 0) {
        data.records.A.forEach((_, index) => {
            mermaid += `  class A${index + 1} a-color\n`;
        });
    }

    if (data.records.AAAA.length > 0) {
        data.records.AAAA.forEach((_, index) => {
            mermaid += `  class AAAA${index + 1} aaaa-color\n`;
        });
    }

    if (data.records.NS.length > 0) {
        data.records.NS.forEach((_, index) => {
            mermaid += `  class NS_Hostname${index + 1} ns-color\n`;

            if (nsIPs[index]) {
                mermaid += `  class NS_IP${index + 1} ns-color\n`;
            } else {
                mermaid += `  class NS_Fallback${index + 1} fallback\n`;
            }
        });
    }

    if (data.records.MX.length > 0) {
        data.records.MX.forEach((_, index) => {
            mermaid += `  class MX_Hostname${index + 1} mx-color\n`;

            if (mxIPs[index]) {
                mermaid += `  class MX_IP${index + 1} mx-color\n`;
            } else {
                mermaid += `  class MX_Fallback${index + 1} fallback\n`;
            }
        });
    }

    return mermaid;
};
