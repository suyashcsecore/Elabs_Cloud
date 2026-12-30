import { Link, useNavigate } from 'react-router-dom'
import MenuItems from './MenuItems'
import { CirclePlus, LogOut, MessageSquareText } from 'lucide-react'
import {UserButton, useClerk} from '@clerk/clerk-react'
import { useSelector } from 'react-redux';

const Sidebar = ({sidebarOpen, setSidebarOpen}) => {

    const navigate = useNavigate()
    const user = useSelector((state) => state.user.value)
    const {signOut} = useClerk()

  return (
    <div className={`w-60 xl:w-72 bg-[#121214] border-r border-[#292929] text-[#F5F5F5] flex flex-col justify-between items-center max-sm:absolute top-0 bottom-0 z-20 ${sidebarOpen ? 'translate-x-0' : 'max-sm:-translate-x-full'} transition-all duration-300 ease-in-out`}>
      <div className='w-full'>
            {/* ChitChat Branding Header */}
            <div onClick={()=> navigate('/chitchat')} className='flex items-center gap-2.5 px-6 py-5 cursor-pointer border-b border-[#292929] mb-6'>
                <div className='w-9 h-9 rounded-xl bg-[#FF6A00]/10 border border-[#FF6A00]/30 flex items-center justify-center text-[#FF6A00]'>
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

            <Link to='/chitchat/create-post' className='flex items-center justify-center gap-2 py-2.5 mt-6 mx-6 rounded-xl bg-gradient-to-r from-[#FF6A00] to-[#FF8C32] hover:opacity-90 active:scale-95 transition text-black font-extrabold text-xs uppercase tracking-wider cursor-pointer shadow-lg shadow-orange-950/40'>
                <CirclePlus className='w-4 h-4'/>
                Create Post
            </Link>

            <a href='/' className='flex items-center justify-center gap-2 py-2.5 mt-3 mx-6 rounded-xl border border-[#292929] bg-[#18181A] text-[#A3A3A3] hover:text-[#F5F5F5] hover:border-[#FF6A00]/40 active:scale-95 transition-all cursor-pointer font-bold text-xs uppercase tracking-wider shadow-sm'>
                <span className="text-base leading-none">&larr;</span>
                Back to Evantra Home
            </a>
      </div>

        <div className='w-full border-t border-[#292929] p-4 px-6 flex items-center justify-between bg-[#141414]'>
            <div className='flex gap-2.5 items-center cursor-pointer'>
                <UserButton appearance={{variables:{colorPrimary:"#ff9a51",colorBackground:"#171925",colorText:"#f6f5fc"},elements:{avatarBox:"ring-2 ring-orange-400/40"}}} />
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
