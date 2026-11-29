import React, { useState } from 'react'
import { dummyUserData } from '../assets/assets'
import { Pencil } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { updateUser } from '../features/user/userSlice';
import { useAuth } from '@clerk/clerk-react';
import toast from 'react-hot-toast';

const ProfileModal = ({setShowEdit}) => {

    const dispatch = useDispatch();
    const {getToken} = useAuth()

    const user = useSelector((state) => state.user.value)
    const [editForm, setEditForm] = useState({
        username: user.username,
        bio: user.bio,
        location: user.location,
        profile_picture: null,
        cover_photo: null,
        full_name: user.full_name,
    })

    const handleSaveProfile = async (e) => {
        e.preventDefault();
        try {

            const userData = new FormData();
            const {full_name, username, bio, location, profile_picture, cover_photo} = editForm

            userData.append('username', username);
            userData.append('bio', bio);
            userData.append('location', location);
            userData.append('full_name', full_name);
            profile_picture && userData.append('profile', profile_picture)
            cover_photo && userData.append('cover', cover_photo)

            const token = await getToken()
            dispatch(updateUser({userData, token}))

            setShowEdit(false)
        } catch (error) {
            toast.error(error.message)
        }
    }

  return (
    <div className='fixed top-0 bottom-0 left-0 right-0 z-110 h-screen overflow-y-scroll bg-black/70 backdrop-blur-sm flex items-center justify-center p-4'>
      <div className='w-full max-w-2xl py-6 mx-auto'>
        <div className='bg-[#121214] border border-[#292929] rounded-2xl shadow-2xl p-6 md:p-8 text-[#F5F5F5]'>
            <div className='flex items-center justify-between mb-6 border-b border-[#292929] pb-4'>
                <h1 className='text-2xl font-bold text-[#F5F5F5]'>Edit Profile</h1>
                <button onClick={()=> setShowEdit(false)} className='text-[#A3A3A3] hover:text-[#FF6A00] text-xl font-bold px-2 py-1 cursor-pointer'>✕</button>
            </div>

            <form className='space-y-5' onSubmit={e=> toast.promise(
                handleSaveProfile(e), {loading: 'Saving...'}
            )}>
                {/* Profile Picture */}
                <div className='flex flex-col items-start gap-2'>
                    <label htmlFor="profile_picture" className='block text-sm font-semibold text-[#A3A3A3]'>
                        Profile Picture
                        <input hidden type="file" accept="image/*" id="profile_picture" onChange={(e)=>setEditForm({...editForm, profile_picture: e.target.files[0]})}/>
                        <div className='group/profile relative cursor-pointer'>
                            <img src={editForm.profile_picture ? URL.createObjectURL(editForm.profile_picture) : user.profile_picture} alt="" className='w-24 h-24 rounded-full object-cover mt-2 border-2 border-[#292929] group-hover/profile:border-[#FF6A00] transition-colors'/>

                            <div className='absolute hidden group-hover/profile:flex top-2 left-0 right-0 bottom-0 bg-black/50 rounded-full items-center justify-center transition'>
                                <Pencil className="w-5 h-5 text-[#FF6A00]"/>
                            </div>
                        </div>
                    </label>
                </div>

            {/* Cover Photo */}
            <div className='flex flex-col items-start gap-2'>
                <label htmlFor="cover_photo" className="block text-sm font-semibold text-[#A3A3A3]">
                    Cover Photo
                    <input hidden type="file" accept="image/*" id="cover_photo" onChange={(e)=>setEditForm({...editForm, cover_photo: e.target.files[0]})}/>
                    <div className='group/cover relative cursor-pointer'>
                        <img src={editForm.cover_photo ? URL.createObjectURL(editForm.cover_photo) : (user.cover_photo || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80")} alt="" className='w-80 h-36 rounded-xl bg-[#18181A] border border-[#292929] group-hover/cover:border-[#FF6A00] object-cover mt-2 transition-colors'/>

                        <div className='absolute hidden group-hover/cover:flex top-2 left-0 right-0 bottom-0 bg-black/50 rounded-xl items-center justify-center transition'>
                            <Pencil className="w-5 h-5 text-[#FF6A00]"/>
                        </div>
                    </div>
                </label>
            </div>

            <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#A3A3A3] mb-1.5">
                    Full Name
                </label>
                <input 
                    type="text" 
                    className='w-full p-3 bg-[#18181A] border border-[#292929] focus:border-[#FF6A00] text-[#F5F5F5] rounded-xl outline-none transition text-sm' 
                    placeholder='Please enter your full name' 
                    onChange={(e)=>setEditForm({...editForm, full_name: e.target.value})} 
                    value={editForm.full_name}
                />
            </div>

            <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#A3A3A3] mb-1.5">
                    Username
                </label>
                <input 
                    type="text" 
                    className='w-full p-3 bg-[#18181A] border border-[#292929] focus:border-[#FF6A00] text-[#F5F5F5] rounded-xl outline-none transition text-sm' 
                    placeholder='Please enter a username' 
                    onChange={(e)=>setEditForm({...editForm, username: e.target.value})} 
                    value={editForm.username}
                />
            </div>

            <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#A3A3A3] mb-1.5">
                    Bio
                </label>
                <textarea 
                    rows={3} 
                    className='w-full p-3 bg-[#18181A] border border-[#292929] focus:border-[#FF6A00] text-[#F5F5F5] rounded-xl outline-none transition text-sm resize-none' 
                    placeholder='Please enter a short bio' 
                    onChange={(e)=>setEditForm({...editForm, bio: e.target.value})} 
                    value={editForm.bio}
                />
            </div>

            <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#A3A3A3] mb-1.5">
                    Location
                </label>
               <input 
                    type="text" 
                    className='w-full p-3 bg-[#18181A] border border-[#292929] focus:border-[#FF6A00] text-[#F5F5F5] rounded-xl outline-none transition text-sm' 
                    placeholder='Please enter your location' 
                    onChange={(e)=>setEditForm({...editForm, location: e.target.value})} 
                    value={editForm.location}
               />
            </div>

            <div className='flex justify-end space-x-3 pt-6 border-t border-[#292929]'>
                <button 
                    onClick={()=> setShowEdit(false)} 
                    type='button' 
                    className='px-5 py-2.5 bg-[#18181A] border border-[#292929] hover:border-[#FF6A00] rounded-xl text-sm font-semibold text-[#A3A3A3] hover:text-[#F5F5F5] transition-colors cursor-pointer active:scale-95'
                >
                    Cancel
                </button>

                <button 
                    type='submit' 
                    className='px-6 py-2.5 bg-gradient-to-r from-[#FF6A00] to-[#FF8C32] hover:from-[#e55f00] hover:to-[#e57d2a] text-black font-semibold rounded-xl text-sm transition shadow-lg shadow-[#FF6A00]/20 cursor-pointer active:scale-95'
                >
                    Save Changes
                </button>
            </div>

            </form>
        </div>
      </div>
    </div>
  )
}

export default ProfileModal
