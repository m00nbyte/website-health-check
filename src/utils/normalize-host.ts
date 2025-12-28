// src/utils/normalize-host.ts

export function normalizeHost(input: string): string {
    if (!input || typeof input !== 'string') {
        return '';
    }

    const trimmed = input.trim();

    if (!trimmed) {
        return '';
    }

    const cleanInput = trimmed.replace(/^["']+|["']+$/g, '');

    try {
        let urlStr = cleanInput;

        if (!/^https?:\/\//i.test(urlStr)) {
            urlStr = 'https://' + urlStr;
        }

        return new URL(urlStr).hostname.toLowerCase().replace(/^www\./i, '');
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
        const domainMatch = cleanInput.match(
            /^(?:https?:\/\/)?(?:www\.)?([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+)/i
        );

        if (domainMatch && domainMatch[1]) {
            const hostname = domainMatch[1].toLowerCase();
            return hostname.replace(/^www\./i, '');
        }

        return cleanInput.toLowerCase();
    }
}
