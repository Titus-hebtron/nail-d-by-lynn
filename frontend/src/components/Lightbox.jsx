import { createContext, useContext, useState } from 'react';

const LightboxCtx = createContext(() => {});
export const useLightbox = () => useContext(LightboxCtx);

export function LightboxProvider({ children }) {
  const [item, setItem] = useState(null);
  const [zoom, setZoom] = useState(false);
  const open = (src, alt) => {
    if (src) {
      setZoom(false);
      setItem({ src, alt });
    }
  };
  const close = () => setItem(null);
  return (
    <LightboxCtx.Provider value={open}>
      {children}
      {item ? (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 animate-fade"
          onClick={close}
        >
          <button
            type="button"
            className="absolute top-4 right-4 z-10 text-4xl leading-none text-white/80 hover:text-white"
            onClick={close}
            aria-label="Close"
          >
            ×
          </button>
          <div
            className={`w-full h-full flex items-center justify-center ${zoom ? 'overflow-auto' : 'overflow-hidden'}`}
            onClick={close}
          >
            <img
              src={item.src}
              alt={item.alt || ''}
              onClick={(e) => {
                e.stopPropagation();
                setZoom((z) => !z);
              }}
              style={zoom ? { maxWidth: 'none', maxHeight: 'none', width: '200%' } : undefined}
              className={`rounded-lg object-contain shadow-2xl select-none ${
                zoom ? 'cursor-zoom-out' : 'cursor-zoom-in max-h-full max-w-full'
              }`}
            />
          </div>
          <span className="absolute bottom-4 left-1/2 -translate-x-1/2 text-xs text-white/60 pointer-events-none">
            {zoom ? 'Click image to zoom out' : 'Click image to zoom in'}
          </span>
        </div>
      ) : null}
    </LightboxCtx.Provider>
  );
}