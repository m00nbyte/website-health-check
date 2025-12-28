// src/components/MermaidDiagram.tsx

'use client';

import { useEffect, useRef } from 'react';

let mermaidLoaded = false;

export default function BasicMermaid({ chart }: { chart: string }) {
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const render = async () => {
            if (!chart || !containerRef.current) return;

            try {
                containerRef.current.innerHTML = '<div class="text-center p-4 text-stone-300">Loading diagram...</div>';

                const mermaid = await import('mermaid');

                if (!mermaidLoaded) {
                    mermaid.default.initialize({
                        startOnLoad: false,
                        theme: 'dark',
                        securityLevel: 'loose'
                    });
                    mermaidLoaded = true;
                }

                const element = document.createElement('div');
                element.className = 'mermaid';
                element.textContent = chart;

                containerRef.current.innerHTML = '';
                containerRef.current.appendChild(element);

                await mermaid.default.run({
                    nodes: [element]
                });
            } catch (error) {
                console.error(error);

                if (containerRef.current) {
                    containerRef.current.innerHTML = `
                        <div class="text-center p-4 text-rose-400">
                            Error generating chart.
                        </div>
                    `;
                }
            }
        };

        const timer = setTimeout(render, 100);

        return () => clearTimeout(timer);
    }, [chart]);

    return <div ref={containerRef} className="p-4 bg-stone-800 rounded-lg" />;
}
