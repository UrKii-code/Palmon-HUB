import React, { useState } from 'react';
import { Download, Smartphone, WifiOff, X } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { useToast } from '../../context/ToastContext';

export const PWAInstallButton: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const { showToast } = useToast();

  if (isInstalled) {
    return null;
  }

  const handleInstallClick = async () => {
    if (isInstallable) {
      const ok = await install();
      if (ok) showToast('Palmon Survival Companion installed.');
      return;
    }
    setShowIOSGuide(true);
  };

  if (isInstallable || isIOS || !compact) {
    return (
      <>
        <button
          type="button"
          onClick={handleInstallClick}
          className={
            compact
              ? 'min-h-[40px] flex items-center gap-1.5 rounded-xl border border-[#343E37] bg-[#202923] px-3 py-1.5 text-xs font-medium text-[#78E39B] hover:bg-[#2a362e] transition-colors whitespace-nowrap shrink-0'
              : 'min-h-[40px] flex items-center gap-2 rounded-xl border border-[#343E37] bg-[#202923] px-4 py-2 text-xs font-medium text-[#78E39B] hover:bg-[#2a362e] transition-colors whitespace-nowrap shrink-0'
          }
        >
          <Download className="h-3.5 w-3.5 shrink-0" />
          <span>{isIOS ? 'Install on iOS' : 'Install App'}</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Install app instructions"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          >
            <div className="w-full max-w-sm rounded-2xl border border-[#343E37] bg-[#191F1B] p-6 shadow-2xl">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Smartphone className="h-5 w-5 text-[#78E39B]" />
                  <h3 className="text-base font-semibold text-[#F5F7F5]">
                    Install Palmon Companion
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close install guide"
                  className="rounded-lg p-1 text-[#A6B0A8] hover:text-[#F5F7F5]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-4 space-y-2.5 text-sm text-[#A6B0A8]">
                {isIOS ? (
                  <>
                    <p>
                      1. Tap the <strong className="text-[#F5F7F5]">Share</strong> button in your Safari toolbar.
                    </p>
                    <p>
                      2. Scroll down and tap{' '}
                      <strong className="text-[#F5F7F5]">Add to Home Screen</strong>.
                    </p>
                  </>
                ) : (
                  <p>
                    Use your browser menu (<strong className="text-[#F5F7F5]">Install App</strong> or{' '}
                    <strong className="text-[#F5F7F5]">Add to Home Screen</strong>) to launch Palmon Survival Companion offline in standalone mode.
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full min-h-[42px] rounded-xl bg-[#78E39B] py-2 text-sm font-semibold text-[#111512] hover:bg-[#66d48a] transition-colors"
              >
                Got it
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

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 left-4 z-40 lg:bottom-6 flex items-center gap-2 rounded-xl border border-[#F5C76B]/40 bg-[#191F1B]/95 px-3.5 py-2 text-xs font-medium text-[#F5C76B] shadow-lg backdrop-blur-md"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0" />
      <span>Offline Mode — Cached guides & planner active</span>
    </div>
  );
};
