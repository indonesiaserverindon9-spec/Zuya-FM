import React, { useState } from 'react';
import { Download, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ variant?: 'compact' | 'button' }> = ({
  variant = 'compact',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const ok = await install();
      if (!ok) setShowGuide(true);
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      {variant === 'button' ? (
        <button
          type="button"
          onClick={handleClick}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#17232E] hover:bg-[#1E2E3B] border border-emerald-500/35 text-emerald-300 text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4" />
          Install on Phone
        </button>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          className="inline-flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300 font-semibold whitespace-nowrap"
        >
          <Smartphone className="w-3.5 h-3.5" />
          Install App
        </button>
      )}

      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#121C25] border border-white/15 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Smartphone className="w-5 h-5 text-emerald-400" />
                <h3 className="font-display text-xl font-bold text-white">
                  Install Zuya Football Manager
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="p-1 text-slate-400 hover:text-white"
                aria-label="Close guide"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isIOS ? (
              <ol className="space-y-2 text-sm text-slate-300 list-decimal list-inside">
                <li>Tap the <strong>Share</strong> icon in Safari at the bottom of your screen.</li>
                <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
                <li>Tap <strong>Add</strong> to launch Zuya FM like a native app.</li>
              </ol>
            ) : (
              <div className="space-y-3 text-sm text-slate-300">
                <p>Pasang langsung di HP Android tanpa komputer:</p>
                <ol className="space-y-2 list-decimal list-inside">
                  <li>Buka link aplikasi langsung di browser <strong>Google Chrome</strong> (bukan Firefox atau jendela preview AI Studio).</li>
                  <li>Ketuk tombol <strong>titik tiga (⋮)</strong> di pojok kanan atas Chrome.</li>
                  <li>Pilih <strong>Tambahkan ke layar utama / Install app</strong> &rarr; <strong>Install</strong>.</li>
                </ol>
                <p className="text-xs text-slate-400 pt-1">
                  Untuk membungkus jadi file <code>.apk</code> di <strong>pwabuilder.com</strong>, pastikan URL berasal dari hasil <strong>Deploy App (Public)</strong> atau Vercel/Netlify agar tidak terhalang halaman login Google.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg bg-amber-600 border border-amber-400/40 px-3.5 py-2 text-xs font-semibold text-white">
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>Offline Mode — Cached career active</span>
    </div>
  );
};
