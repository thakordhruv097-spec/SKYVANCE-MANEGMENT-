import React, { useEffect, useId, useRef, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';
import { buildGoogleMapsUrl } from '../utils/projectHelpers';

interface LocationMapProps {
  location?: string;
  coordinates?: string;
  googleMapsUrl?: string;
  defaultExpanded?: boolean;
  className?: string;
}

export const LocationMap: React.FC<LocationMapProps> = ({
  location = 'Ahmedabad, Gujarat',
  coordinates = '23.0225° N, 72.5714° E',
  googleMapsUrl,
  defaultExpanded = false,
  className = '',
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const containerRef = useRef<HTMLDivElement>(null);
  const gridPatternId = useId();

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useTransform(mouseY, [-50, 50], [8, -8]);
  const rotateY = useTransform(mouseX, [-50, 50], [-8, 8]);

  const springRotateX = useSpring(rotateX, { stiffness: 300, damping: 30 });
  const springRotateY = useSpring(rotateY, { stiffness: 300, damping: 30 });

  const resolvedMapsHref = buildGoogleMapsUrl(location, coordinates, googleMapsUrl);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    mouseX.set(e.clientX - centerX);
    mouseY.set(e.clientY - centerY);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
    setIsHovered(false);
  };

  useEffect(() => {
    if (!isExpanded) return;

    const collapse = () => {
      setIsExpanded(false);
      setIsHovered(false);
      mouseX.set(0);
      mouseY.set(0);
    };

    // Snapshot ancestor scroll offsets at expand time so async pre-click scroll events cannot auto-collapse the card.
    const ancestorOffsets = new Map<Element, { top: number; left: number }>();
    let node: HTMLElement | null = containerRef.current?.parentElement ?? null;
    while (node) {
      ancestorOffsets.set(node, { top: node.scrollTop, left: node.scrollLeft });
      node = node.parentElement;
    }
    const initialWindowOffset = { x: window.scrollX, y: window.scrollY };

    const handleScroll = (event: Event) => {
      const target = event.target;
      if (target === window || target === document) {
        if (
          Math.abs(window.scrollY - initialWindowOffset.y) > 1 ||
          Math.abs(window.scrollX - initialWindowOffset.x) > 1
        ) {
          collapse();
        }
        return;
      }
      if (target instanceof Element) {
        const baseline = ancestorOffsets.get(target);
        if (
          baseline &&
          (Math.abs(target.scrollTop - baseline.top) > 1 ||
            Math.abs(target.scrollLeft - baseline.left) > 1)
        ) {
          collapse();
        }
      }
    };

    const handleOutsidePointerDown = (event: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        collapse();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        collapse();
      }
    };

    document.addEventListener('pointerdown', handleOutsidePointerDown, true);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', handleScroll, { capture: true, passive: true });
    window.addEventListener('wheel', collapse, { passive: true });
    window.addEventListener('touchmove', collapse, { passive: true });

    return () => {
      document.removeEventListener('pointerdown', handleOutsidePointerDown, true);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', handleScroll, { capture: true });
      window.removeEventListener('wheel', collapse);
      window.removeEventListener('touchmove', collapse);
    };
  }, [isExpanded, mouseX, mouseY]);

  const handleToggleExpand = () => {
    setIsExpanded((prev) => !prev);
  };

  return (
    <motion.div
      ref={containerRef}
      className={`relative inline-block max-w-full cursor-pointer select-none ${className}`.trim()}
      style={{
        perspective: 1000,
      }}
      role="button"
      tabIndex={0}
      aria-expanded={isExpanded}
      aria-label={`Interactive client location map for ${location}`}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      onClick={handleToggleExpand}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleToggleExpand();
        }
      }}
    >
      <motion.div
        className="relative max-w-full overflow-hidden rounded-[20px] border border-[#282828] bg-[#121212] shadow-[0_14px_34px_rgba(0,0,0,0.55)] transition-colors hover:border-[#C0FF00]/45"
        style={{
          rotateX: springRotateX,
          rotateY: springRotateY,
          transformStyle: 'preserve-3d',
        }}
        animate={{
          width: isExpanded ? 360 : 256,
          height: isExpanded ? 260 : 140,
        }}
        transition={{
          type: 'spring',
          stiffness: 400,
          damping: 35,
        }}
      >
        {/* Subtle Obsidian gradient overlay */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#282828]/35 via-transparent to-[#0E0E0E]/60" />

        <AnimatePresence>
          {isExpanded && (
            <motion.div
              className="pointer-events-none absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
            >
              <div className="absolute inset-0 rounded-[20px] bg-[#181818]" />

              <svg
                className="absolute inset-0 h-full w-full"
                preserveAspectRatio="none"
              >
                {/* Main horizontal roads */}
                <motion.line
                  x1="0%"
                  y1="35%"
                  x2="100%"
                  y2="35%"
                  stroke="#C9CDD3"
                  strokeOpacity={0.25}
                  strokeWidth="4"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                />
                <motion.line
                  x1="0%"
                  y1="65%"
                  x2="100%"
                  y2="65%"
                  stroke="#C9CDD3"
                  strokeOpacity={0.25}
                  strokeWidth="4"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.8, delay: 0.3 }}
                />

                {/* Main vertical roads */}
                <motion.line
                  x1="30%"
                  y1="0%"
                  x2="30%"
                  y2="100%"
                  stroke="#8C9199"
                  strokeOpacity={0.22}
                  strokeWidth="3"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.6, delay: 0.4 }}
                />
                <motion.line
                  x1="70%"
                  y1="0%"
                  x2="70%"
                  y2="100%"
                  stroke="#8C9199"
                  strokeOpacity={0.22}
                  strokeWidth="3"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.6, delay: 0.5 }}
                />

                {/* Secondary streets */}
                {[20, 50, 80].map((y, i) => (
                  <motion.line
                    key={`h-${i}`}
                    x1="0%"
                    y1={`${y}%`}
                    x2="100%"
                    y2={`${y}%`}
                    stroke="#8C9199"
                    strokeOpacity={0.12}
                    strokeWidth="1.5"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.5, delay: 0.6 + i * 0.1 }}
                  />
                ))}
                {[15, 45, 55, 85].map((x, i) => (
                  <motion.line
                    key={`v-${i}`}
                    x1={`${x}%`}
                    y1="0%"
                    x2={`${x}%`}
                    y2="100%"
                    stroke="#8C9199"
                    strokeOpacity={0.12}
                    strokeWidth="1.5"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.5, delay: 0.7 + i * 0.1 }}
                  />
                ))}
              </svg>

              {/* City blocks / buildings */}
              <motion.div
                className="absolute top-[40%] left-[10%] h-[20%] w-[15%] rounded-sm border border-[#3A3D42]/60 bg-[#282828]/80"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: 0.5 }}
              />
              <motion.div
                className="absolute top-[15%] left-[35%] h-[15%] w-[12%] rounded-sm border border-[#3A3D42]/50 bg-[#252629]/75"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: 0.6 }}
              />
              <motion.div
                className="absolute top-[70%] left-[75%] h-[18%] w-[18%] rounded-sm border border-[#3A3D42]/55 bg-[#27282C]/80"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: 0.7 }}
              />
              <motion.div
                className="absolute top-[20%] right-[10%] h-[25%] w-[10%] rounded-sm border border-[#3A3D42]/50 bg-[#232427]/75"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: 0.55 }}
              />
              <motion.div
                className="absolute top-[55%] left-[5%] h-[12%] w-[8%] rounded-sm border border-[#3A3D42]/45 bg-[#222326]/70"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: 0.65 }}
              />
              <motion.div
                className="absolute top-[8%] left-[75%] h-[10%] w-[14%] rounded-sm border border-[#3A3D42]/50 bg-[#242528]/75"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: 0.75 }}
              />

              {/* Dropping Acid Volt Pin */}
              <motion.div
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
                initial={{ scale: 0, y: -20 }}
                animate={{ scale: 1, y: 0 }}
                transition={{
                  type: 'spring',
                  stiffness: 400,
                  damping: 20,
                  delay: 0.3,
                }}
              >
                <svg
                  width="34"
                  height="34"
                  viewBox="0 0 24 24"
                  fill="none"
                  style={{
                    filter: 'drop-shadow(0 0 12px rgba(192, 255, 0, 0.6))',
                  }}
                >
                  <path
                    d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"
                    fill="#C0FF00"
                  />
                  <circle cx="12" cy="9" r="2.75" fill="#0E0E0E" />
                </svg>
              </motion.div>

              <div className="absolute inset-0 bg-gradient-to-t from-[#0E0E0E] via-transparent to-transparent opacity-75" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Grid pattern overlay when collapsed */}
        <motion.div
          className="pointer-events-none absolute inset-0"
          animate={{ opacity: isExpanded ? 0 : 0.08 }}
          transition={{ duration: 0.3 }}
        >
          <svg width="100%" height="100%" className="absolute inset-0">
            <defs>
              <pattern
                id={gridPatternId}
                width="20"
                height="20"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 20 0 L 0 0 0 20"
                  fill="none"
                  stroke="#C9CDD3"
                  strokeWidth="0.6"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill={`url(#${gridPatternId})`} />
          </svg>
        </motion.div>

        {/* Card Foreground Content */}
        <div className="relative z-10 flex h-full flex-col justify-between p-4 sm:p-5">
          {/* Top Bar */}
          <div className="flex items-start justify-between gap-2">
            <motion.div
              animate={{
                opacity: isExpanded ? 0 : 1,
              }}
              transition={{ duration: 0.3 }}
            >
              <motion.svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#C0FF00"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                animate={{
                  filter: isHovered
                    ? 'drop-shadow(0 0 8px rgba(192, 255, 0, 0.7))'
                    : 'drop-shadow(0 0 4px rgba(192, 255, 0, 0.35))',
                }}
                transition={{ duration: 0.3 }}
              >
                <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" />
                <line x1="9" x2="9" y1="3" y2="18" />
                <line x1="15" x2="15" y1="6" y2="21" />
              </motion.svg>
            </motion.div>

            <div className="flex items-center gap-1.5">
              {resolvedMapsHref && (
                <a
                  href={resolvedMapsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 rounded-full border border-[#282828] bg-[#161616]/90 px-2.5 py-1 text-[10.5px] font-bold text-[#F2F3F5] backdrop-blur-sm transition hover:border-[#C0FF00]/60 hover:text-[#C0FF00]"
                >
                  <span>Maps</span>
                  <ExternalLink size={10} />
                </a>
              )}

              <motion.div
                className="flex items-center gap-1.5 rounded-full border border-[#282828] bg-[#1E1E1E]/85 px-2.5 py-1 backdrop-blur-sm"
                animate={{
                  scale: isHovered ? 1.05 : 1,
                }}
                transition={{ duration: 0.2 }}
              >
                <div className="h-1.5 w-1.5 rounded-full bg-[#C0FF00] shadow-[0_0_6px_rgba(192,255,0,0.8)]" />
                <span className="text-[10px] font-bold tracking-wider text-[#C9CDD3] uppercase">
                  Live
                </span>
              </motion.div>
            </div>
          </div>

          {/* Bottom Location Text */}
          <div className="space-y-1">
            <motion.h4
              className="truncate text-[14.5px] font-extrabold tracking-tight text-[#FFFFFF]"
              animate={{
                x: isHovered ? 4 : 0,
              }}
              transition={{ type: 'spring', stiffness: 400, damping: 25 }}
              title={location}
            >
              {location || 'Location not added'}
            </motion.h4>

            <AnimatePresence>
              {isExpanded && (
                <motion.p
                  className="font-mono text-[11.5px] font-medium text-[#C9CDD3]"
                  initial={{ opacity: 0, y: -10, height: 0 }}
                  animate={{ opacity: 1, y: 0, height: 'auto' }}
                  exit={{ opacity: 0, y: -10, height: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  {coordinates || 'Tap Maps to open exact location'}
                </motion.p>
              )}
            </AnimatePresence>

            <motion.div
              className="h-px origin-left bg-gradient-to-r from-[#C0FF00]/70 via-[#C0FF00]/30 to-transparent"
              initial={{ scaleX: 0 }}
              animate={{
                scaleX: isHovered || isExpanded ? 1 : 0.3,
              }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
            />
          </div>
        </div>
      </motion.div>

      {/* Hover hint */}
      <motion.p
        className="pointer-events-none mt-1.5 text-center text-[10.5px] font-semibold text-[#787878]"
        initial={{ opacity: 0 }}
        animate={{
          opacity: isHovered && !isExpanded ? 1 : 0,
          y: isHovered ? 0 : 4,
        }}
        transition={{ duration: 0.2 }}
      >
        Click to expand map
      </motion.p>
    </motion.div>
  );
};
