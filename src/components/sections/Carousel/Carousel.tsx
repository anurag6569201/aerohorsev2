import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, animate, useSpring, useScroll, useMotionValueEvent, type PanInfo } from 'framer-motion';
import { ChevronRight, ChevronLeft } from 'lucide-react';

import "./Carousel.css";

/**
 * Scales the fixed-pixel 3D carousel geometry down on smaller viewports
 * and reduces segment count on narrow / coarse-pointer devices so the
 * ring never overflows phones and stays cheap to composite.
 */
const CAROUSEL_DESIGN_WIDTH = 1440;

function useCarouselViewport(designWidth = CAROUSEL_DESIGN_WIDTH) {
  const [state, setState] = useState(() => ({
    scale: 1,
    isCompact: false,
  }));

  useEffect(() => {
    const update = () => {
      const vw = window.innerWidth;
      setState({
        scale: Math.min(1, vw / designWidth),
        isCompact: vw <= 768,
      });
    };
    update();
    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
    };
  }, [designWidth]);

  return state;
}

export const CurvedBanner = ({ 
  src, 
  totalWidth = 1200, 
  height = 300, 
  radius = 1000, 
  segments = 36,
  overlay
}: { 
  src: string; 
  totalWidth?: number; 
  height?: number | string; 
  radius?: number; 
  segments?: number; 
  overlay?: React.ReactNode;
}) => {
  const segmentWidth = totalWidth / segments;
  const anglePerSegment = (totalWidth / radius) * (180 / Math.PI) / segments;

  return (
    <div 
      className="curved-banner-container"
      style={{ width: totalWidth, height, transformStyle: 'preserve-3d' }}
    >
      <div 
        className="curved-banner-inner"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {Array.from({ length: segments }).map((_, i) => {
          const offset = i - (segments - 1) / 2;
          const angle = offset * anglePerSegment;
          const maxAngle = ((segments - 1) / 2) * anglePerSegment;
          
          return (
            <div
              key={i}
              className="curved-banner-segment"
              style={{
                width: segmentWidth + 1.5, 
                height: '100%',
                backgroundImage: `url(${src})`,
                backgroundPosition: `-${i * segmentWidth}px center`,
                backgroundSize: `${totalWidth}px 100%`,
                transform: `translateZ(${radius}px) rotateY(${-angle}deg) translateZ(${-radius}px)`,
                backfaceVisibility: 'hidden',
                borderTopLeftRadius: i === 0 ? '12px' : '0',
                borderBottomLeftRadius: i === 0 ? '12px' : '0',
                borderTopRightRadius: i === segments - 1 ? '12px' : '0',
                borderBottomRightRadius: i === segments - 1 ? '12px' : '0',
                boxShadow: i === 0 || i === segments - 1 ? '0 0 30px rgba(0,0,0,0.5)' : 'none'
              }}
            >
               <div 
                className="curved-banner-segment-overlay" 
                style={{ 
                  background: 'black', 
                  opacity: Math.abs(angle/maxAngle) * 0.3,
                  position: 'absolute',
                  inset: 0,
                  zIndex: 5
                 }}
              />
              {overlay && (
                <div style={{
                  position: 'absolute',
                  width: totalWidth,
                  height: '100%',
                  left: -(i * segmentWidth),
                  top: 0,
                  pointerEvents: 'none',
                  zIndex: 10
                }}>
                  {overlay}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default function CinematicCarousel({
  images,
  overlays,
  totalWidth = 1600,
  bannerHeight = 240,
  radius = 800,
  segments = 48,
  carouselRadius = 800,
  scale = 1.666,
  showControls = false,
  enableCursorLens = false,
  className = "",
  designWidth = CAROUSEL_DESIGN_WIDTH
}: {
  images: string[];
  overlays?: React.ReactNode[];
  totalWidth?: number;
  bannerHeight?: number | string;
  radius?: number;
  segments?: number;
  carouselRadius?: number;
  scale?: number;
  showControls?: boolean;
  /** Show the circular image lens cursor on hover (desktop pointer only). */
  enableCursorLens?: boolean;
  className?: string;
  /** Viewport width at which the carousel renders at its designed scale.
   *  Narrower viewports shrink proportionally. Use a smaller value for
   *  carousels whose banners are already narrow. */
  designWidth?: number;
}) {
  const rotation = useMotionValue(0);
  const smoothRotation = useSpring(rotation, { stiffness: 60, damping: 20, mass: 1 });
  const { scale: viewportScale, isCompact } = useCarouselViewport(designWidth);
  const effectiveScale = scale * viewportScale;
  const effectiveSegments = isCompact ? Math.max(12, Math.round(segments / 2)) : segments;

  const handlePan = (_: PointerEvent, info: PanInfo) => {
    rotation.set(rotation.get() + info.delta.x * 0.2);
  };

  const anglePerItem = 360 / images.length;

  const snapToNearest = (direction: number) => {
    const current = rotation.get();
    const target = Math.round(current / anglePerItem) * anglePerItem + (direction * anglePerItem);
    animate(rotation, target, { type: "spring", stiffness: 50, damping: 18 });
  };

  const handlePanEnd = (_: PointerEvent, info: PanInfo) => {
    const velocity = info.velocity.x;
    const current = rotation.get();
    const projected = current + velocity * 0.15;
    const target = Math.round(projected / anglePerItem) * anglePerItem;
    
    animate(rotation, target, {
      type: "spring",
      stiffness: 40,
      damping: 20,
      mass: 1,
    });
  };

  const { scrollY } = useScroll();
  const lastScrollY = useRef(0);

  useMotionValueEvent(scrollY, "change", (latest) => {
    const delta = latest - lastScrollY.current;
    lastScrollY.current = latest;
    rotation.set(rotation.get() - delta * 0.15);
  });

  useEffect(() => {
    let scrollTimeout: ReturnType<typeof setTimeout>;
    const unsubscribe = scrollY.on("change", () => {
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        const current = rotation.get();
        const target = Math.round(current / anglePerItem) * anglePerItem;
        animate(rotation, target, { type: "spring", stiffness: 40, damping: 20 });
      }, 500);
    });
    
    return () => {
      unsubscribe();
      clearTimeout(scrollTimeout);
    };
  }, [scrollY, rotation, anglePerItem]);

  const navLeft = () => snapToNearest(1);
  const navRight = () => snapToNearest(-1);

  const useCursorLens = enableCursorLens && !isCompact;
  const useDragPane = !useCursorLens;

  return (
    <div
      className={`carousel-container${useCursorLens ? ' carousel-container--cursor-lens' : ''} ${className}`}
      style={{ perspective: '1200px' }}
    >
      {useDragPane && (
        <motion.div
          className="carousel-drag-pane"
          onPan={handlePan}
          onPanEnd={handlePanEnd}
        />
      )}
      <motion.div 
        className="carousel-ring"
        style={{
          rotateY: smoothRotation,
          scale: effectiveScale,
          transformStyle: "preserve-3d"
        }}
        onPan={useCursorLens ? handlePan : undefined}
        onPanEnd={useCursorLens ? handlePanEnd : undefined}
      >
         {images.map((src, idx) => (
           <div 
             key={idx} 
             className="carousel-item" 
             data-cursor-image={useCursorLens ? src : undefined}
             style={{ 
               transform: `rotateY(${idx * anglePerItem}deg) translateZ(${-carouselRadius}px)`, 
               transformStyle: 'preserve-3d' 
             }}
           >
             <CurvedBanner 
               src={src} 
               totalWidth={totalWidth}
               height={bannerHeight}
               radius={radius}
               segments={effectiveSegments}
               overlay={overlays ? overlays[idx] : undefined}
             />
           </div>
         ))}
      </motion.div>

      {showControls && (
        <div className="carousel-controls">
          <button type="button" className="control-btn" onClick={navLeft} aria-label="Previous">
            <ChevronLeft size={20} />
          </button>
          <button type="button" className="control-btn" onClick={navRight} aria-label="Next">
            <ChevronRight size={20} />
          </button>
        </div>
      )}
    </div>
  );
}
