import React from 'react'
import { assets } from '../assets/assets'
import { Star, ShieldCheck, Sparkles } from 'lucide-react'
import { SignIn, SignUp } from '@clerk/clerk-react'
import AsciiAquarium from '../../components/AsciiAquarium'
import PortalAuthPanel, { portalClerkAppearance } from '../../components/PortalAuthPanel'

const Login = ({ signingUp }) => {
  return (
    <div className="relative isolate flex min-h-[calc(100svh-5rem)] flex-col overflow-hidden bg-black text-[#F5F5F5] md:flex-row">
      <div className="absolute inset-0" aria-hidden="true">
        <AsciiAquarium ariaLabel="" style={{ minHeight: 0 }} />
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-linear-to-b from-black/85 via-black/45 to-transparent md:bg-linear-to-r md:from-black/90 md:via-black/45 md:to-transparent" />

      {/* Left side : Branding  */}
      <div className='pointer-events-none min-w-0 flex-1 flex flex-col items-start justify-between p-6 md:p-10 lg:pl-32 relative z-10'>
        <div className='flex items-center gap-3'>
          <div className='w-10 h-10 rounded-xl bg-gradient-to-br from-[#FF6A00] to-[#FF8C32] flex items-center justify-center shadow-lg shadow-[#FF6A00]/20'>
            <Sparkles className='w-5 h-5 text-black' />
          </div>
          <span className='text-2xl font-black tracking-tight text-[#F5F5F5]'>
            Chit<span className='text-[#FF6A00]'>Chat</span>
          </span>
        </div>

        <div className='my-auto py-10 [text-shadow:0_2px_16px_#000,0_0_8px_#000]'>
          <div className='flex items-center gap-3 mb-5'>
            <img src={assets.group_users} alt="" className='h-8 md:h-10' />
            <div>
              <div className='flex gap-0.5'>
                {Array(5).fill(0).map((_, i) => (
                  <Star key={i} className='size-4 text-transparent fill-[#FF6A00]' />
                ))}
              </div>
              <p className='mt-0.5 text-sm font-medium text-slate-100'>Used by KIIT & E-Labs community</p>
            </div>
          </div>
          <h1 className='text-3xl md:text-5xl lg:text-6xl font-black tracking-tight text-white leading-tight'>
            More than just friends, <span className='text-[#FF6A00]'>truly connect</span>
          </h1>
          <p className='text-lg md:text-2xl text-slate-200 mt-4 max-w-md'>
            Connect with the KIIT & E-Labs community on ChitChat.
          </p>
        </div>

        <div className='flex items-center gap-2 text-sm font-medium text-slate-100 [text-shadow:0_1px_6px_#000]'>
          <ShieldCheck className='w-4 h-4 shrink-0 text-[#ff9547]' />
          <span>Restricted to official KIIT institutional accounts (@kiit.ac.in)</span>
        </div>
      </div>

      <div className="relative z-10 flex min-w-0 flex-1 items-center justify-center px-4 pb-8 sm:px-8 md:py-10">
        <PortalAuthPanel
          embedded
          title={signingUp ? 'Create' : 'Portal'}
          accent={signingUp ? 'Profile' : 'Sign In'}
          subtitle={signingUp ? 'E Labs at KIIT University' : 'KIIT Student & Event Platform'}
        >
          <div className="portal-auth__notice mb-5">
            <ShieldCheck className="w-5 h-5 shrink-0 text-orange-400" />
            <div className="leading-snug">
              <strong>KIIT institutional account</strong>
              <span>{signingUp ? 'Register' : 'Sign in'} with your <span className="text-orange-300">@kiit.ac.in</span> email.</span>
            </div>
          </div>
          <div className="flex flex-col items-center justify-center">
            {signingUp ? (
              <SignUp
                routing="hash"
                signInUrl="/chitchat"
                forceRedirectUrl="/chitchat"
                appearance={portalClerkAppearance}
              />
            ) : (
              <SignIn
                routing="hash"
                signUpUrl="/chitchat/sign-up"
                forceRedirectUrl="/chitchat"
                signUpForceRedirectUrl="/chitchat"
                appearance={portalClerkAppearance}
              />
            )}
          </div>
        </PortalAuthPanel>
      </div>
    </div>
  )
}

export default Login
