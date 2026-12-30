import GlyphBackground from '../components/GlyphBackground';
import { assets } from '../assets/assets'
import { Star, ShieldCheck, Sparkles } from 'lucide-react'
import { SignIn } from '@clerk/clerk-react'

const Login = () => {
  return (
    <div className='min-h-screen flex flex-col md:flex-row bg-[#0B0B0C] text-[#F5F5F5] relative isolate overflow-hidden'>
      <GlyphBackground />
      {/* Warm amber/orange ambient background bloom */}
      <div className='absolute top-1/2 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[450px] bg-gradient-to-tr from-[#FF6A00]/15 via-[#FF8C32]/10 to-transparent rounded-full blur-3xl pointer-events-none' />

      {/* Left side : Branding  */}
      <div className='flex-1 flex flex-col items-start justify-between p-6 md:p-10 lg:pl-32 relative z-10'>
        <div className='flex items-center gap-3'>
          <div className='w-10 h-10 rounded-xl bg-gradient-to-br from-[#FF6A00] to-[#FF8C32] flex items-center justify-center shadow-lg shadow-[#FF6A00]/20'>
            <Sparkles className='w-5 h-5 text-black' />
          </div>
          <span className='text-2xl font-black tracking-tight text-[#F5F5F5]'>
            Chit<span className='text-[#FF6A00]'>Chat</span>
          </span>
        </div>

        <div className='my-auto py-10'>
          <div className='flex items-center gap-3 mb-5'>
            <img src={assets.group_users} alt="" className='h-8 md:h-10' />
            <div>
              <div className='flex gap-0.5'>
                {Array(5).fill(0).map((_, i) => (
                  <Star key={i} className='size-4 text-transparent fill-[#FF6A00]' />
                ))}
              </div>
              <p className='text-xs text-[#A3A3A3] mt-0.5'>Used by KIIT & E-Labs community</p>
            </div>
          </div>
          <h1 className='text-3xl md:text-5xl lg:text-6xl font-black tracking-tight text-[#F5F5F5] leading-tight'>
            More than just friends, <span className='text-[#FF6A00]'>truly connect</span>
          </h1>
          <p className='text-lg md:text-2xl text-[#A3A3A3] mt-4 max-w-md'>
            Connect with the KIIT & E-Labs community on ChitChat.
          </p>
        </div>

        <div className='flex items-center gap-2 text-xs text-[#A3A3A3]'>
          <ShieldCheck className='w-4 h-4 text-[#FF6A00]' />
          <span>Restricted to official KIIT institutional accounts (@kiit.ac.in)</span>
        </div>
      </div>

      {/* Right side: Login Form */}
      <div className='flex-1 flex flex-col items-center justify-center p-6 sm:p-10 relative z-10'>
        <div className='w-full max-w-md p-6 sm:p-8 rounded-3xl bg-[#121214] border border-[#292929] shadow-2xl relative overflow-hidden'>
          <div className='absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#FF6A00] via-[#FF8C32] to-[#FF6A00]' />
          <div className='mb-6 text-center'>
            <span className='text-[11px] font-bold uppercase tracking-wider text-[#FF6A00] bg-[#FF6A00]/10 border border-[#FF6A00]/20 px-3 py-1 rounded-full'>
              KIIT Institutional Login
            </span>
            <p className='text-xs text-[#A3A3A3] mt-2'>
              Please sign in with your official KIIT email (<span className='text-[#F5F5F5] font-mono'>rollno@kiit.ac.in</span>)
            </p>
          </div>
          <SignIn
            forceRedirectUrl="/chitchat"
            fallbackRedirectUrl="/chitchat"
            signUpForceRedirectUrl="/chitchat"
            signUpFallbackRedirectUrl="/chitchat"
            appearance={{
              elements: {
                rootBox: "w-full focus-within:shadow-[0_0_24px_#ff6a0020]",
                card: "bg-transparent shadow-none border-0 p-0 text-[#F5F5F5] w-full",
                headerTitle: "hidden",
                headerSubtitle: "hidden",
                socialButtonsBlockButton: "hover:shadow-[0_0_16px_#ff6a0030] bg-[#18181A] hover:bg-[#252528] text-[#F5F5F5] border border-[#292929] hover:border-[#FF6A00]/50 rounded-xl py-3 text-xs font-semibold transition-all shadow-sm",
                socialButtonsBlockButtonText: "text-[#F5F5F5] font-medium text-xs",
                dividerLine: "bg-[#292929]",
                dividerText: "text-[#A3A3A3] text-xs uppercase font-medium",
                formFieldLabel: "text-[#A3A3A3] text-xs font-semibold tracking-wide",
                formFieldInput: "bg-[#18181A] border border-[#292929] text-[#F5F5F5] placeholder-slate-500 focus:border-[#FF6A00] rounded-xl text-xs py-3",
                formButtonPrimary: "hover:shadow-[0_0_20px_#ff6a0040] bg-gradient-to-r from-[#FF6A00] to-[#FF8C32] hover:from-[#e55f00] hover:to-[#e57d2a] text-black font-bold text-xs py-3 rounded-xl shadow-lg shadow-[#FF6A00]/20 active:scale-95 transition",
                footerActionText: "text-[#A3A3A3] text-xs",
                footerActionLink: "text-[#FF6A00] hover:underline font-semibold text-xs",
                identityPreviewText: "text-[#F5F5F5] text-xs",
                identityPreviewEditButton: "text-[#FF6A00]",
              }
            }}
          />
        </div>
      </div>
    </div>
  )
}

export default Login
