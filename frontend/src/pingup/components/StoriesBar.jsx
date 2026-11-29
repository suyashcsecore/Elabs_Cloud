import React, { useEffect, useState } from 'react'
import { dummyStoriesData } from '../assets/assets'
import { Plus } from 'lucide-react'
import moment from 'moment'
import StoryModal from './StoryModal'
import StoryViewer from './StoryViewer'
import { useAuth } from '@clerk/clerk-react'
import api from '../api/axios'
import toast from 'react-hot-toast'

const StoriesBar = () => {

    const {getToken} = useAuth()

    const [stories, setStories] = useState([])
    const [showModal, setShowModal] = useState(false)
    const [viewStory, setViewStory] = useState(null)

    const fetchStories = async () => {
        try {
            const token = await getToken()
            const { data } = await api.get('/api/story/get', {
                headers: { Authorization: `Bearer ${token}` }
            })
            if (data.success){
                setStories(data.stories)
            }else{
                toast(data.message)
            }

        } catch (error) {
            toast.error(error.message)
        }
    }

    useEffect(()=>{
        fetchStories()
    },[])

  return (
    <div className='w-screen sm:w-[calc(100vw-240px)] lg:max-w-2xl no-scrollbar overflow-x-auto px-4'>

        <div className='flex gap-4 pb-5'>
            {/* Add Story Card */}
            <div onClick={()=>setShowModal(true)} className='rounded-xl shadow-sm min-w-30 max-w-30 max-h-40 aspect-[3/4] cursor-pointer hover:shadow-lg hover:border-[#FF6A00] transition-all duration-200 border-2 border-dashed border-[#292929] bg-[#121214] hover:bg-[#18181A] group'>
                <div className='h-full flex flex-col items-center justify-center p-4'>
                    <div className='size-10 bg-[#18181A] border border-[#292929] group-hover:border-[#FF6A00] group-hover:bg-[#FF6A00]/10 rounded-full flex items-center justify-center mb-3 transition-colors'>
                        <Plus className='w-5 h-5 text-[#FF6A00]'/>
                    </div>
                    <p className='text-xs font-semibold text-[#F5F5F5] group-hover:text-[#FF6A00] text-center transition-colors'>Create Story</p>
                </div>
            </div>
            {/* Story Cards */}
            {
                stories.map((story, index)=> (
                    <div onClick={()=> setViewStory(story)} key={index} className='relative rounded-xl shadow min-w-30 max-w-30 max-h-40 cursor-pointer hover:shadow-lg hover:border-[#FF6A00] transition-all duration-200 bg-gradient-to-b from-[#18181A] to-[#121214] border border-[#292929] active:scale-95 overflow-hidden'>
                        <img src={story.user.profile_picture} alt="" className='absolute size-8 top-3 left-3 z-10 rounded-full ring-2 ring-[#FF6A00] shadow object-cover'/>
                        <p className='absolute top-18 left-3 text-[#F5F5F5]/80 text-xs font-medium truncate max-w-24 drop-shadow'>{story.content}</p>
                        <p className='text-[#A3A3A3] absolute bottom-1 right-2 z-10 text-[10px] drop-shadow'>{moment(story.createdAt).fromNow()}</p>
                        {
                            story.media_type !== 'text' && (
                                <div className='absolute inset-0 z-1 rounded-xl bg-black overflow-hidden'>
                                    {
                                        story.media_type === "image" ? 
                                        <img src={story.media_url} alt="" className='h-full w-full object-cover hover:scale-110 transition duration-500 opacity-60 hover:opacity-80'/>
                                        : 
                                        <video src={story.media_url} className='h-full w-full object-cover hover:scale-110 transition duration-500 opacity-60 hover:opacity-80'/>
                                    }
                                </div>
                            )
                        }
                        
                    </div>
                ))
            }
        </div>

        {/* Add Story Modal */}
        {showModal && <StoryModal setShowModal={setShowModal} fetchStories={fetchStories}/>}
        {/* View Story Modal */}
        {viewStory && <StoryViewer viewStory={viewStory} setViewStory={setViewStory}/>}
      
    </div>
  )
}

export default StoriesBar
