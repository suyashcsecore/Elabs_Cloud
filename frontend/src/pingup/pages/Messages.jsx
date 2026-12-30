import React from 'react'
import { Eye, MessageSquare } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'

const Messages = () => {

  const { connections } = useSelector((state)=>state.connections)
  const navigate = useNavigate()

  return (
    <div className='min-h-screen relative bg-transparent text-[#F5F5F5]'>
      <div className='max-w-6xl mx-auto p-6 md:p-8'>
        {/* Title */}
        <div className='mb-8 pb-4 border-b border-[#292929]'>
          <h1 className='text-3xl font-extrabold text-[#F5F5F5] tracking-tight mb-1'>
            ChitChat <span className='text-[#FF6A00]'>Messages</span>
          </h1>
          <p className='text-xs text-[#A3A3A3]'>Talk to fellow KIIT developers, designers, and team members</p>
        </div>

        {/* Connected Users */}
        <div className='flex flex-col gap-3'>
          {connections.length === 0 ? (
            <div className='chat-glass chat-empty max-w-xl'>
              <span className='chat-symbol'><MessageSquare aria-hidden='true' size={24} /></span>
              <h2>No conversations yet</h2>
              <p>Connect with a KIIT peer to start a conversation.</p>
              <Link className='chat-pill' to='/chitchat/discover'>Discover peers</Link>
            </div>
          ) : (
            connections.map((user)=>(
            <div key={user._id} className='max-w-xl flex flex-wrap sm:flex-nowrap items-center gap-4 p-5 chat-glass chat-glass--interactive'>
              <img src={user.profile_picture} alt="" className='rounded-full size-12 border border-[#292929]'/>
              <div className='flex-1'>
                <p className='font-bold text-sm text-[#F5F5F5]'>{user.full_name}</p>
                <p className='text-xs text-[#FF6A00] font-mono'>@{user.username}</p>
                <p className='text-xs text-[#A3A3A3] mt-0.5 line-clamp-1'>{user.bio || 'KIIT Student'}</p>
              </div>

              <div className='flex items-center gap-2'>
                <button type='button' aria-label={`Message ${user.full_name}`} onClick={()=> navigate(`/chitchat/messages/${user._id}`)} className='shiny-button shiny-button--purple size-9 flex items-center justify-center text-xs bg-[#18181A] border border-[#292929] text-[#F5F5F5] active:scale-95 transition cursor-pointer'>
                  <MessageSquare className="w-4 h-4"/>
                </button>

                <button type='button' aria-label={`View ${user.full_name}'s profile`} onClick={()=> navigate(`/chitchat/profile/${user._id}`)} className='size-9 flex items-center justify-center text-xs rounded-xl bg-[#18181A] hover:bg-[#252528] border border-[#292929] text-[#A3A3A3] hover:text-[#F5F5F5] active:scale-95 transition cursor-pointer'>
                  <Eye className="w-4 h-4"/>
                </button>
              </div>

            </div>
          )))}
        </div>
      </div>
    </div>
  )
}

export default Messages
