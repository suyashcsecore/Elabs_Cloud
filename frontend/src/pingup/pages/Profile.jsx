import React, { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { dummyPostsData, dummyUserData } from '../assets/assets'
import { useEffect } from 'react'
import Loading from '../components/Loading'
import UserProfileInfo from '../components/UserProfileInfo'
import PostCard from '../components/PostCard'
import moment from 'moment'
import ProfileModal from '../components/ProfileModal'
import { useAuth } from '@clerk/clerk-react'
import api from '../api/axios'
import toast from 'react-hot-toast'
import { useSelector } from 'react-redux'

const Profile = () => {

  const currentUser = useSelector((state) => state.user.value)

  const {getToken} = useAuth()
  const {profileId} = useParams()
  const [user, setUser] = useState(null)
  const [posts, setPosts] = useState([])
  const [activeTab, setActiveTab] = useState('posts')
  const [showEdit, setShowEdit] = useState(false)

  const fetchUser = async (profileId) => {
    const token = await getToken()
    try {
      const { data } = await api.post(`/api/user/profiles`, {profileId}, {
        headers: {Authorization: `Bearer ${token}`}
      })
      if(data.success){
        setUser(data.profile)
        setPosts(data.posts)
      }else{
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
  }

  useEffect(()=>{
    if(profileId){
      fetchUser(profileId)
    }else{
      fetchUser(currentUser._id)
    }
  },[profileId, currentUser])

  return user ? (
    <div className='relative h-full overflow-y-scroll bg-transparent text-[#F5F5F5] p-6'>
      <div className='max-w-3xl mx-auto'>
        {/* Profile Card */}
        <div className='bg-[#121214] border border-[#292929] rounded-2xl shadow-xl overflow-hidden'>
          {/* Cover Photo */}
          <div className='h-40 md:h-56 bg-gradient-to-r from-[#18181A] via-[#292929] to-[#FF6A00]/20 relative overflow-hidden'>
            {user.cover_photo && <img src={user.cover_photo} alt='' className='w-full h-full object-cover'/>}
          </div>
          {/* User Info */}
          <UserProfileInfo user={user} posts={posts} profileId={profileId} setShowEdit={setShowEdit}/>
        </div>

        {/* Tabs */}
        <div className='mt-6'>
          <div className='bg-[#121214] border border-[#292929] rounded-xl p-1.5 flex max-w-md mx-auto'>
            {["posts", "media", "likes"].map((tab)=>(
              <button 
                onClick={()=> setActiveTab(tab)} 
                key={tab} 
                className={`flex-1 px-4 py-2 text-sm font-semibold rounded-lg transition-all cursor-pointer ${
                  activeTab === tab 
                    ? "shiny-button shiny-button--purple shiny-button--selected"
                    : "text-[#A3A3A3] hover:text-[#F5F5F5]"
                }`}
              >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
          {/* Posts */}
          {activeTab === 'posts' && (
            <div className='mt-6 flex flex-col items-center gap-6'>
              {posts.length > 0 ? (
                posts.map((post)=> <PostCard key={post._id} post={post}/>)
              ) : (
                <div className='text-center py-12 text-[#A3A3A3]'>
                  <p>No posts yet</p>
                </div>
              )}
            </div>
          )}

        {/* Media */}
          {activeTab === 'media' && (
            <div className='flex flex-wrap gap-4 mt-6 max-w-6xl justify-center'>
              {
                posts.filter((post)=>post.image_urls && post.image_urls.length > 0).length > 0 ? (
                  posts.filter((post)=>post.image_urls && post.image_urls.length > 0).map((post)=>(
                    <React.Fragment key={post._id}>
                      {post.image_urls.map((image, index)=>(
                        <Link target='_blank' to={image} key={index} className='relative group overflow-hidden rounded-xl border border-[#292929] hover:border-[#FF6A00] transition-colors'>
                          <img src={image} className='w-64 aspect-video object-cover transition duration-300 group-hover:scale-105' alt="" />
                          <p className='absolute bottom-0 right-0 left-0 text-xs p-2 bg-black/70 text-[#F5F5F5] opacity-0 group-hover:opacity-100 transition duration-300'>Posted {moment(post.createdAt).fromNow()}</p>
                        </Link>
                      ))}
                    </React.Fragment>
                  ))
                ) : (
                  <div className='text-center py-12 text-[#A3A3A3]'>
                    <p>No media uploads yet</p>
                  </div>
                )
              }
            </div>
          )}

          {/* Likes */}
          {activeTab === 'likes' && (
            <div className='text-center py-12 text-[#A3A3A3]'>
              <p>Liked posts are private</p>
            </div>
          )}
        
        </div>
      </div>
      {/* Edit Profile Modal */}
      {showEdit && <ProfileModal setShowEdit={setShowEdit}/>}
    </div>
  ) : (<Loading />)
}

export default Profile
