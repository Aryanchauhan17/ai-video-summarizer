import React, { useContext, useState } from 'react'
import { assets } from '../assets/assets'
import { delay, motion, scale } from 'framer-motion'
import { AppContext } from '../context/AppContext'
import { toast } from 'react-toastify'
import axios from 'axios'

const Result = () => {

  const [image, setImage] = useState(assets.sample_img_1)
  const [isImageLoaded, setIsImageLoaded] = useState(false)
  const [loading, setLoading] = useState(false)
  const [summary, setSummary] = useState("")
  const [input, setInput] = useState('')
  const [showSummary, setShowSummary] = useState(false)


  const { backendUrl, token, loadCreditsData, generateVideoSummary } = useContext(AppContext);

  const extractVideoId = (url) => {
    const regex = /(?:v=|youtu\.be\/|\/embed\/)([a-zA-Z0-9_-]{11})/;
    const match = url.match(regex);
    return match ? match[1] : null;

  };

  const onSubmitHandler = async(e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const videoId = extractVideoId(input);

      if(!videoId){
        alert("Please enter a valid YouTube video URL");
        setLoading(false);
        return;
      }

      const thumbnailUrl = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
      setImage(thumbnailUrl)

      const response = await axios.post(
        backendUrl + "/api/video/generate-video-summary",
        { videoUrl: input },
        { headers: { token } }
      );

      console.log("Summary recieved:", response.data.summary);

      const { data } = response;

      if(data.success){
        setSummary(data.summary);
        loadCreditsData();
        setIsImageLoaded(true);
        setShowSummary(false); //reset to see click view button
        toast.success("Summary generated successfully!");
      }else{
        toast.error(data.summary || "Failed to generate summary!");
      }
      
    } catch (error) {
      console.error("Error:", error);
      toast.error(error.response?.data?.message || "Failed to generate summary");
    }finally{
      setLoading(false);
    }
  };
  const handleGenerateAnother = () => {
    setIsImageLoaded(false)
    setLoading(false)
    setImage(assets.sample_img_1)
    setInput('')
    setShowSummary(false)

    setImage('')
      setTimeout(() => {
        setImage(assets.sample_img_1)
      }, 50)
  }

  const handleViewSummary = () => {
    setShowSummary(true)
  }

  return (
    <>
      {showSummary && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className='fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center p-4 z-50'
          onClick={() => setShowSummary(false)}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className='bg-white rounded-lg p-8 max-w-2xl w-full max-h-[80vh] overflow-y-auto'
              onClick={(e)=> e.stopPropagation()}
              >

               <div className='flex justify-between items-center mb-4'>
                <h2 className='text-2xl font-bold text-gray-900'>Video Summary</h2>
                <button
                  onClick={()=> setShowSummary(false)}
                  className='text-gray-500 hover:text-gray-700 text-2xl'
                >
                  ✕
                  </button>  
               </div>

               <div className='mb-4'>
                <img src={image} alt="Video thumbnail" className='w-full rounded mb-4 max-h-64 object-cover' />
               </div>

               <div className='bg-gray-50 p-4 rounded-lg'>
                <p className='text-gray-800 text-base leading-relaxed whitespace-pre-wrap'>
                  {summary}
                </p>
               </div>

               <div className='flex gap-3 mt-6'>
                <button 
                 onClick={()=> setShowSummary(false)}
                 className='flex-1 bg-zinc-900 text-white px-4 py-3 rounded-full hover:bg-zinc-800'
                 >
                  Close
                 </button>
                 <button 
                   onClick={()=> {
                    navigator.clipboard.writeText(summary);
                    toast.success("Summary copied to clipboard");
                   }}
                   className='flex-1 bg-blue-500 text-white px-4 py-3 rounded-full hover:bg-blue-600'
                   >
                    Copy Summary
                   </button>
               </div>
               </motion.div>
               </motion.div>
      )}

      <motion.form
        initial={{opacity:0.2, y:100}}
        transition={{duration: 1}}
        whileInView={{opacity: 1, y:0}}
        viewport={{once: true}}
        onSubmit={onSubmitHandler}
        className='flex flex-col min-h-[90vh] justify-center items-center'
        >
          <div>
            <div className='relative'>
              <img src={image} alt="" className='max-w-sm rounded' />
              <span className={`absolute bottom-0 left-0 h-1 bg-blue-500 ${loading ? 'w-full transition-all duration-[10s]' : 'w-0'}`} />

            </div>
            <p className={!loading ? 'hidden': ''}>Loading.....</p>
          </div>

          {!isImageLoaded && 
            <div className='flex w-full max-w-xl bg-neutral-500 text-white text-sm p-0.5 mt-10 rounded-full'>
              <input 
                onChange={e=> setInput(e.target.value)}
                value={input}
                type='text'
                placeholder='Enter YouTube URL'
                className='flex-1 bg-transparent outline-none ml-8 max-sm:w-20 placeholder-color'
                />
                <button 
                type='submit'
                className='bg-zinc-900 px-10 sm:px-16 py-3 rounded-full hover:bg-zinc-800 '
                >
                  Generate Summary
                </button>
            </div>
          }

          {isImageLoaded && 
            <div className='flex gap-2 flex-wrap justify-center text-white text-sm p-0.5 mt-10 rounded-full'>
              <button
                onClick={handleGenerateAnother}
                type='button'
                className='sm:text-lg text-white bg-black w-auto mt-8 px-12 py-2.5 flex items-center gap-2 rounded-full'
                whileHover={{scale:1.05}}
                whileTap={{scale:0.95}}
                initial={{opacity:0}}
                animate={{opacity:1}}
                transition={{default:{ duration:0.5}, opacity: {delay: 0.8, duration: 1}}}
                >
                  Generate Another
                </button>
                <button
                 onClick={handleViewSummary}
                 type='button'
                 className='sm:text-lg text-white bg-black w-auto mt-8 px-12 py-2.5 flex items-center gap-2 rounded-full'
                 >
                  View Summary
                 </button>
            </div>
          }
        </motion.form>

    </>
  )
}

export default Result