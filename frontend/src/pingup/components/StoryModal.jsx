import { useAuth } from '@clerk/clerk-react'
import { ArrowLeft, Sparkle, TextIcon, Upload } from 'lucide-react'
import React, { useState } from 'react'
import toast from 'react-hot-toast'
import api from '../api/axios'

const StoryModal = ({setShowModal, fetchStories}) => {

    const bgColors = ["#121214", "#FF6A00", "#7c3aed", "#1e3a8a", "#065f46", "#831843"]

    const [mode, setMode] = useState("text")
    const [background, setBackground] = useState(bgColors[0])
    const [text, setText] = useState("")
    const [media, setMedia] = useState(null)
    const [previewUrl, setPreviewUrl] = useState(null)

    const {getToken} = useAuth()

    const MAX_VIDEO_DURATION = 60; // seconds
    const MAX_VIDEO_SIZE_MB = 50; // MB

    const handleMediaUpload = (e)=>{
        const file = e.target.files?.[0]
        if(file){
            if(file.type.startsWith("video")){
                if(file.size > MAX_VIDEO_SIZE_MB * 1024 * 1024){
                    toast.error(`Video file size cannot exceed ${MAX_VIDEO_SIZE_MB}MB.`)
                    setMedia(null)
                    setPreviewUrl(null)
                    return;
                }
                const video = document.createElement('video');
                video.preload = 'metadata';
                video.onloadedmetadata = ()=>{
                    window.URL.revokeObjectURL(video.src)
                    if(video.duration > MAX_VIDEO_DURATION){
                        toast.error("Video duration cannot exceed 1 minute.")
                        setMedia(null)
                        setPreviewUrl(null)
                    }else{
                        setMedia(file)
                        setPreviewUrl(URL.createObjectURL(file))
                        setText('')
                        setMode("media")
                    }
                }
                video.src = URL.createObjectURL(file)
            }else if(file.type.startsWith("image")){
                setMedia(file)
                setPreviewUrl(URL.createObjectURL(file))
                setText('')
                setMode("media")
            }
        }
    }

    const handleCreateStory = async () => {
        const media_type = mode === 'media' ? media?.type.startsWith('image') ? 'image' : "video" : "text";

        if(media_type === "text" && !text){
            throw new Error("Please enter some text")
        }

        let formData = new FormData();
        formData.append('content', text);
        formData.append('media_type', media_type);
        formData.append('media', media);
        formData.append('background_color', background);

        const token = await getToken();
        try {
            const { data } = await api.post('/api/story/create', formData, {
                headers: { Authorization: `Bearer ${token}` }
            })

            if (data.success){
                setShowModal(false)
                toast.success("Story created successfully")
                fetchStories()
            }else{
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message)
        }
    }


  return (
    <div className='fixed inset-0 z-110 min-h-screen bg-black/80 backdrop-blur-md text-[#F5F5F5] flex items-center justify-center p-4'>
        <div className='w-full max-w-md bg-[#121214] border border-[#292929] rounded-2xl p-6 shadow-2xl'>
            <div className='text-center mb-5 flex items-center justify-between border-b border-[#292929] pb-4'>
                <button onClick={()=> setShowModal(false)} className='text-[#A3A3A3] hover:text-[#FF6A00] p-1.5 rounded-lg hover:bg-[#18181A] transition cursor-pointer'>
                    <ArrowLeft className='w-5 h-5'/>
                </button>
                <h2 className='text-base font-bold text-[#F5F5F5]'>Create Story</h2>
                <span className="w-8"></span>
            </div>

            <div className='rounded-xl h-80 flex items-center justify-center relative overflow-hidden border border-[#292929] shadow-inner' style={{backgroundColor: background}}>

                {mode === 'text' && (
                    <textarea className='bg-transparent text-white w-full h-full p-6 text-lg font-medium resize-none focus:outline-none placeholder-white/50 text-center flex items-center justify-center' placeholder="What's on your mind?" onChange={(e)=>setText(e.target.value)} value={text}/>
                )}
                {
                    mode === 'media' && previewUrl && (
                        media?.type.startsWith('image') ? (
                            <img src={previewUrl} alt="" className='object-contain max-h-full'/>
                        ) : (
                            <video src={previewUrl} className='object-contain max-h-full'/>
                        )
                    )
                }

            </div>

            <div className='flex items-center justify-center mt-4 gap-3'>
                {bgColors.map((color)=>(
                    <button 
                        key={color} 
                        className={`w-7 h-7 rounded-full cursor-pointer transition-all ${background === color ? 'ring-2 ring-[#FF6A00] scale-110' : 'ring-1 ring-[#292929] hover:scale-105'}`} 
                        style={{backgroundColor: color}} 
                        onClick={()=> setBackground(color)}
                    />
                ))}
            </div>

            <div className='flex gap-2.5 mt-5'>
                <button 
                    onClick={()=> {setMode('text'); setMedia(null); setPreviewUrl(null)}} 
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition ${mode === 'text' ? "bg-[#FF6A00] text-black shadow-md shadow-[#FF6A00]/20" : "bg-[#18181A] border border-[#292929] text-[#A3A3A3] hover:text-[#F5F5F5]"}`}
                >
                    <TextIcon size={16}/> Text
                </button>
                <label className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition ${mode === 'media' ? "bg-[#FF6A00] text-black shadow-md shadow-[#FF6A00]/20" : "bg-[#18181A] border border-[#292929] text-[#A3A3A3] hover:text-[#F5F5F5]"}`}>
                    <input onChange={handleMediaUpload} type="file" accept='image/*, video/*' className='hidden'/>
                    <Upload size={16}/> Photo/Video
                </label>
            </div>
            <button 
                onClick={()=> toast.promise(handleCreateStory(), {
                    loading: 'Publishing story...',
                })} 
                className='flex items-center justify-center gap-2 text-black font-semibold py-3 mt-4 w-full rounded-xl bg-gradient-to-r from-[#FF6A00] to-[#FF8C32] hover:from-[#e55f00] hover:to-[#e57d2a] active:scale-95 transition shadow-lg shadow-[#FF6A00]/20 cursor-pointer text-sm'
            >
                <Sparkle size={16}/> Share to Story
            </button>

        </div>
    </div>
  )
}

export default StoryModal
