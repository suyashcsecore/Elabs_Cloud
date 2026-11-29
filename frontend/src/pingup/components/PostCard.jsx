import React, { useState } from 'react'
import { BadgeCheck, Heart, MessageCircle, Share2 } from 'lucide-react'
import moment from 'moment'
import { dummyUserData } from '../assets/assets'
import { useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux';
import { useAuth } from '@clerk/clerk-react'
import api from '../api/axios'
import toast from 'react-hot-toast'

const PostCard = ({post}) => {

    const postWithHashtags = post.content.replace(/(#\w+)/g, '<span class="text-indigo-600">$1</span>')
    const [likes, setLikes] = useState(post.likes_count)
    const currentUser = useSelector((state) => state.user.value)

    const { getToken } = useAuth()

    const handleLike = async () => {
        try {
            const { data } = await api.post(`/api/post/like`, {postId: post._id}, {headers: { Authorization: `Bearer ${await getToken()}` }})

            if (data.success){
               toast.success(data.message) 
               setLikes(prev =>{
                if(prev.includes(currentUser._id)){
                    return prev.filter(id=> id !== currentUser._id)
                }else{
                    return [...prev, currentUser._id]
                }
               })
            }else{
                toast(data.message)
            }
        } catch (error) {
            toast.error(error.message)
        }
    }

    const navigate = useNavigate()

  return (
    <div className='bg-[#121214] border border-[#292929] hover:border-[#FF6A00]/40 rounded-2xl shadow p-5 space-y-4 w-full max-w-2xl text-[#F5F5F5] transition-all'>
        {/* User Info */}
        <div onClick={()=> navigate('/chitchat/profile/' + post.user._id)} className='inline-flex items-center gap-3 cursor-pointer'>
            <img src={post.user.profile_picture} alt="" className='w-10 h-10 rounded-full border border-[#292929]'/>
            <div>
                <div className='flex items-center space-x-1.5'>
                    <span className='font-bold text-sm text-[#F5F5F5]'>{post.user.full_name}</span>
                    <BadgeCheck className='w-4 h-4 text-[#FF6A00]'/>
                </div>
                <div className='text-[#A3A3A3] text-xs'>@{post.user.username} • {moment(post.createdAt).fromNow()}</div>
            </div>
        </div>
         {/* Content */}
         {post.content && <div className='text-[#F5F5F5] text-sm whitespace-pre-line leading-relaxed' dangerouslySetInnerHTML={{__html: postWithHashtags}}/>}

       {/* Images */}
       <div className='grid grid-cols-2 gap-2'>
            {post.image_urls.map((img, index)=>(
                <img src={img} key={index} className={`w-full h-48 object-cover rounded-xl border border-[#292929] ${post.image_urls.length === 1 && 'col-span-2 h-auto'}`} alt="" />
            ))}
       </div>

        {/* Actions */}
        <div className='flex items-center gap-5 text-[#A3A3A3] text-xs font-semibold pt-3 border-t border-[#292929]'>
            <div className='flex items-center gap-1.5 cursor-pointer hover:text-[#FF6A00] transition' onClick={handleLike}>
                <Heart className={`w-4 h-4 ${likes.includes(currentUser?._id) ? 'text-[#FF6A00] fill-[#FF6A00]' : ''}`} />
                <span>{likes.length}</span>
            </div>
            <div className='flex items-center gap-1.5 hover:text-[#FF8C32] transition cursor-pointer'>
                <MessageCircle className="w-4 h-4 text-[#FF8C32]"/>
                <span>Chat</span>
            </div>
            <div className='flex items-center gap-1.5 hover:text-white transition cursor-pointer'>
                <Share2 className="w-4 h-4"/>
                <span>Share</span>
            </div>
        </div>

    </div>
  )
}

export default PostCard
