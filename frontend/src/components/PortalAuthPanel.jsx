import AsciiFieldBackground from './AsciiFieldBackground';
import CircularLogo from './CircularLogo';
import { tiltGlass, resetGlass } from '../lib/tilt-glass';
import './portal-auth-panel.css';
import './auth-control-glow.css';

export const portalClerkAppearance = {
  cssLayerName: 'clerk',
  variables: {
    colorPrimary: '#ff9950',
    colorPrimaryForeground: '#1b1010',
    colorBackground: '#151824',
    colorForeground: '#f6f6ff',
    colorMutedForeground: '#bdc5d8',
    colorInputForeground: '#f6f6ff',
    colorInputBackground: '#141827',
    colorNeutral: '#dbe4ff',
    borderRadius: '0.85rem',
  },
  elements: {
    rootBox: 'portal-clerk-root auth-clerk-glow',
    cardBox: 'portal-clerk-box',
    card: 'portal-clerk-card',
    socialButtonsBlockButton: 'portal-clerk-social',
    formFieldInput: 'portal-clerk-input',
    formButtonPrimary: 'portal-clerk-primary',
    footer: 'portal-clerk-footer',
    footerActionLink: 'portal-clerk-link',
  },
};

export default function PortalAuthPanel({ title, accent, subtitle, children }) {
  return (
    <div className="portal-auth relative isolate flex min-h-[calc(100svh-5rem)] items-center justify-center overflow-clip bg-black px-4 py-8 text-white sm:py-12">
      <AsciiFieldBackground />
      <div
        className="tilt-glass portal-auth__panel relative z-10 w-full max-w-[34rem] rounded-[26px] p-5 sm:p-9"
        onPointerMove={(event) => tiltGlass(event, event.currentTarget, .36)}
        onPointerLeave={resetGlass}
        onPointerCancel={resetGlass}
      >
        <div className="mb-6 text-center">
          <div className="portal-auth__logo mx-auto mb-3 grid w-fit place-items-center rounded-full">
            <CircularLogo size="md" />
          </div>
          <h1 className="portal-auth__title text-3xl font-black tracking-tight sm:text-4xl">
            {title} <span className="text-[#FF6A00]">{accent}</span>
          </h1>
          <p className="mt-2 text-sm text-slate-300">{subtitle}</p>
        </div>
        {children}
      </div>
    </div>
  );
}
