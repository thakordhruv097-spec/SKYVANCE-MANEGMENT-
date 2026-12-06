import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Lock, Pencil, Plus } from 'lucide-react';

export type FolderArtTone = 'aurora' | 'ember' | 'dusk' | 'verdant' | 'none';

export interface GlassFolderFilePreview {
  title: string;
  meta?: string;
}

interface GlassFolderProps {
  label: string;
  meta: string;
  tone?: 'frosted' | 'dark';
  art?: FolderArtTone;
  confidential?: boolean;
  files?: GlassFolderFilePreview[];
  appearDelay?: number;
  icon?: React.ReactNode;
  onOpen: () => void;
  onQuickAdd?: () => void;
  quickAddLabel?: string;
  onRename?: () => void;
  renameLabel?: string;
}

const ART_GRADIENTS: Record<FolderArtTone, string> = {
  aurora:
    'radial-gradient(circle at 20% 25%, rgba(192,255,0,0.28), transparent 48%), radial-gradient(circle at 78% 18%, rgba(148,185,225,0.48), transparent 52%), linear-gradient(135deg, #1b242c 0%, #2b3540 48%, #15171b 100%)',
  ember:
    'radial-gradient(circle at 75% 25%, rgba(255,96,52,0.72), transparent 52%), radial-gradient(circle at 28% 38%, rgba(212,62,40,0.48), transparent 55%), linear-gradient(135deg, #1a1212 0%, #3d1812 52%, #131113 100%)',
  dusk:
    'radial-gradient(circle at 70% 22%, rgba(167,139,250,0.52), transparent 52%), radial-gradient(circle at 22% 45%, rgba(99,102,241,0.34), transparent 55%), linear-gradient(135deg, #171622 0%, #292238 52%, #121216 100%)',
  verdant:
    'radial-gradient(circle at 76% 24%, rgba(192,255,0,0.52), transparent 50%), radial-gradient(circle at 25% 40%, rgba(52,211,153,0.35), transparent 55%), linear-gradient(135deg, #121a14 0%, #1c2c1b 52%, #111312 100%)',
  none: 'linear-gradient(155deg, #272729 0%, #171719 60%, #111113 100%)',
};

const BACK_PATH =
  'M 0,46 Q 0,26 20,26 L 146,26 C 164,26 170,0 190,0 L 320,0 Q 340,0 340,20 L 340,213 Q 340,233 320,233 L 20,233 Q 0,233 0,213 Z';

const BACK_STROKE_PATH =
  'M 1,46 Q 1,27 20,27 L 146,27 C 164,27 170,1 190,1 L 320,1 Q 339,1 339,20 L 339,213 Q 339,232 320,232 L 20,232 Q 1,232 1,213 Z';

const FRONT_PATH =
  'M 0,68 Q 0,48 20,48 L 94,48 C 114,48 122,78 144,78 L 320,78 Q 340,78 340,98 L 340,213 Q 340,233 320,233 L 20,233 Q 0,233 0,213 Z';

const FRONT_STROKE_PATH =
  'M 1,68 Q 1,49 20,49 L 94,49 C 114,49 122,79 144,79 L 320,79 Q 339,79 339,98 L 339,213 Q 339,232 320,232 L 20,232 Q 1,232 1,213 Z';

function makeMaskUrl(path: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 233" preserveAspectRatio="none"><path d="${path}" fill="white"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

const BACK_MASK = makeMaskUrl(BACK_PATH);
const FRONT_MASK = makeMaskUrl(FRONT_PATH);

export const GlassFolder: React.FC<GlassFolderProps> = ({
  label,
  meta,
  tone = 'dark',
  art = 'aurora',
  confidential = false,
  files = [],
  appearDelay = 0,
  icon,
  onOpen,
  onQuickAdd,
  quickAddLabel,
  onRename,
  renameLabel,
}) => {
  const [hovered, setHovered] = useState(false);

  const isFrosted = tone === 'frosted';
  const topFiles = files.slice(0, 2);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onOpen();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 18, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: 0.5,
        delay: appearDelay / 1000,
        ease: [0.16, 1, 0.3, 1],
      }}
      className="w-full"
    >
      <div
        role="button"
        tabIndex={0}
        aria-label={`Open ${label} folder (${meta})`}
        onClick={onOpen}
        onKeyDown={handleKeyDown}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        className="group relative mx-auto aspect-[340/233] w-full max-w-[340px] cursor-pointer select-none outline-none"
        style={{ perspective: 900 }}
      >
        {/* Ambient Ground Shadow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-2.5 left-6 right-6 h-5 rounded-full bg-black/75 blur-xl transition-transform duration-300 group-hover:scale-105"
        />

        {/* 1. Back Plate with Pixel-Exact SVG Mask */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{
            background: ART_GRADIENTS[art],
            maskImage: BACK_MASK,
            WebkitMaskImage: BACK_MASK,
            maskSize: '100% 100%',
            WebkitMaskSize: '100% 100%',
            maskRepeat: 'no-repeat',
            WebkitMaskRepeat: 'no-repeat',
          }}
        >
          {art !== 'none' && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-8 -top-8 h-40 w-56 rotate-[-14deg] rounded-full opacity-55 blur-xl"
              style={{
                background:
                  art === 'ember'
                    ? 'linear-gradient(90deg, rgba(255,140,80,0.55), rgba(220,38,38,0.45))'
                    : art === 'verdant'
                    ? 'linear-gradient(90deg, rgba(192,255,0,0.5), rgba(16,185,129,0.4))'
                    : 'linear-gradient(90deg, rgba(226,232,240,0.5), rgba(148,163,184,0.25))',
              }}
            />
          )}
          <svg
            viewBox="0 0 340 233"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <path
              d={BACK_STROKE_PATH}
              fill="none"
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="1.2"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </div>

        {/* 2. Peeking Inner Document Stack — glides up & fans open further on hover */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-4 top-[13%] bottom-[16%]"
        >
          {topFiles[1] && (
            <motion.div
              animate={{
                y: hovered ? -26 : -2,
                rotate: hovered ? -2.4 : -0.6,
                scale: hovered ? 1.02 : 1,
              }}
              transition={{ type: 'spring', stiffness: 260, damping: 22 }}
              className="absolute inset-x-3.5 top-0 h-[66%] rounded-[14px] border border-white/20 bg-gradient-to-br from-[#2B2B30] to-[#19191D] px-3.5 py-2.5 shadow-lg"
            >
              <div className="flex items-center justify-between gap-2 text-[10px] font-bold tracking-wide text-[#CBD0D8]">
                <span className="truncate">{topFiles[1].title}</span>
                {topFiles[1].meta && <span className="shrink-0">{topFiles[1].meta}</span>}
              </div>
            </motion.div>
          )}

          <motion.div
            animate={{
              y: hovered ? -18 : 2,
              rotate: hovered ? 1.8 : 0.3,
              scale: hovered ? 1.015 : 1,
            }}
            transition={{ type: 'spring', stiffness: 280, damping: 23 }}
            className="absolute inset-x-1.5 top-[10%] h-[68%] rounded-[14px] border border-white/50 bg-gradient-to-br from-[#FAFBFD] via-[#EEF1F5] to-[#D6DBE2] px-3.5 py-2.5 shadow-xl"
          >
            <div className="flex items-center justify-between gap-2 text-[10.5px] font-bold text-[#1F2937]">
              <span className="truncate">{topFiles[0]?.title || `${label} Vault`}</span>
              <span className="shrink-0 font-mono text-[9.5px] uppercase tracking-wider text-[#4B5563]">
                {topFiles[0]?.meta || meta}
              </span>
            </div>
          </motion.div>
        </div>

        {/* 3. Front Frosted Glass Flap — leans wide toward you cleanly with SVG alpha mask */}
        <motion.div
          animate={{
            rotateX: hovered ? -26 : 0,
            y: hovered ? 4 : 0,
          }}
          transition={{ type: 'spring', stiffness: 290, damping: 24 }}
          style={{
            transformOrigin: 'bottom center',
            transformStyle: 'preserve-3d',
          }}
          className="absolute inset-0"
        >
          <div
            className={`relative flex h-full w-full flex-col justify-end overflow-hidden px-5 pb-4 pt-12 backdrop-blur-xl ${
              isFrosted
                ? 'bg-gradient-to-br from-white/[0.85] via-white/[0.76] to-[#DCE0E6]/[0.80]'
                : 'bg-gradient-to-br from-[#262629]/[0.78] via-[#161618]/[0.76] to-[#0D0D0F]/[0.86]'
            }`}
            style={{
              maskImage: FRONT_MASK,
              WebkitMaskImage: FRONT_MASK,
              maskSize: '100% 100%',
              WebkitMaskSize: '100% 100%',
              maskRepeat: 'no-repeat',
              WebkitMaskRepeat: 'no-repeat',
            }}
          >
            {/* Specular Glass Border Highlight */}
            <svg
              viewBox="0 0 340 233"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              <path
                d={FRONT_STROKE_PATH}
                fill="none"
                stroke={
                  hovered
                    ? isFrosted
                      ? 'rgba(255,255,255,0.98)'
                      : 'rgba(192,255,0,0.68)'
                    : isFrosted
                    ? 'rgba(255,255,255,0.88)'
                    : 'rgba(255,255,255,0.22)'
                }
                strokeWidth="1.35"
                vectorEffect="non-scaling-stroke"
              />
            </svg>

            {/* Folder Title, Count & Tactile + Key */}
            <div className="relative z-10 flex items-end justify-between gap-3">
              <div className="min-w-0">
                <div className="mb-1.5 flex items-center gap-1.5">
                  {icon && (
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-lg ${
                        isFrosted
                          ? 'bg-black/10 text-[#111827]'
                          : 'bg-white/10 text-[#C0FF00]'
                      }`}
                    >
                      {icon}
                    </span>
                  )}
                  {confidential && (
                    <span
                      title="Contains private records"
                      className={`inline-flex h-5 items-center gap-1 rounded-full px-2 text-[9.5px] font-bold uppercase tracking-wider ${
                        isFrosted
                          ? 'bg-black/10 text-[#1F2937]'
                          : 'bg-[#C0FF00]/12 text-[#C0FF00]'
                      }`}
                    >
                      <Lock size={9} />
                      Private
                    </span>
                  )}
                </div>

                <div
                  className={`truncate text-[17px] font-extrabold tracking-tight ${
                    isFrosted ? 'text-[#111214]' : 'text-[#FFFFFF]'
                  }`}
                >
                  {label}
                </div>
                <div
                  className={`mt-0.5 truncate text-[12px] font-semibold ${
                    isFrosted ? 'text-[#4B5563]' : 'text-[#A1A6AE]'
                  }`}
                >
                  {meta}
                </div>
              </div>

              {(onRename || onQuickAdd) && (
                <div className="relative z-20 flex shrink-0 items-center gap-1.5">
                  {onRename && (
                    <button
                      type="button"
                      aria-label={renameLabel ?? `Rename ${label} folder`}
                      title="Rename folder"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRename();
                      }}
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] border transition duration-200 ${
                        isFrosted
                          ? 'border-black/15 bg-black/10 text-[#111827] hover:bg-[#121214] hover:text-[#FFFFFF]'
                          : 'border-white/15 bg-[#0E0E0E]/85 text-[#CBD0D8] hover:border-[#C0FF00] hover:text-[#C0FF00]'
                      }`}
                    >
                      <Pencil size={14} strokeWidth={2.2} />
                    </button>
                  )}

                  {onQuickAdd && (
                    <button
                      type="button"
                      aria-label={quickAddLabel ?? `Quick add to ${label}`}
                      title="Upload to folder"
                      onClick={(e) => {
                        e.stopPropagation();
                        onQuickAdd();
                      }}
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] border transition duration-200 ${
                        isFrosted
                          ? 'border-black/15 bg-[#121214] text-[#FFFFFF] shadow-[0_8px_18px_rgba(0,0,0,0.28)] hover:bg-[#000000] hover:text-[#C0FF00]'
                          : 'border-white/15 bg-[#0E0E0E]/90 text-[#F2F3F5] shadow-[0_8px_18px_rgba(0,0,0,0.45)] hover:border-[#C0FF00] hover:text-[#C0FF00]'
                      }`}
                    >
                      <Plus size={16} strokeWidth={2.5} />
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};
