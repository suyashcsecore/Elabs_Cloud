import React, { useState } from 'react'
import { dummyUserData } from '../assets/assets'
import { Image, X } from 'lucide-react'
import toast from 'react-hot-toast'
import { useSelector } from "react-redux";
import { useAuth } from '@clerk/clerk-react';
import api from '../api/axios';
import { useNavigate } from 'react-router-dom';

const CreatePost = () => {

  const navigate = useNavigate()
  const [content, setContent] = useState('')
  const [images, setImages] = useState([])
  const [loading, setLoading] = useState(false)

  const user = useSelector((state)=>state.user.value)

  const  { getToken } = useAuth()
  
 const handleSubmit = async () => {
  if(!images.length && !content){
    return toast.error('Please add at least one image or text')
  }
  setLoading(true)

  const postType = images.length && content ? 'text_with_image' : images.length ? 'image' : 'text'

  try {
    const formData = new FormData();
    formData.append('content', content)
    formData.append('post_type', postType)
    images.map((image) =>{
      formData.append('images', image)
    })

    const { data } = await api.post('/api/post/add', formData, {headers: { Authorization: `Bearer ${await getToken()}`}})

    if (data.success) {
      navigate('/chitchat')
    }else{
      console.log(data.message)
      throw new Error(data.message)
    }
  } catch (error) {
    console.log(error.message)
    throw new Error(error.message)
  }
  setLoading(false)
 }

  return (
    <div className='min-h-screen bg-[#0B0B0C] text-[#F5F5F5] py-8'>
      <div className='max-w-4xl mx-auto px-4 sm:px-6'>
         {/* Title */}
         <div className='mb-6'>
          <h1 className='text-2xl sm:text-3xl font-bold text-[#F5F5F5] mb-1'>Create Post</h1>
          <p className='text-[#A3A3A3] text-sm'>Share what's happening in KIIT & Evantra</p>
         </div>

         {/* Form */}
         <div className='max-w-xl bg-[#121214] border border-[#292929] p-5 sm:p-7 rounded-2xl shadow-xl space-y-4'>
            {/* Header */}
            <div className='flex items-center gap-3 border-b border-[#292929] pb-4'>
              <img src={user?.profile_picture} alt="" className='w-11 h-11 rounded-full object-cover border-2 border-[#FF6A00] shadow'/>
              <div>
                <h2 className='font-semibold text-sm text-[#F5F5F5]'>{user?.full_name}</h2>
                <p className='text-xs text-[#FF6A00] font-medium'>@{user?.username || 'member'}</p>
              </div>
            </div>

            {/* Text Area */}
            <textarea 
              className='w-full resize-none min-h-[110px] bg-[#18181A] border border-[#292929] focus:border-[#FF6A00] rounded-xl p-3.5 text-sm outline-none placeholder-[#A3A3A3] text-[#F5F5F5] transition leading-relaxed' 
              placeholder="What's on your mind? Share announcements, questions, or ideas..." 
              onChange={(e)=>setContent(e.target.value)} 
              value={content}
            />

             {/* Images */}
             {
              images.length > 0 && <div className='flex flex-wrap gap-2.5 pt-2'>
                {images.map((image, i)=>(
                  <div key={i} className='relative group rounded-xl overflow-hidden border border-[#292929]'>
                    <img src={URL.createObjectURL(image)} className='h-24 w-24 object-cover' alt="" />
                    <div onClick={()=> setImages(images.filter((_, index)=> index !== i))} className='absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex justify-center items-center cursor-pointer transition'>
                      <X className="w-5 h-5 text-[#FF6A00]"/>
                    </div>
                  </div>
                ))}
              </div>
             }

              {/* Bottom Bar */}
              <div className='flex items-center justify-between pt-4 border-t border-[#292929]'>
                <label htmlFor="images" className='flex items-center gap-2 text-xs font-semibold text-[#A3A3A3] hover:text-[#FF6A00] transition cursor-pointer bg-[#18181A] border border-[#292929] px-3.5 py-2 rounded-xl active:scale-95'>
                  <Image className='w-4 h-4 text-[#FF6A00]'/>
                  <span>Attach Media</span>
                </label>

                <input type="file" id="images" accept='image/*' hidden multiple onChange={(e)=>setImages([...images, ...e.target.files])}/>

                <button 
                  disabled={loading} 
                  onClick={()=> toast.promise(
                    handleSubmit(), 
                    {
                      loading: 'Publishing post...',
                      success: <p>Post published!</p>,
                      error: <p>Could not publish post</p>,
                    }
                  )} 
                  className='text-xs font-semibold bg-gradient-to-r from-[#FF6A00] to-[#FF8C32] hover:from-[#e55f00] hover:to-[#e57d2a] text-black px-6 py-2.5 rounded-xl transition shadow-lg shadow-[#FF6A00]/20 active:scale-95 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed'
                >
                  Publish Post
                </button>
              </div>
         </div>
      </div>
    </div>
  )
}

export default CreatePost
