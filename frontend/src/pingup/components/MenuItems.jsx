import React from 'react'
import { menuItemsData } from '../assets/assets'
import { NavLink } from 'react-router-dom'

const MenuItems = ({setSidebarOpen}) => {
  return (
    <div className='px-4 space-y-1 font-medium'>
      {
        menuItemsData.map(({to, label, Icon})=>(
            <NavLink
              key={to}
              to={to}
              end={to === '/chitchat'}
              onClick={()=> setSidebarOpen(false)}
              className={({isActive})=> `px-3.5 py-2.5 flex items-center gap-3 rounded-xl text-xs font-bold transition-all ${
                isActive
                  ? 'bg-[#FF6A00]/15 text-[#FF6A00] border border-[#FF6A00]/30 shadow-sm'
                  : 'text-[#A3A3A3] hover:text-[#F5F5F5] hover:bg-[#18181A]'
              }`}
            >
                <Icon className="w-4 h-4"/>
                <span>{label}</span>
            </NavLink>
        ))
      }
    </div>
  )
}

export default MenuItems
