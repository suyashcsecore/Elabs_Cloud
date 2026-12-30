import React from 'react'
import { dummyUserData } from '../assets/assets'
import { MapPin, MessageCircle, Plus, UserPlus } from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import { useAuth } from '@clerk/clerk-react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'
import toast from 'react-hot-toast'
import { fetchUser } from '../features/user/userSlice'

const UserCard = ({user}) => {

    const currentUser = useSelector((state) => state.user.value)
    const {getToken} = useAuth()
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const isConnected = Array.isArray(currentUser?.connections) && currentUser.connections.includes(user._id)
    const isFollowing = Array.isArray(currentUser?.following) && currentUser.following.includes(user._id)

    const handleFollow = async () => {
        try {
            const { data } = await api.post('/api/user/follow', {id: user._id}, {
                headers: { Authorization: `Bearer ${await getToken()}` }
            })
            if (data.success) {
                toast.success(data.message)
                dispatch(fetchUser(await getToken()))
            }else{
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message)
        }
    }

    const handleConnectionRequest = async () => {
        if(!currentUser){
            toast.error('Could not load your profile. Please refresh and try again.')
            return
        }

        if(isConnected){
            return navigate('/chitchat/messages/' + user._id)
        }

        try {
            const { data } = await api.post('/api/user/connect', {id: user._id}, {
                headers: { Authorization: `Bearer ${await getToken()}` }
            })
            if (data.success) {
                toast.success(data.message)
            }else{
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message)
        }
    }

  return (
    <div key={user._id} className='p-4 pt-6 flex flex-col justify-between w-72 bg-[#121214] border border-[#292929] hover:border-[#FF6A00]/40 rounded-xl transition-all shadow-md group'>
        <div className='text-center'>
            <img src={user.profile_picture} alt="" className='rounded-full w-16 h-16 object-cover shadow-md mx-auto border-2 border-[#292929] group-hover:border-[#FF6A00] transition-colors'/>
            <p className='mt-4 font-semibold text-[#F5F5F5]'>{user.full_name}</p>
            {user.username && <p className='text-[#FF6A00] text-sm font-medium'>@{user.username}</p>}
            {user.bio && <p className='text-[#A3A3A3] mt-2 text-center text-xs line-clamp-2 px-2'>{user.bio}</p>}
        </div>

        <div className='flex items-center justify-center gap-2 mt-4 text-xs text-[#A3A3A3]'>
            {user.location && (
                <div className='flex items-center gap-1 bg-[#18181A] border border-[#292929] rounded-full px-3 py-1'>
                    <MapPin className='w-3.5 h-3.5 text-[#FF6A00]'/> <span className='truncate max-w-[80px]'>{user.location}</span>
                </div>
            )}
            <div className='flex items-center gap-1 bg-[#18181A] border border-[#292929] rounded-full px-3 py-1'>
                <span className='text-[#F5F5F5] font-semibold'>{user.followers?.length || 0}</span> Followers
            </div>
        </div>

        <div className='flex mt-5 gap-2'>
            {/* Follow Button */}
            <button 
                onClick={handleFollow} 
                disabled={!currentUser || isFollowing}
                className={`w-full py-2 rounded-lg flex justify-center items-center gap-2 text-xs font-semibold transition active:scale-95 cursor-pointer ${
                    isFollowing
                        ? 'bg-[#18181A] text-[#A3A3A3] border border-[#292929] cursor-not-allowed'
                        : 'bg-gradient-to-r from-[#FF6A00] to-[#FF8C32] hover:from-[#e55f00] hover:to-[#e57d2a] text-black shadow-lg shadow-[#FF6A00]/20'
                }`}
            >
                <UserPlus className='w-3.5 h-3.5'/> {isFollowing ? 'Following' : 'Follow'}
            </button>
            {/* Connection Request Button / Message Button */}
            <button 
                onClick={handleConnectionRequest} 
                className='flex items-center justify-center w-12 bg-[#18181A] border border-[#292929] hover:border-[#FF6A00] text-[#A3A3A3] hover:text-[#FF6A00] rounded-lg cursor-pointer active:scale-95 transition'
                title={isConnected ? "Send Message" : "Connect"}
            >
                {
                    isConnected ?
                    <MessageCircle className='w-4 h-4 transition'/>
                    :
                    <Plus className='w-4 h-4 transition'/>
                }
            </button>
        </div>
    </div>
  )
}

export default UserCard
