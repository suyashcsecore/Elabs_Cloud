import React, { useEffect, useRef, useState } from 'react'
import { dummyMessagesData, dummyUserData } from '../assets/assets'
import { ImageIcon, SendHorizonal } from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import { useParams } from 'react-router-dom'
import { useAuth } from '@clerk/clerk-react'
import api from '../api/axios'
import { addMessage, fetchMessages, resetMessages } from '../features/messages/messagesSlice'
import toast from 'react-hot-toast'

const ChatBox = () => {

  const {messages} = useSelector((state)=>state.messages)
  const { userId } = useParams()
  const { getToken } = useAuth()
  const dispatch = useDispatch()

  const [text, setText] = useState('')
  const [image, setImage] = useState(null)
  const [user, setUser] = useState(null)
  const messagesEndRef = useRef(null)

  const connections = useSelector((state) => state.connections.connections)

  const fetchUserMessages = async () => {
    try {
      const token = await getToken()
      dispatch(fetchMessages({token, userId}))
    } catch (error) {
      toast.error(error.message)
    }
  }

  const sendMessage = async () => {
    try {
      if(!text && !image) return

      const token = await getToken()
      const formData = new FormData();
      formData.append('to_user_id', userId)
      formData.append('text', text);
      image && formData.append('image', image);

      const { data } = await api.post('/api/message/send', formData, {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (data.success) {
        setText('')
        setImage(null)
        dispatch(addMessage(data.message))
      }else{
        throw new Error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
  }

  useEffect(()=>{
    fetchUserMessages()

    return ()=>{
      dispatch(resetMessages())
    }
  },[userId])

  useEffect(()=>{
    if(connections.length > 0){
      const user = connections.find(connection => connection._id === userId)
      setUser(user)
    }
  },[connections, userId])

  useEffect(()=>{
    messagesEndRef.current?.scrollIntoView({behavior: "smooth" })
  },[messages])

  return user && (
    <div className='flex flex-col h-[calc(100vh-5rem)] bg-transparent text-[#F5F5F5]'>
      <div className='flex items-center gap-3 p-4 px-6 md:px-10 bg-[#121214] border-b border-[#292929]'>
        <img src={user.profile_picture} alt="" className="size-10 rounded-full border border-[#292929]"/>
        <div>
          <p className="font-bold text-sm text-[#F5F5F5]">{user.full_name}</p>
          <p className="text-xs text-[#FF6A00] font-mono">@{user.username}</p>
        </div>
      </div>
      <div className='p-5 md:px-10 h-full overflow-y-scroll'>
        <div className='space-y-4 max-w-4xl mx-auto'>
          {
            messages.toSorted((a,b)=> new Date(a.createdAt) - new Date(b.createdAt)).map((message, index)=>(
              <div key={index} className={`flex flex-col ${message.to_user_id !== user._id ? 'items-start' : 'items-end'}`}>
                <div className={`p-3 text-sm max-w-sm rounded-2xl shadow ${
                  message.to_user_id !== user._id
                    ? 'bg-[#18181A] border border-[#292929] text-[#F5F5F5] rounded-bl-none'
                    : 'bg-gradient-to-r from-[#FF6A00] to-[#FF8C32] text-black font-semibold rounded-br-none'
                }`}>
                  {
                  message.message_type === 'image' && <img src={message.media_url} className='w-full max-w-sm rounded-xl mb-2 border border-black/10' alt="" />
                  }
                  <p>{message.text}</p>
                </div>

              </div>
            ))
          }
          <div ref={messagesEndRef} />
        </div>
      </div>
      <div className='px-4 pb-4'>
          <div className='flex items-center gap-3 pl-5 p-2 bg-[#121214] w-full max-w-2xl mx-auto border border-[#292929] shadow rounded-2xl'>
            <input type="text" className='flex-1 outline-none text-xs sm:text-sm text-[#F5F5F5] placeholder:text-[#A3A3A3] bg-transparent' placeholder='Type a message...'
            onKeyDown={e=>e.key === 'Enter' && sendMessage()} onChange={(e)=>setText(e.target.value)} value={text} />

            <label htmlFor="image">
              {
                image 
                ? <img src={URL.createObjectURL(image)} alt="" className='h-8 rounded'/> 
                : <ImageIcon className='size-5 text-[#A3A3A3] hover:text-[#FF6A00] transition cursor-pointer'/>
              }
              <input type="file" id='image' accept="image/*" hidden onChange={(e)=>setImage(e.target.files[0])}/>
            </label>

            <button onClick={sendMessage} className='p-2 rounded-xl bg-gradient-to-r from-[#FF6A00] to-[#FF8C32] hover:opacity-90 active:scale-95 transition cursor-pointer text-black font-bold'>
              <SendHorizonal size={18}/>
            </button>
          </div>
      </div>
    </div>
  )
}

export default ChatBox
