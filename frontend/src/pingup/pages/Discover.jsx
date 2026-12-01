import React, { useEffect, useState } from 'react'
import { dummyConnectionsData } from '../assets/assets'
import { Search } from 'lucide-react'
import UserCard from '../components/UserCard'
import Loading from '../components/Loading'
import api from '../api/axios'
import { useAuth } from '@clerk/clerk-react'
import toast from 'react-hot-toast'
import { useDispatch } from 'react-redux'
import { fetchUser } from '../features/user/userSlice'

const Discover = () => {

  const dispatch = useDispatch()
  const [input, setInput] = useState('')
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(false)
  const { getToken } = useAuth()

  const handleSearch = async (e) => {
    if(e.key === 'Enter'){
      try {
        setUsers([])
        setLoading(true)
        const { data } = await api.post('/api/user/discover', {input}, {
          headers: { Authorization: `Bearer ${await getToken()}` }
        })
        data.success ? setUsers(data.users) : toast.error(data.message)
        setLoading(false)
        setInput('')
      } catch (error) {
        toast.error(error.message)
      }
      setLoading(false)
    }
  }

  useEffect(()=>{
    getToken().then((token)=>{
      dispatch(fetchUser(token))
    })
  },[])

  return (
    <div className='min-h-screen bg-transparent text-[#F5F5F5]'>
      <div className='max-w-6xl mx-auto p-6 md:p-8'>

        {/* Title */}
        <div className='mb-8 pb-4 border-b border-[#292929]'>
          <h1 className='text-3xl font-extrabold text-[#F5F5F5] tracking-tight mb-1'>
            Discover <span className='text-[#FF6A00]'>Peers</span>
          </h1>
          <p className='text-xs text-[#A3A3A3]'>Find KIIT developers, project partners, designers, and hackathon teammates</p>
        </div>

        {/* Search Input Card */}
        <div className='mb-8 p-4 rounded-2xl border border-[#292929] bg-[#121214] shadow-sm'>
          <div className='relative'>
            <Search className='absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A3A3A3] w-4 h-4' />
            <input
              type="text"
              placeholder='Search students by name, roll number username, bio, or skills... (Press Enter)'
              className='pl-10 pr-4 py-2.5 w-full bg-[#18181A] border border-[#292929] focus:border-[#FF6A00] rounded-xl text-xs sm:text-sm text-[#F5F5F5] placeholder:text-[#A3A3A3] outline-none transition-all'
              onChange={(e)=>setInput(e.target.value)}
              value={input}
              onKeyUp={handleSearch}
            />
          </div>
        </div>

        {/* Users Grid */}
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'>
          {users.map((user)=>(
            <UserCard user={user} key={user._id}/>
          ))}
        </div>

        {users.length === 0 && !loading && (
          <div className='p-16 text-center rounded-2xl bg-[#121214] border border-[#292929] max-w-md mx-auto'>
            <p className='text-sm text-[#A3A3A3]'>Search above to discover and connect with verified KIIT students.</p>
          </div>
        )}

        {
          loading && (<Loading height='40vh'/>)
        }

      </div>
    </div>
  )
}

export default Discover
