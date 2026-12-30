import React from 'react'
import { assets, dummyUserData } from '../assets/assets'
import { Link, useNavigate } from 'react-router-dom'
import MenuItems from './MenuItems'
import { CirclePlus, LogOut, MessageSquareText } from 'lucide-react'
import { useClerk } from '@clerk/clerk-react'
import AccountUserButton from '../../components/AccountUserButton'
import { useSelector } from 'react-redux';

const Sidebar = ({sidebarOpen, setSidebarOpen}) => {

    const navigate = useNavigate()
    const user = useSelector((state) => state.user.value)
    const {signOut} = useClerk()

  return (
    <div className={`chat-sidebar w-60 shrink-0 xl:w-72 text-[#F5F5F5] flex flex-col justify-between items-center max-sm:absolute top-0 bottom-0 z-20 ${sidebarOpen ? 'translate-x-0' : 'max-sm:-translate-x-full'} transition-all duration-300 ease-in-out`}>
      <div className='w-full'>
            {/* ChitChat Branding Header */}
            <div onClick={()=> navigate('/chitchat')} className='flex items-center gap-2.5 px-6 py-5 cursor-pointer border-b border-[#292929] mb-6'>
                <div className='chat-symbol size-9 shrink-0'>
                    <MessageSquareText className='w-5 h-5' />
                </div>
                <div>
                    <h1 className='text-base font-extrabold tracking-tight text-[#F5F5F5] leading-tight'>
                        Evantra <span className='text-[#FF6A00]'>ChitChat</span>
                    </h1>
                    <p className='text-[10px] text-[#A3A3A3] uppercase font-bold tracking-wider'>Campus Social & Chat</p>
                </div>
            </div>

            <MenuItems setSidebarOpen={setSidebarOpen}/>

            <Link to='/chitchat/create-post' className='shiny-button shiny-button--purple flex items-center justify-center gap-2 py-2.5 mt-6 mx-6 hover:opacity-90 active:scale-95 transition font-extrabold text-xs uppercase tracking-wider cursor-pointer'>
                <CirclePlus className='w-4 h-4'/>
                Create Post
            </Link>

            <a href='/' className='chat-pill flex justify-center mt-3 mx-6'>
                <span className="text-base leading-none">&larr;</span>
                Back to Evantra Home
            </a>
      </div>

        <div className='chat-sidebar-account w-full p-4 px-6 flex items-center justify-between'>
            <div className='flex gap-2.5 items-center cursor-pointer'>
                <AccountUserButton />
                <div>
                    <h1 className='text-xs font-bold text-[#F5F5F5] line-clamp-1'>{user?.full_name || 'KIIT Student'}</h1>
                    <p className='text-[11px] text-[#A3A3A3]'>@{user?.username || 'student'}</p>
                </div>
            </div>
            <button onClick={signOut} title="Sign Out" className='text-[#A3A3A3] hover:text-rose-400 transition cursor-pointer p-1'>
                <LogOut className='w-4 h-4'/>
            </button>
        </div>

    </div>
  )
}

export default Sidebar
