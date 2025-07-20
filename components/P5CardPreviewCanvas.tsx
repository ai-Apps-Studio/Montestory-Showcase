/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useEffect, useRef } from 'react';
// import p5 from 'p5';
// import { p5CardPreviewSketch, P5CardPreviewSketchInstance } from './p5CardPreviewSketch';

// NOTE: This component is currently not used in the main application flow (index.tsx)
// as of the latest changes for the Step 3 preview. It's kept for potential future use
// or if a more complex p5.js based preview is desired elsewhere.

export interface SuggestedItemForP5 {
  id: string;
  imageUrl: string;
  userLabel: string;
}

interface P5CardPreviewCanvasProps {
  items: SuggestedItemForP5[];
}

const P5CardPreviewCanvas: React.FC<P5CardPreviewCanvasProps> = ({ items }) => {
  const canvasRef = useRef<HTMLDivElement>(null);
  // const p5InstanceRef = useRef<P5CardPreviewSketchInstance | null>(null);

  useEffect(() => {
    // if (p5InstanceRef.current) {
    //   p5InstanceRef.current.remove();
    //   p5InstanceRef.current = null;
    // }
    //
    // if (canvasRef.current && items.length > 0) {
    //   while (canvasRef.current.firstChild) {
    //     canvasRef.current.removeChild(canvasRef.current.firstChild);
    //   }
    //   p5InstanceRef.current = new p5(
    //     (p: p5) => p5CardPreviewSketch(p as P5CardPreviewSketchInstance, items, canvasRef.current!),
    //     canvasRef.current
    //   ) as P5CardPreviewSketchInstance;
    // }
    //
    // return () => {
    //   if (p5InstanceRef.current) {
    //     p5InstanceRef.current.remove();
    //     p5InstanceRef.current = null;
    //   }
    // };
  }, [items]);

  return (
    <div 
        ref={canvasRef} 
        className="w-full min-h-[600px] md:min-h-[700px] lg:min-h-[800px] aspect-auto flex justify-center items-center overflow-auto bg-stone-100 rounded-lg shadow-inner border border-stone-200 p-4"
        aria-label="Digital preview of 30 generated cards"
        role="img"
    >
    </div>
  );
};

export default P5CardPreviewCanvas;