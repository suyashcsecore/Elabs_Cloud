
const Loading = ({ height = '100vh' }) => {
  return (
    <div role="status" aria-label="Loading Chit-Chat" style={{ minHeight: height }} className='w-full bg-transparent p-6 flex flex-col items-center justify-start gap-6'>
      <div className='w-full max-w-3xl space-y-6'>
        {/* Top Stories / Header Skeleton */}
        <div className='flex gap-4 overflow-hidden'>
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className='w-28 h-36 shrink-0 rounded-xl bg-[#121214] border border-[#292929] motion-safe:animate-pulse' />
          ))}
        </div>

        {/* Feed / Content Card Skeletons */}
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className='p-6 rounded-2xl bg-[#121214] border border-[#292929] space-y-4'>
            <div className='flex items-center gap-3'>
              <div className='w-10 h-10 rounded-full bg-[#18181A] motion-safe:animate-pulse' />
              <div className='space-y-2 flex-1'>
                <div className='h-4 w-36 bg-[#18181A] rounded motion-safe:animate-pulse' />
                <div className='h-3 w-24 bg-[#18181A] rounded motion-safe:animate-pulse' />
              </div>
            </div>
            <div className='space-y-2'>
              <div className='h-4 w-full bg-[#18181A] rounded motion-safe:animate-pulse' />
              <div className='h-4 w-4/5 bg-[#18181A] rounded motion-safe:animate-pulse' />
            </div>
            <div className='h-44 w-full bg-[#18181A] rounded-xl motion-safe:animate-pulse' />
          </div>
        ))}
      </div>
    </div>
  )
}

export default Loading
