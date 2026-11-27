import { Download, Smartphone, WifiOff } from 'lucide-react';
import React, { useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useOnlineStatus, usePWAInstall } from '../../hooks/usePwa';

export const PWAInstallButton: React.FC<{ darkSurface?: boolean }> = ({ darkSurface = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[38px] ${
          darkSurface
            ? 'border border-[#DCD2F3]/25 bg-[#352044]/70 text-[#FAF8F5] hover:bg-[#352044]'
            : 'border border-[#24152F]/15 bg-[#DCD2F3]/35 text-[#24152F] hover:bg-[#DCD2F3]/60'
        }`}
      >
        <Download className="w-3.5 h-3.5" aria-hidden="true" />
        Install App
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 min-h-[38px] ${
            darkSurface
              ? 'border border-[#DCD2F3]/25 bg-[#352044]/70 text-[#FAF8F5]'
              : 'border border-[#24152F]/15 bg-white text-[#211D27] hover:bg-[#FAF8F5]'
          }`}
        >
          <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
          Install App
        </button>
        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#24152F]/70 p-4" role="dialog" aria-modal="true">
            <div className="w-full max-w-sm rounded-2xl bg-[#FAF8F5] p-6 border border-[#24152F]/15 shadow-2xl">
              <h3 className="text-lg font-display font-bold text-[#24152F]">Install HunarConnect</h3>
              <p className="mt-2 text-sm text-[#5A5363] leading-relaxed">
                1. Tap the <strong>Share</strong> icon in Safari.<br />
                2. Select <strong>Add to Home Screen</strong> to use HunarConnect like a native mobile app.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full rounded-xl bg-[#24152F] py-2.5 text-sm font-semibold text-white hover:bg-[#352044] transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  const { t } = useLanguage();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 md:bottom-5 left-4 z-50 flex items-center gap-2 rounded-xl bg-[#FF705E] px-3.5 py-2 text-xs font-semibold text-white shadow-lg"
    >
      <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>{t.common.offlineBadge}</span>
    </div>
  );
};
