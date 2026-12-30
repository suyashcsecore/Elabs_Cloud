import { UserButton } from '@clerk/clerk-react';
import './clerk-account-glass.css';
import './auth-control-glow.css';

const variables = {
  colorPrimary: '#ff9a51',
  colorPrimaryForeground: '#1d110a',
  colorBackground: '#171925',
  colorForeground: '#f6f5fc',
  colorMutedForeground: '#c3c5d4',
  colorInputBackground: '#1d202f',
  colorInputForeground: '#f6f5fc',
  colorNeutral: '#ebedff',
  borderRadius: '0.875rem',
};

const menuAppearance = {
  cssLayerName: 'clerk',
  variables,
  elements: {
    avatarBox: 'h-8 w-8 rounded-full',
    userButtonTrigger: 'auth-clerk-animated auth-glow-blue rounded-full',
    userButtonPopoverCard: 'elabs-clerk-glass auth-clerk-glow',
    userButtonPopoverMain: 'elabs-clerk-clear',
    userButtonPopoverFooter: 'elabs-clerk-footer',
    userButtonPopoverActionButton: 'elabs-clerk-action elabs-clerk-menu-action auth-clerk-animated',
  },
};

const profileAppearance = {
  cssLayerName: 'clerk',
  variables,
  elements: {
    modalBackdrop: 'elabs-clerk-backdrop',
    modalContent: 'elabs-clerk-modal',
    cardBox: 'elabs-clerk-glass elabs-clerk-profile auth-clerk-glow',
    card: 'elabs-clerk-clear',
    scrollBox: 'elabs-clerk-account-pane',
    pageScrollBox: 'elabs-clerk-clear',
    navbar: 'elabs-clerk-sidebar',
    navbarButton: 'elabs-clerk-action elabs-clerk-tab auth-clerk-animated auth-glow-purple',
    profileSectionPrimaryButton: 'elabs-clerk-action elabs-clerk-inline-action auth-clerk-animated auth-glow-green',
    formButtonPrimary: 'auth-clerk-animated auth-glow-orange',
    formButtonReset: 'auth-clerk-animated auth-glow-purple',
    menuButton: 'elabs-clerk-action elabs-clerk-icon-action',
    modalCloseButton: 'elabs-clerk-action elabs-clerk-icon-action',
    footer: 'elabs-clerk-footer',
  },
};

export default function AccountUserButton({ afterSignOutUrl }) {
  return (
    <UserButton
      afterSignOutUrl={afterSignOutUrl}
      appearance={menuAppearance}
      userProfileProps={{ appearance: profileAppearance }}
    />
  );
}
