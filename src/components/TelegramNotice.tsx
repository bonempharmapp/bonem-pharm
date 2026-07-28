import React from 'react';
import { Send, Smartphone, ShieldCheck, Copy, Check } from 'lucide-react';
import { Logo } from './Logo';

export const TelegramNotice: React.FC<{ onDismissPreview?: () => void }> = ({ onDismissPreview }) => {
  const [copied, setCopied] = React.useState(false);
  const botUsername = 'bonem_pharm_bot';
  const botLink = `https://t.me/${botUsername}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(botLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
      {/* Background Subtle Gradient Blobs */}
      <div className="absolute top-1/4 -left-20 w-80 h-80 bg-[#00A651]/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-md w-full bg-slate-800/80 backdrop-blur-xl border border-slate-700/80 rounded-3xl p-8 shadow-2xl relative z-10 flex flex-col items-center">
        {/* Official Brand Logo */}
        <div className="mb-6 scale-110">
          <Logo variant="full" size="lg" />
        </div>

        {/* Telegram Shield Icon */}
        <div className="w-16 h-16 rounded-2xl bg-[#00A651]/15 border border-[#00A651]/30 flex items-center justify-center text-[#00A651] mb-5 shadow-inner">
          <Smartphone className="w-8 h-8" />
        </div>

        {/* Mandatory Requirement Text */}
        <h2 className="text-xl font-bold text-white mb-2 tracking-tight">
          Telegram Mini App
        </h2>
        <p className="text-emerald-400 font-semibold text-lg mb-4 bg-[#00A651]/10 px-4 py-2 rounded-xl border border-[#00A651]/30">
          "This application must be opened inside Telegram."
        </p>

        <p className="text-slate-300 text-sm leading-relaxed mb-6">
          To ensure strict medical privacy, prescription verification, and seamless checkout, Bonem Pharm operates securely through Telegram WebApp authentication.
        </p>

        {/* Launch in Telegram Button */}
        <a
          href={botLink}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full py-3.5 px-6 rounded-2xl bg-[#00A651] hover:bg-[#008c44] active:scale-[0.98] text-white font-bold text-base flex items-center justify-center gap-2 shadow-lg shadow-[#00A651]/25 transition-all mb-3"
        >
          <Send className="w-5 h-5" />
          Open in Telegram App
        </a>

        {/* Copy Bot Link Button */}
        <button
          onClick={handleCopyLink}
          className="w-full py-3 px-4 rounded-xl bg-slate-700/50 hover:bg-slate-700 text-slate-300 font-medium text-xs flex items-center justify-center gap-2 border border-slate-600/50 transition-all mb-6"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          {copied ? 'Bot Link Copied!' : 'Copy Bot Link'}
        </button>

        <div className="flex items-center gap-2 text-xs text-slate-400 pt-4 border-t border-slate-700/60 w-full justify-center">
          <ShieldCheck className="w-4 h-4 text-[#00A651]" />
          <span>Official Bonem Pharm Security Protocol</span>
        </div>

        {/* Optional Dev Preview Bypass if provided */}
        {onDismissPreview && (
          <button
            onClick={onDismissPreview}
            className="mt-4 text-[11px] text-slate-500 hover:text-slate-300 underline transition-colors"
          >
            Developer Mode: Continue in Web Browser View
          </button>
        )}
      </div>
    </div>
  );
};
