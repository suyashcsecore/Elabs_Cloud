import React from 'react'
import { assets } from '../assets/assets'
import { Star } from 'lucide-react'
import {SignIn} from '@clerk/clerk-react'

const Login = () => {
  return (
    <div className='min-h-screen flex flex-col md:flex-row'>
      {/* Background Image */}
      <img src={assets.bgImage} alt="" className='absolute top-0 left-0 -z-1 w-full h-full object-cover'/>

      {/* left side : Branding  */}
      <div className='flex-1 flex flex-col items-start justify-between p-6 md:p-10 lg:pl-40'>
        <img src={assets.logo} alt="" className='h-12 object-contain'/>
        <div>
            <div className='flex items-center gap-3 mb-4 max-md:mt-10'> 
                <img src={assets.group_users} alt="" className='h-8 md:h-10'/>
                <div>
                    <div className='flex'>
                        {Array(5).fill(0).map((_, i)=>(<Star key={i} className='size-4 md:size-4.5 text-transparent fill-amber-500'/>))}
                    </div>
                    <p>Used by 12k+ developers</p>
                </div>
            </div>
            <h1 className='text-3xl md:text-6xl md:pb-2 font-bold bg-gradient-to-r from-indigo-950 to-indigo-800 bg-clip-text text-transparent'>More than just friends truly connect</h1>
            <p className='text-xl md:text-3xl text-indigo-900 max-w-72 md:max-w-md'>connect with global community on pingup.</p>
        </div>
        <span className='md:h-10'></span>
      </div>
      {/* Right side: Login Form */}
      <div className='flex-1 flex flex-col items-center justify-center p-6 sm:p-10'>
        <div className="mb-4 text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-orange-600 bg-orange-100 px-3 py-1 rounded-full">
            KIIT Institutional Login
          </span>
          <p className="text-xs text-slate-500 mt-1">Please sign in with your official KIIT email (rollno@kiit.ac.in)</p>
        </div>
        <SignIn
          forceRedirectUrl="/chitchat"
          fallbackRedirectUrl="/chitchat"
          signUpForceRedirectUrl="/chitchat"
          signUpFallbackRedirectUrl="/chitchat"
        />
      </div>
    </div>
  )
}

export default Login
