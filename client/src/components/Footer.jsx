import React from 'react'
import { assets } from '../assets/assets'

const Footer = () => {
  return (
    <div className='flex items-center justify-between gap-4 py-3 mt-20'>
      
      <p className='flex-1 broder-1 border-gray-400 pl-4 text-sm text-white max-sm:hidden'>Copyright @aryanchauhan.dev | All right reserved.</p>

      <div className='flex gap-2.5 text-white'>
        <img src={assets.facebook_icon} alt="" width={35}/>
        <img src={assets.instagram_icon} alt="" width={35}/>
        <img  src={assets.twitter_icon} alt="" width={35}/>
      </div>
    </div>
  )
}

export default Footer
