import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { motion } from 'motion/react';
import { USER_PROFILE } from '../data/mockData';
import { LogoMarkIcon } from './Icons';
import { WordsPullUpMultiStyle } from './WordsPullUp';

interface LoginPageProps {
  onLoginSuccess: (options: { email: string; remember: boolean }) => void;
}

const LOGIN_BG_VIDEO_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260405_170732_8a9ccda6-5cff-4628-b164-059c500a2b41.mp4';

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const [email, setEmail] = useState('dhruv@skyvance.in');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [touched, setTouched] = useState<{ email?: boolean; password?: boolean }>({});
  const [helperNotice, setHelperNotice] = useState<string | null>(null);
  const videoARef = useRef<HTMLVideoElement>(null);
  const videoBRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const videos = [videoARef.current, videoBRef.current];
    const [primary, secondary] = videos;
    if (!primary || !secondary) return;

    let rafId = 0;
    let activeIdx: 0 | 1 = 0;
    let handoffActive = false;

    primary.style.zIndex = '0';
    primary.style.opacity = '1';
    secondary.style.zIndex = '1';
    secondary.style.opacity = '0';
    secondary.pause();
    primary.play().catch(() => {});

    const completeHandoff = (currentIdx: 0 | 1) => {
      const nextIdx: 0 | 1 = currentIdx === 0 ? 1 : 0;
      const outgoing = videos[currentIdx]!;
      const incoming = videos[nextIdx]!;

      incoming.style.opacity = '1';
      incoming.style.zIndex = '0';
      if (incoming.paused) {
        incoming.play().catch(() => {});
      }

      outgoing.pause();
      try {
        outgoing.currentTime = 0;
      } catch {
        // Ignore seek errors while metadata reloads
      }
      outgoing.style.opacity = '0';
      outgoing.style.zIndex = '1';

      activeIdx = nextIdx;
      handoffActive = false;
    };

    const tick = () => {
      const active = videos[activeIdx]!;
      const standbyIdx: 0 | 1 = activeIdx === 0 ? 1 : 0;
      const standby = videos[standbyIdx]!;
      const duration = active.duration;

      if (Number.isFinite(duration) && duration > 1.2) {
        const windowSec = Math.min(2.2, Math.max(0.6, duration * 0.22));
        const endMargin = Math.min(0.15, duration * 0.03);
        const fadeStartTime = Math.max(0, duration - windowSec - endMargin);
        const nowTime = active.currentTime;

        if (!handoffActive && nowTime >= fadeStartTime) {
          handoffActive = true;
          try {
            standby.currentTime = 0;
          } catch {
            // Ignore seek before buffer is ready
          }
          standby.style.zIndex = '1';
          active.style.zIndex = '0';
          standby.style.opacity = '0';
          standby.play().catch(() => {});
        }

        if (handoffActive) {
          const raw = Math.min(1, Math.max(0, (nowTime - fadeStartTime) / windowSec));
          const eased = raw * raw * (3 - 2 * raw);
          if (standby.readyState >= 2) {
            standby.style.opacity = eased.toFixed(4);
          }
          if (raw >= 1 || active.ended) {
            completeHandoff(activeIdx);
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const handleEnded = (idx: 0 | 1) => {
      if (idx === activeIdx) {
        completeHandoff(idx);
      }
    };

    const onEndedA = () => handleEnded(0);
    const onEndedB = () => handleEnded(1);
    primary.addEventListener('ended', onEndedA);
    secondary.addEventListener('ended', onEndedB);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      primary.removeEventListener('ended', onEndedA);
      secondary.removeEventListener('ended', onEndedB);
      primary.pause();
      secondary.pause();
    };
  }, []);

  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const isPasswordValid = password.trim().length >= 4;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ email: true, password: true });
    if (!isEmailValid || !isPasswordValid) return;

    onLoginSuccess({
      email: email.trim(),
      remember,
    });
  };

  const handleQuickDemo = () => {
    onLoginSuccess({
      email: 'dhruv@skyvance.in',
      remember,
    });
  };

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-x-hidden bg-[#0E0E0E] p-4 sm:p-6 lg:justify-end lg:pr-14 xl:pr-24">
      {/* Seamless Dual-Layer Crossfade Background Video Loop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden bg-[#0E0E0E] opacity-80"
      >
        <video
          ref={videoARef}
          autoPlay
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover"
          style={{ opacity: 1, zIndex: 0 }}
          src={LOGIN_BG_VIDEO_URL}
        />
        <video
          ref={videoBRef}
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover"
          style={{ opacity: 0, zIndex: 1 }}
          src={LOGIN_BG_VIDEO_URL}
        />
      </div>

      {/* Subtle directional vignette so the video stays clear on the left and legible behind the right card */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(10,10,10,0.18) 0%, rgba(10,10,10,0.34) 52%, rgba(10,10,10,0.68) 100%)',
        }}
      />

      {/* Compact Right-Side Glassmorphic Login Card */}
      <motion.div
        initial={{ opacity: 0, x: 18, scale: 0.985 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-[364px] rounded-[24px] border border-white/[0.14] bg-[#121212]/48 p-5 shadow-[0_24px_70px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-2xl sm:p-6"
      >
        <div className="mb-4 flex items-center gap-2.5">
          <span className="lm h-9 w-9 rounded-[11px]">
            <LogoMarkIcon size={36} />
          </span>
          <span className="text-[17px] font-extrabold tracking-tight text-[#FFFFFF]">
            Skyvance
          </span>
        </div>

        <h1 className="text-[21px] font-extrabold leading-tight tracking-tight text-[#FFFFFF]">
          <WordsPullUpMultiStyle
            segments={[
              { text: 'Welcome,' },
              { text: USER_PROFILE.firstName, className: 'text-[#C0FF00]' },
            ]}
          />
        </h1>

        <form onSubmit={handleSubmit} noValidate className="mt-4 flex flex-col gap-3.5">
          {/* Email */}
          <div>
            <label
              htmlFor="login-email"
              className="mb-1 block text-[12px] font-bold text-[#D4D7DC]"
            >
              Work email
            </label>
            <div
              className={`flex min-h-[44px] items-center gap-2.5 rounded-full border bg-black/35 px-3.5 backdrop-blur-md transition focus-within:border-[#C0FF00]/75 focus-within:shadow-[0_0_0_3px_rgba(192,255,0,0.12)] ${
                touched.email && !isEmailValid ? 'border-[#FF5A52]' : 'border-white/12'
              }`}
            >
              <Mail size={15} className="shrink-0 text-[#9CA3AF]" />
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
                placeholder="dhruv@skyvance.in"
                className="min-h-[42px] w-full bg-transparent text-[13.5px] font-medium text-[#F2F3F5] placeholder-[#787878] outline-none"
              />
            </div>
            {touched.email && !isEmailValid && (
              <p className="mt-1 text-[11.5px] font-semibold text-[#FCA5A5]">
                Enter a valid email address.
              </p>
            )}
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="login-password"
              className="mb-1 block text-[12px] font-bold text-[#D4D7DC]"
            >
              Password
            </label>
            <div
              className={`flex min-h-[44px] items-center gap-2.5 rounded-full border bg-black/35 pl-3.5 pr-1 backdrop-blur-md transition focus-within:border-[#C0FF00]/75 focus-within:shadow-[0_0_0_3px_rgba(192,255,0,0.12)] ${
                touched.password && !isPasswordValid
                  ? 'border-[#FF5A52]'
                  : 'border-white/12'
              }`}
            >
              <Lock size={15} className="shrink-0 text-[#9CA3AF]" />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onBlur={() =>
                  setTouched((prev) => ({ ...prev, password: true }))
                }
                placeholder="Enter your password"
                className="min-h-[42px] w-full bg-transparent text-[13.5px] font-medium text-[#F2F3F5] placeholder-[#787878] outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="flex min-h-[38px] min-w-[38px] shrink-0 items-center justify-center rounded-full text-[#9CA3AF] transition hover:bg-white/10 hover:text-[#FFFFFF]"
              >
                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
            {touched.password && !isPasswordValid && (
              <p className="mt-1 text-[11.5px] font-semibold text-[#FCA5A5]">
                Enter a password with at least 4 characters.
              </p>
            )}
          </div>

          {/* Remember + Forgot Password */}
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              role="checkbox"
              aria-checked={remember}
              onClick={() => setRemember((prev) => !prev)}
              className="inline-flex min-h-[44px] items-center gap-2 text-left text-[12.5px] font-semibold text-[#C9CDD3] hover:text-[#FFFFFF]"
            >
              <span className={`cb ${remember ? 'dn' : ''}`}>
                {remember && <Check size={12} strokeWidth={3} color="#0E0E0E" />}
              </span>
              <span>Keep me signed in</span>
            </button>

            <button
              type="button"
              onClick={() =>
                setHelperNotice(
                  'Enter any 4+ char password or tap Quick enter.'
                )
              }
              className="min-h-[44px] px-1 text-[12px] font-bold text-[#A8ADB5] hover:text-[#C0FF00]"
            >
              Forgot?
            </button>
          </div>

          {helperNotice && (
            <div className="rounded-[14px] border border-[#C0FF00]/30 bg-[#C0FF00]/10 px-3.5 py-2 text-[12px] font-semibold text-[#F2F3F5]">
              {helperNotice}
            </div>
          )}

          {/* Actions */}
          <div className="mt-0.5 flex flex-col gap-2">
            <button
              type="submit"
              className="group inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[#C0FF00] bg-[#C0FF00] px-5 py-2.5 text-[13.5px] font-extrabold text-[#0E0E0E] shadow-[0_8px_24px_rgba(192,255,0,0.25)] transition hover:brightness-105"
            >
              <span>Sign in to workspace</span>
              <ArrowRight
                size={15}
                className="transition-transform group-hover:translate-x-0.5"
              />
            </button>

            <button
              type="button"
              onClick={handleQuickDemo}
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full border border-white/12 bg-white/[0.06] px-4 py-2 text-[13px] font-bold text-[#F2F3F5] backdrop-blur-md transition hover:border-white/25 hover:bg-white/[0.11]"
            >
              Quick enter as Dhruv
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
