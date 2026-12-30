import React, { useEffect, useState } from 'react'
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
  const [searched, setSearched] = useState(false)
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
        if (data.success) {
          setUsers(data.users)
          setSearched(true)
        } else {
          toast.error(data.message)
        }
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
        <div className='mb-8 p-2.5 chat-glass'>
          <div className='relative'>
            <Search className='absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A3A3A3] w-4 h-4' />
            <input
              type="text"
              aria-label='Search students by name, roll number, username, bio, or skills'
              placeholder='Search KIIT students'
              className='chat-search pl-10 pr-4'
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
          <div className='chat-glass chat-empty max-w-md mx-auto'>
            <span className='chat-symbol'><Search aria-hidden='true' size={24} /></span>
            <h2>{searched ? 'No matching students' : 'Discover KIIT students'}</h2>
            <p>{searched
              ? 'Try a different name, roll number, or keyword.'
              : 'Search by name, roll number, username, bio, or skills. Press Enter to search.'}</p>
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
