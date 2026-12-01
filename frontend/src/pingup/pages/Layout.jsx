import React, { useState } from 'react'
import Sidebar from '../components/Sidebar'
import { Outlet } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { dummyUserData } from '../assets/assets'
import Loading from '../components/Loading'
import { useSelector } from 'react-redux'
import checkinBg from '../../assets/checkin-bg.jpg'

const Layout = () => {
    const user = useSelector((state)=>state.user.value)
    const [sidebarOpen, setSidebarOpen] = useState(false)

    // Render layout even if pingup profile is resolving, avoiding infinite blank spinner
    return (
    <div className='w-full flex min-h-[calc(100vh-5rem)] relative bg-[#0B0B0C] text-[#F5F5F5]'>
        <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen}/>

        <div
          className='flex-1 bg-[#0B0B0C] bg-repeat min-h-[calc(100vh-5rem)] overflow-x-hidden'
          style={{
            backgroundImage: `linear-gradient(rgba(11, 11, 12, 0.72), rgba(11, 11, 12, 0.82)), url(${checkinBg})`,
            backgroundSize: '420px auto',
          }}
        >
            <Outlet />
        </div>
      {
        sidebarOpen ? 
        <X className='absolute top-3 right-3 p-2 z-100 bg-[#141414] border border-[#292929] rounded-xl shadow w-10 h-10 text-[#F5F5F5] sm:hidden' onClick={()=> setSidebarOpen(false)}/>
        : 
        <Menu className='absolute top-3 right-3 p-2 z-100 bg-[#141414] border border-[#292929] rounded-xl shadow w-10 h-10 text-[#F5F5F5] sm:hidden' onClick={()=> setSidebarOpen(true)}/>
      }
    </div>
  )
}

export default Layout
