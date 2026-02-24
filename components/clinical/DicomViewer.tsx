"use client";

import React, { useEffect, useRef, useState } from 'react';
import { Loader2, ZoomIn, ZoomOut, Move, Contrast, RefreshCcw } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DicomViewerProps {
    imageId: string; // The Cornerstone WADO image ID (e.g. 'wadouri:http://...')
}

export default function DicomViewer({ imageId }: DicomViewerProps) {
    const elementRef = useRef<HTMLDivElement>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [activeTool, setActiveTool] = useState<string>('Zoom'); // Default to Wwwc/Contrast in real app, Zoom for demo

    // We must load Cornerstone dynamically on the client because it requires the window/DOM object.
    useEffect(() => {
        let isMounted = true;

        async function initCornerstone() {
            try {
                if (!elementRef.current) return;

                // Dynamic imports — handle both ESM default and CJS module shapes
                const csModule = await import('cornerstone-core');
                const cornerstone = (csModule.default ?? csModule) as any;

                const csToolsModule = await import('cornerstone-tools');
                const cornerstoneTools = (csToolsModule.default ?? csToolsModule) as any;

                const csWADOModule = await import('cornerstone-wado-image-loader');
                const cornerstoneWADOImageLoader = (csWADOModule.default ?? csWADOModule) as any;

                const dicomParserModule = await import('dicom-parser');
                const dicomParser = (dicomParserModule.default ?? dicomParserModule) as any;

                const hammerModule = await import('hammerjs');
                const Hammer = (hammerModule.default ?? hammerModule) as any;

                const csMathModule = await import('cornerstone-math');
                const cornerstoneMath = (csMathModule.default ?? csMathModule) as any;

                // 1. Initialize cornerstone-tools externals
                cornerstoneTools.external.cornerstone = cornerstone;
                cornerstoneTools.external.Hammer = Hammer;
                cornerstoneTools.external.cornerstoneMath = cornerstoneMath;
                cornerstoneTools.init({ showSVGCursors: true });

                // 2. Configure WADO Image Loader
                cornerstoneWADOImageLoader.external.cornerstone = cornerstone;
                cornerstoneWADOImageLoader.external.dicomParser = dicomParser;

                // Disable web workers — Next.js cannot resolve worker bundle paths without
                // explicit next.config.js worker setup. Single-threaded decode is fine for viewer.
                cornerstoneWADOImageLoader.configure({
                    useWebWorkers: false,
                    decodeConfig: { usePDFJS: false },
                });

                // 3. Enable the DOM element
                cornerstone.enable(elementRef.current);

                // 4. Load + display the image
                const image = await cornerstone.loadAndCacheImage(imageId);
                if (!isMounted) return;
                cornerstone.displayImage(elementRef.current, image);

                // 5. Register and activate tools
                cornerstoneTools.addTool(cornerstoneTools.WwwcTool);
                cornerstoneTools.addTool(cornerstoneTools.ZoomTool);
                cornerstoneTools.addTool(cornerstoneTools.PanTool);

                cornerstoneTools.setToolActive('Wwwc', { mouseButtonMask: 1 });
                cornerstoneTools.setToolActive('Zoom', { mouseButtonMask: 2 });
                cornerstoneTools.setToolActive('Pan',  { mouseButtonMask: 4 });

                setIsLoading(false);

            } catch (err: unknown) {
                const e = err as any;
                console.error("Cornerstone Initialization Error:", e?.message ?? e, e?.stack);
                if (isMounted) {
                    setError(
                        e?.message
                            ? `DICOM load failed: ${e.message}`
                            : "Failed to load DICOM image. Ensure the file URL is valid and CORS is configured."
                    );
                    setIsLoading(false);
                }
            }
        }

        initCornerstone();

        return () => {
            isMounted = false;
            if (elementRef.current) {
                import('cornerstone-core').then(m => {
                    const cs = (m.default ?? m) as any;
                    cs.disable(elementRef.current!);
                });
            }
        };
    }, [imageId]);

    const handleToolChange = (toolName: string) => {
        setActiveTool(toolName);
        import('cornerstone-tools').then(m => {
            const t = (m.default ?? m) as any;
            t.setToolPassive('Wwwc');
            t.setToolPassive('Zoom');
            t.setToolPassive('Pan');
            t.setToolActive(toolName, { mouseButtonMask: 1 });
        });
    };

    const handleReset = () => {
        if (!elementRef.current) return;
        import('cornerstone-core').then(m => {
            const cs = (m.default ?? m) as any;
            cs.reset(elementRef.current!);
        });
    };

    return (
        <div className="flex flex-col h-full bg-[#1A1C1E] rounded-3xl overflow-hidden border border-white/10 shadow-2xl relative">

            {/* Top Toolbar */}
            <div className="h-14 bg-[#23262A] border-b border-white/5 flex items-center justify-between px-4 z-10 shrink-0">
                <div className="flex items-center gap-1">
                    <ToolbarButton
                        icon={<Contrast size={18} />}
                        label="Windowing (Contrast)"
                        isActive={activeTool === 'Wwwc'}
                        onClick={() => handleToolChange('Wwwc')}
                    />
                    <ToolbarButton
                        icon={<ZoomIn size={18} />}
                        label="Zoom"
                        isActive={activeTool === 'Zoom'}
                        onClick={() => handleToolChange('Zoom')}
                    />
                    <ToolbarButton
                        icon={<Move size={18} />}
                        label="Pan"
                        isActive={activeTool === 'Pan'}
                        onClick={() => handleToolChange('Pan')}
                    />
                </div>

                <div className="flex items-center gap-3">
                    <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest hidden md:inline-block">DICOM Viewer v1.0</span>
                    <div className="w-px h-6 bg-white/10 mx-1" />
                    <button
                        onClick={handleReset}
                        className="p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-colors group flex items-center gap-2"
                        title="Reset View"
                    >
                        <RefreshCcw size={16} className="group-active:-rotate-180 transition-transform duration-300" />
                        <span className="text-xs font-bold">Reset</span>
                    </button>
                </div>
            </div>

            {/* Viewer Canvas Container */}
            <div
                className="flex-1 w-full relative bg-black cornerstone-enabled-image"
                ref={elementRef}
                onContextMenu={(e) => e.preventDefault()} // Prevent right-click menu over the canvas
            >
                {/* Loading State Overlay */}
                {isLoading && (
                    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#1A1C1E]/80 backdrop-blur-sm">
                        <Loader2 size={48} className="text-[#A2D5E6] animate-spin mb-4" />
                        <p className="text-[#A2D5E6] font-bold tracking-widest text-sm uppercase">Decoding DICOM Payload</p>
                    </div>
                )}

                {/* Error State Overlay */}
                {error && (
                    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#1A1C1E]/90 p-8 text-center">
                        <div className="h-16 w-16 rounded-full border-2 border-red-500/30 flex items-center justify-center text-red-500 mb-4 bg-red-500/10">
                            <span className="font-bold text-xl">!</span>
                        </div>
                        <p className="text-red-400 font-bold mb-2">View Error</p>
                        <p className="text-white/50 text-xs max-w-sm">{error}</p>
                    </div>
                )}

                {/* Patient/Imaging Meta Overlay (Simulated) */}
                {!isLoading && !error && (
                    <>
                        <div className="absolute top-4 left-4 z-10 pointer-events-none">
                            <p className="text-white/80 font-mono text-[10px] drop-shadow-md">PATIENT: Mock-123</p>
                            <p className="text-white/80 font-mono text-[10px] drop-shadow-md">DOB: 1980-05-14</p>
                        </div>
                        <div className="absolute bottom-4 right-4 z-10 pointer-events-none text-right">
                            <p className="text-[#A2D5E6]/80 font-mono text-[10px] drop-shadow-md">SERIES: T1_AXIAL</p>
                            <p className="text-[#A2D5E6]/80 font-mono text-[10px] drop-shadow-md">THICKNESS: 5.0mm</p>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

// Sub-component for Toolbar Buttons
function ToolbarButton({ icon, label, isActive, onClick }: { icon: React.ReactNode, label: string, isActive: boolean, onClick: () => void }) {
    return (
        <button
            onClick={onClick}
            title={label}
            className={cn(
                "p-2.5 rounded-lg transition-all flex items-center gap-2",
                isActive
                    ? "bg-[#A2D5E6]/20 text-[#A2D5E6] shadow-inner"
                    : "text-white/60 hover:text-white hover:bg-white/5"
            )}
        >
            {icon}
            {isActive && <span className="text-xs font-bold pr-1">{label.split(' ')[0]}</span>}
        </button>
    );
}
