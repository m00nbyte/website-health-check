// src/utils/get-ip-ranges.ts

export const getIPv4CIDRRange = (ip: string): string => {
    try {
        const parts = ip.split('.').map(Number);
        if (parts.length !== 4) return 'Unknown';

        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const [first, second, third, fourth] = parts;

        if (first === 10) return '10.0.0.0/8';
        if (first === 172 && second >= 16 && second <= 31) return `172.${second}.0.0/16`;
        if (first === 192 && second === 168) return `192.168.${third}.0/24`;

        if (first === 100 && second >= 64 && second <= 127) return `100.${second}.0.0/10`;
        if (first === 169 && second === 254) return `169.254.${third}.0/16`;

        if (first >= 1 && first <= 126) return `${first}.0.0.0/8`;
        if (first >= 128 && first <= 191) return `${first}.${second}.0.0/16`;
        if (first >= 192 && first <= 223) return `${first}.${second}.${third}.0/24`;
        if (first >= 224 && first <= 255) return `${first}.${second}.${third}.0/24`;

        return `${first}.${second}.${third}.0/24`;
    } catch {
        return 'Unknown';
    }
};

export const getIPv6CIDRRange = (ip: string): string => {
    try {
        let normalized = ip.toLowerCase();

        if (normalized.includes('::')) {
            const parts = normalized.split('::');
            const left = parts[0] ? parts[0].split(':').filter(Boolean) : [];
            const right = parts[1] ? parts[1].split(':').filter(Boolean) : [];
            const zeroCount = 8 - (left.length + right.length);
            const zeros = Array(zeroCount).fill('0000');
            const fullParts = [...left, ...zeros, ...right];
            normalized = fullParts.join(':');
        }

        const parts = normalized.split(':').filter(Boolean);
        if (parts.length !== 8) return 'Unknown';

        const firstHextet = parseInt(parts[0], 16);

        if (normalized.startsWith('2001:')) {
            if (normalized.startsWith('2001:0db8:')) return '2001:db8::/32';
            if (normalized.startsWith('2001:20::')) return '2001:20::/28';
            return `2001:${parts[0].substring(0, 2)}${parts[0].substring(2, 4)}::/32`;
        }

        if (normalized.startsWith('2002:')) return '2002::/16';
        if (normalized.startsWith('2606:4700:')) return '2606:4700::/32';
        if (normalized.startsWith('2803:6080:')) return '2803:6080::/32';
        if (normalized.startsWith('2a06:98c0:')) return '2a06:98c0::/29';
        if (normalized.startsWith('2c0f:f248:')) return '2c0f:f248::/32';
        if (normalized.startsWith('2001:4860:')) return '2001:4860::/32';
        if (normalized.startsWith('2404:6800:')) return '2404:6800::/32';
        if (normalized.startsWith('2607:f8b0:')) return '2607:f8b0::/32';
        if (normalized.startsWith('2a00:1450:')) return '2a00:1450::/32';
        if (normalized.startsWith('fc00:')) return 'fc00::/7';
        if (normalized.startsWith('fe80:')) return 'fe80::/10';
        if (normalized.startsWith('ff00:')) return 'ff00::/8';

        if (normalized.startsWith('fd')) {
            const secondHextet = parts[1];
            return `fd${parts[0].substring(2)}:${secondHextet.substring(0, 2)}${secondHextet.substring(2, 4)}::/48`;
        }

        if (firstHextet >= 0x2000 && firstHextet <= 0x3fff) {
            return `${parts[0]}:${parts[1]}::/32`;
        }

        return `${parts[0]}:${parts[1]}:${parts[2]}::/48`;
    } catch {
        return 'Unknown';
    }
};
