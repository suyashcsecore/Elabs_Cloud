import { Calendar, MapPin, PenBox, Verified } from 'lucide-react'
import moment from 'moment'
import React from 'react'

const UserProfileInfo = ({user, posts, profileId, setShowEdit}) => {
  return (
    <div className='relative py-6 px-6 md:px-8 bg-[#121214] text-[#F5F5F5]'>
      <div className='flex flex-col md:flex-row items-start gap-6'>

        <div className='w-32 h-32 border-4 border-[#121214] shadow-2xl absolute -top-16 rounded-full overflow-hidden bg-[#18181A] ring-2 ring-[#FF6A00]/50'>
            <img src={user.profile_picture} alt="" className='w-full h-full object-cover'/>
        </div>

        <div className='w-full pt-16 md:pt-0 md:pl-36'>
            <div className='flex flex-col md:flex-row items-start justify-between'>
                <div>
                    <div className='flex items-center gap-2'>
                        <h1 className='text-2xl font-bold text-[#F5F5F5]'>{user.full_name}</h1>
                        <Verified className='w-5 h-5 text-[#FF6A00]' fill='#FF6A00' color='#121214'/>
                    </div>
                    <p className='text-[#FF6A00] text-sm font-medium mt-0.5'>{user.username ? `@${user.username}` : 'Add a username'}</p>
                </div>
                {/* if user is not on others profile that means he is opening his profile so we will give edit button */}
                {!profileId && 
                    <button onClick={()=> setShowEdit(true)} className='flex items-center gap-2 bg-[#18181A] border border-[#292929] hover:border-[#FF6A00] text-[#F5F5F5] hover:text-[#FF6A00] px-4 py-2 rounded-xl text-sm font-semibold transition-all mt-4 md:mt-0 cursor-pointer active:scale-95 shadow-sm'>
                        <PenBox className='w-4 h-4 text-[#FF6A00]'/>
                        Edit Profile
                    </button>}
            </div>
            <p className='text-[#A3A3A3] text-sm max-w-xl mt-4 leading-relaxed'>{user.bio || 'No bio yet.'}</p>

            <div className='flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#A3A3A3] mt-4'>
                <span className='flex items-center gap-1.5'>
                    <MapPin className='w-4 h-4 text-[#FF6A00]'/>
                    {user.location ? user.location : 'Add location'}
                </span>
                <span className='flex items-center gap-1.5'>
                    <Calendar className='w-4 h-4 text-[#FF6A00]'/>
                    Joined <span className='font-medium text-[#F5F5F5]'>{moment(user.createdAt).fromNow()}</span>
                </span>
            </div>

            <div className='flex items-center gap-8 mt-6 border-t border-[#292929] pt-4'>
                <div>
                    <span className='sm:text-xl font-bold text-[#F5F5F5]'>{posts?.length || 0}</span>
                    <span className='text-xs sm:text-sm text-[#A3A3A3] ml-1.5'>Posts</span>
                </div>
                <div>
                    <span className='sm:text-xl font-bold text-[#F5F5F5]'>
                        {user.followers?.length || 0}</span>
                    <span className='text-xs sm:text-sm text-[#A3A3A3] ml-1.5'>Followers</span>
                </div>
                <div>
                    <span className='sm:text-xl font-bold text-[#F5F5F5]'>
                        {user.following?.length || 0}</span>
                    <span className='text-xs sm:text-sm text-[#A3A3A3] ml-1.5'>Following</span>
                </div>
            </div>
        </div>

      </div>
    </div>
  )
}

export default UserProfileInfo
