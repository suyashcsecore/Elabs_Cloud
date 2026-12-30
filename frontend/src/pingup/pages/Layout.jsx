import React, { useRef, useState } from 'react'
import Sidebar from '../components/Sidebar'
import { Outlet } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import AsciiAquarium from '../../components/AsciiAquarium'
import { tiltGlass } from '../../lib/tilt-glass'
import './chitchat-glass.css'

const Layout = () => {
    const [sidebarOpen, setSidebarOpen] = useState(false)
    const tiltedCard = useRef(null)

    function resetCardTilt() {
      if (tiltedCard.current) {
        delete tiltedCard.current.dataset.tilting
        tiltedCard.current = null
      }
    }

    function moveCardTilt(event) {
      if (event.pointerType === 'touch' || event.buttons) return
      const card = event.target.closest('.chat-glass')
      if (card !== tiltedCard.current) resetCardTilt()
      if (card && event.currentTarget.contains(card)) {
        tiltedCard.current = card
        tiltGlass(event, card, 0.48)
      }
    }

    // Render layout even if pingup profile is resolving, avoiding infinite blank spinner
    return (
    <div className='relative isolate flex min-h-[calc(100svh-5rem)] w-full bg-black text-[#F5F5F5]'
      onPointerMove={moveCardTilt} onPointerLeave={resetCardTilt} onPointerDown={resetCardTilt} onPointerCancel={resetCardTilt}>
        <div className='pointer-events-none absolute inset-0 -z-10' aria-hidden='true'>
          <div className='sticky top-20 h-[calc(100svh-5rem)]'>
            <AsciiAquarium ariaLabel='' interactive={false} style={{ minHeight: 0 }} />
            <div className='absolute inset-0 bg-black/30' />
          </div>
        </div>
        <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen}/>

        <div className='min-w-0 flex-1 overflow-x-clip [text-shadow:0_1px_5px_#000]'>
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
