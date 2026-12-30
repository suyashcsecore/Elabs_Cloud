import React, { useEffect, useState } from 'react'
import {Users, UserPlus, UserCheck, UserRoundPen, MessageSquare} from 'lucide-react'
import { useNavigate } from 'react-router-dom';
import {useSelector, useDispatch} from 'react-redux'
import { useAuth } from '@clerk/clerk-react';
import { fetchConnections } from '../features/connections/connectionsSlice';
import api from '../api/axios';
import toast from 'react-hot-toast';

const Connections = () => {

  const [currentTab, setCurrentTab] = useState('Followers')

  const navigate = useNavigate()
  const { getToken } = useAuth()
  const dispatch = useDispatch()

  const {connections, pendingConnections, followers, following} = useSelector((state)=>state.connections)

  const dataArray = [
    {label: 'Followers', value: followers, icon: Users },
    {label: 'Following', value: following, icon: UserCheck },
    {label: 'Pending', value: pendingConnections, icon: UserRoundPen },
    {label: 'Connections', value: connections, icon: UserPlus },
  ]

  const handleUnfollow = async (userId) => {
    try {
      const { data } = await api.post('/api/user/unfollow', {id: userId}, {
        headers: { Authorization: `Bearer ${await getToken()}`}
      })
      if (data.success){
        toast.success(data.message)
        dispatch(fetchConnections(await getToken()))
      }else{
        toast(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
  }

   const acceptConnection = async (userId) => {
    try {
      const { data } = await api.post('/api/user/accept', {id: userId}, {
        headers: { Authorization: `Bearer ${await getToken()}`}
      })
      if (data.success){
        toast.success(data.message)
        dispatch(fetchConnections(await getToken()))
      }else{
        toast(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
  }

  useEffect(()=>{
    getToken().then((token)=>{
      dispatch(fetchConnections(token))
    })
  },[])

  return (
    <div className='min-h-screen bg-transparent text-[#F5F5F5]'>
      <div className='max-w-6xl mx-auto p-6 md:p-8'>

      {/* Title */}
      <div className='mb-8 pb-4 border-b border-[#292929]'>
          <h1 className='text-3xl font-extrabold text-[#F5F5F5] tracking-tight mb-1'>
            ChitChat <span className='text-[#FF6A00]'>Connections</span>
          </h1>
          <p className='text-xs text-[#A3A3A3]'>Manage your student network, followers, and collaborator circles</p>
      </div>

      {/* Counts */}
      <div className='mb-8 grid grid-cols-2 sm:grid-cols-4 gap-4'>
        {dataArray.map((item, index)=>(
          <div key={index} className='flex flex-col items-center justify-center p-4 border border-[#292929] bg-[#121214] rounded-2xl shadow-sm'>
            <b className='text-2xl font-black text-[#F5F5F5]'>{item.value?.length || 0}</b>
            <p className='text-xs text-[#A3A3A3] font-medium uppercase tracking-wider mt-1'>{item.label}</p>
          </div>
        ))}
      </div>

       {/* Tabs */}
       <div className='inline-flex flex-wrap items-center border border-[#292929] rounded-2xl p-1.5 bg-[#121214] shadow-sm gap-1'>
        {
          dataArray.map((tab)=>(
            <button
              onClick={()=> setCurrentTab(tab.label)}
              key={tab.label}
              className={`cursor-pointer flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all ${
                currentTab === tab.label
                  ? 'bg-[#FF6A00] text-black shadow-md'
                  : 'text-[#A3A3A3] hover:text-[#F5F5F5] hover:bg-[#18181A]'
              }`}
            >
              <tab.icon className='w-3.5 h-3.5'/>
              <span>{tab.label}</span>
              <span className={`text-[10px] px-2 py-0.5 rounded-full ${currentTab === tab.label ? 'bg-black/20 text-black font-extrabold' : 'bg-[#18181A] text-[#A3A3A3]'}`}>
                {tab.value?.length || 0}
              </span>
            </button>
          ))
        }
       </div>

       {/* Connections List */}
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-6'>
          {dataArray.find((item)=>item.label === currentTab)?.value?.length === 0 ? (
            <div className='col-span-full p-12 text-center rounded-2xl bg-[#121214] border border-[#292929] text-[#A3A3A3] text-xs'>
              No {currentTab.toLowerCase()} found in your account.
            </div>
          ) : (
            dataArray.find((item)=>item.label === currentTab)?.value?.map((user)=>(
            <div key={user._id} className='flex flex-col justify-between p-5 bg-[#121214] border border-[#292929] hover:border-[#FF6A00]/40 rounded-2xl shadow transition-all'>
              <div className='flex gap-4 items-start'>
                <img src={user.profile_picture} alt="" className="rounded-full w-12 h-12 border border-[#292929]"/>
                <div className='flex-1 min-w-0'>
                  <p className="font-bold text-sm text-[#F5F5F5] truncate">{user.full_name}</p>
                  <p className="text-xs text-[#FF6A00] font-mono">@{user.username}</p>
                  <p className="text-xs text-[#A3A3A3] mt-1 line-clamp-2">{user.bio || 'KIIT Student'}</p>
                </div>
              </div>

              <div className='flex gap-2 mt-5 pt-3 border-t border-[#292929]'>
                <button
                  onClick={()=> navigate(`/chitchat/profile/${user._id}`)}
                  className='flex-1 py-2 text-xs font-bold rounded-xl bg-gradient-to-r from-[#FF6A00] to-[#FF8C32] hover:opacity-90 active:scale-95 transition text-black cursor-pointer text-center'
                >
                  Profile
                </button>
                {
                  currentTab === 'Following' && (
                    <button
                      onClick={()=> handleUnfollow(user._id)}
                      className='px-3 py-2 text-xs font-bold rounded-xl bg-[#18181A] hover:bg-rose-500/20 hover:text-rose-400 border border-[#292929] text-[#A3A3A3] active:scale-95 transition cursor-pointer'
                    >
                      Unfollow
                    </button>
                  )
                }
                {
                  currentTab === 'Pending' && (
                    <button
                      onClick={()=>acceptConnection(user._id)}
                      className='px-3 py-2 text-xs font-bold rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30 active:scale-95 transition cursor-pointer'
                    >
                      Accept
                    </button>
                  )
                }
                {
                  currentTab === 'Connections' && (
                    <button
                      onClick={()=> navigate(`/chitchat/messages/${user._id}`)}
                      className='px-3 py-2 text-xs font-bold rounded-xl bg-[#18181A] hover:bg-[#252528] border border-[#292929] text-[#F5F5F5] active:scale-95 transition cursor-pointer flex items-center justify-center gap-1.5'
                    >
                      <MessageSquare className='w-3.5 h-3.5 text-[#FF6A00]'/>
                      <span>Chat</span>
                    </button>
                  )
                }
              </div>
            </div>
          )))}
        </div>

      </div>
    </div>
  )
}

export default Connections
