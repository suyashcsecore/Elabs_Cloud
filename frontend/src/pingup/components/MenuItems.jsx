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
              className="chat-nav-link"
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
