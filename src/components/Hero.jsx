import React from 'react'
import { useNavigate } from 'react-router-dom'
// Import the central assets configuration object
import { assets } from '../assets/assets'; // FIX: Reverting path to '../assets/assets'

const Hero = () => {

    const navigate = useNavigate()
    return (
        // FIX: Using assets.gradientBackground which is pre-resolved in the assets file.
        <div
            className="px-4 sm:px-20 xl:px-32 
             relative flex flex-col w-full 
             justify-center items-center text-center 
             bg-cover bg-no-repeat min-h-screen"
            style={{ backgroundImage: `url(${assets.gradientBackground})` }}
        >


            {/* Content Container */}
            <div className='mb-10 pt-20 pb-10'> {/* Added padding for better spacing */}
                <h1 className='text-3xl sm:text-5xl md:text-6xl 2xl:text-7xl
                font-semibold mx-auto leading-[1.2] text-gray-800'>
                    Create amazing content <br /> with
                    <span className='text-primary'> AI tools</span>
                </h1>
                <p className='mt-4 max-w-xs sm:max-w-lg 2xl:max-w-xl m-auto
                max-sm:text-xs text-gray-700 leading-relaxed'>
                    Transform your content creation with our
                    suite of premium AI tools. Write articles, generate images, and enhance
                    your workflow.
                </p>
            </div>

            {/* Buttons */}
            <div className='flex flex-wrap justify-center gap-4 text-sm max-sm:text-xs'>
                <button onClick={() => navigate('/ai')} className='bg-primary text-white
                px-10 py-3 rounded-lg hover:scale-105 active:scale-95 transition duration-300 shadow-lg shadow-primary/50
                cursor-pointer font-medium'>Start creating now</button>

                <button className='bg-white px-10 py-3 rounded-lg border
                border-gray-300 hover:scale-105 active:scale-95 transition duration-300 shadow-md
                cursor-pointer font-medium text-gray-700'>Watch demo</button>
            </div>
            <div className='flex items-center gap-4 mt-8 mx-auto text-gray-400'>
                <img src={assets.user_group} alt="" className='h-8' />
                Trusted by 10k+ people
            </div>

        </div>
    )
}

export default Hero
