import React, { useEffect, useState } from 'react'
import { dummyRecentMessagesData } from '../assets/assets'
import { Link } from 'react-router-dom'
import moment from 'moment'
import { useAuth, useUser } from '@clerk/clerk-react'
import api from '../api/axios'
import toast from 'react-hot-toast'

const RecentMessages = () => {

    const [messages, setMessages] = useState([])
    const {user} = useUser()
    const {getToken} = useAuth()

    const fetchRecentMessages = async () => {
        try {
          const token = await getToken()
            const { data } = await api.get('/api/user/recent-messages', {
                headers: { Authorization: `Bearer ${token}` }
            })
            if(data.success){
                // Group messages by sender and get the latest message for each sender
                const groupedMessages = data.messages.reduce((acc, message)=>{
                    const senderId = message.from_user_id._id;
                    if(!acc[senderId] || new Date(message.createdAt) > new Date(acc[senderId].createdAt)){
                        acc[senderId] = message
                    }
                    return acc;
                }, {})

                // Sort messages by date
                const sortedMessages = Object.values(groupedMessages).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

                setMessages(sortedMessages)
            }else{
                toast.error(data.message)
            }
        } catch (error) {
             toast.error(error.message)
        }
    }

    useEffect(()=>{
        if(user){
            fetchRecentMessages()
            setInterval(fetchRecentMessages, 30000)
            return ()=> {clearInterval()}
        }
        
    },[user])

  return (
    <div className='bg-[#121214] border border-[#292929] max-w-xs p-4 min-h-20 rounded-xl shadow-md text-xs text-[#F5F5F5]'>
      <div className='flex items-center justify-between mb-3 border-b border-[#292929] pb-2'>
        <h3 className='font-semibold text-[#F5F5F5] text-xs tracking-wide uppercase'>Recent Messages</h3>
        <span className='text-[10px] text-[#FF6A00] font-medium'>{messages.length} chats</span>
      </div>
      <div className='flex flex-col max-h-56 overflow-y-scroll no-scrollbar divide-y divide-[#292929]/50'>
        {
            messages.length > 0 ? (
                messages.map((message, index)=>(
                    <Link to={`/chitchat/messages/${message.from_user_id._id}`} key={index} className='flex items-center gap-3 py-2.5 px-2 hover:bg-[#18181A] rounded-lg transition-colors group'>
                        <img src={message.from_user_id.profile_picture} alt="" className='w-8 h-8 rounded-full object-cover border border-[#292929] group-hover:border-[#FF6A00] transition-colors'/>
                        <div className='w-full min-w-0'>
                            <div className='flex items-center justify-between gap-1'>
                                <p className='font-semibold text-[#F5F5F5] truncate text-xs group-hover:text-[#FF6A00] transition-colors'>{message.from_user_id.full_name}</p>
                                <p className='text-[10px] text-[#A3A3A3] shrink-0'>{moment(message.createdAt).fromNow()}</p>
                            </div>
                            <div className='flex items-center justify-between mt-0.5 gap-1'>
                                <p className='text-[#A3A3A3] text-[11px] truncate'>{message.text ? message.text : '📷 Media'}</p>
                                {!message.seen && <p className='bg-[#FF6A00] text-black font-bold w-4 h-4 flex items-center justify-center rounded-full text-[9px] shrink-0'>1</p>}
                            </div>
                        </div>
                    </Link>
                ))
            ) : (
                <div className='py-6 text-center text-[#A3A3A3] text-xs'>
                    <p>No recent messages</p>
                </div>
            )
        }
      </div>
    </div>
  )
}

export default RecentMessages
