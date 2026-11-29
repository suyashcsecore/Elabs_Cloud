import React, { useEffect, useState } from 'react'
import { assets, dummyPostsData } from '../assets/assets'
import Loading from '../components/Loading'
import StoriesBar from '../components/StoriesBar'
import PostCard from '../components/PostCard'
import RecentMessages from '../components/RecentMessages'
import { useAuth } from '@clerk/clerk-react'
import api from '../api/axios'
import toast from 'react-hot-toast'

const Feed = () => {

  const [feeds, setFeeds] = useState([])
  const [loading, setLoading] = useState(true)
  const {getToken} = useAuth()


  const fetchFeeds = async () => {
    try {
      setLoading(true)
      const {data} = await api.get('/api/post/feed', {headers: { Authorization: `Bearer ${await getToken()}` }})

      if (data.success){
        setFeeds(data.posts)
      }else{
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
    setLoading(false)
  }

  useEffect(()=>{
    fetchFeeds()
  },[])

  return !loading ? (
    <div className='h-full overflow-y-scroll no-scrollbar py-10 xl:pr-5 flex items-start justify-center xl:gap-8'>
      {/* Stories and post list */}
      <div>
        <StoriesBar />
        <div className='p-4 space-y-6'>
          {feeds.map((post)=>(
            <PostCard key={post._id} post={post}/>
          ))}
        </div>
      </div>

      {/* Right Sidebar */}
      <div className='max-xl:hidden sticky top-0 space-y-4'>
        <div className='max-w-xs bg-[#121214] border border-[#292929] text-xs p-4 rounded-xl flex flex-col gap-2.5 shadow-md'>
          <div className='flex items-center justify-between'>
            <h3 className='text-[#F5F5F5] font-semibold text-xs tracking-wide uppercase'>Sponsored</h3>
            <span className='text-[10px] text-[#A3A3A3] bg-[#18181A] px-2 py-0.5 rounded-full border border-[#292929]'>Ad</span>
          </div>
          <img src={assets.sponsored_img} className='w-full h-40 object-cover rounded-lg border border-[#292929]' alt="" />
          <p className='text-[#FF6A00] font-semibold text-xs mt-1'>Email Marketing Pro</p>
          <p className='text-[#A3A3A3] text-[11px] leading-relaxed'>Supercharge your marketing with a powerful, easy-to-use platform built for results.</p>
        </div>
        <RecentMessages />
      </div>
    </div>
  ) : <Loading />
}

export default Feed
