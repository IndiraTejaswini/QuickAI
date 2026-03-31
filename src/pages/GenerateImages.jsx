import { Image } from 'lucide-react'
import React, { useState } from 'react'
import { Sparkles, Hash } from 'lucide-react' // Hash imported but not used in component
import axios from 'axios'
import { useAuth } from '@clerk/clerk-react'
import toast from 'react-hot-toast'

// Assuming VITE_BASE_URL is defined and available in your environment
axios.defaults.baseURL = import.meta.env.VITE_BASE_URL;

const GenerateImages = () => {
    // List of available image styles
    const imageStyle = ['Realistic', 'Ghibli style', 'Anime Style', 'Cartoon Style', 'Fantasy Style', 'Realistic Style', '3D Style', 'Portrait Style']

    // State variables
    const [selectedStyle, setSelectedStyle] = useState('Realistic')
    const [input, setInput] = useState('')
    const [publish, setPublish] = useState(false);
    const [loading, setLoading] = useState(false)
    const [content, setContent] = useState('')

    // Authentication hook
    const { getToken } = useAuth()

    // Event handler for form submission
    const onSubmitHandler = async (e) => {
        // Prevent default form submission behavior
        e.preventDefault();

        // Basic input validation
        if (!input.trim()) {
            toast.error("Please enter a prompt for the image.");
            return;
        }

        try {
            setLoading(true)
            
            // Construct the full prompt for the AI
            const prompt = `Generate an image of ${input} in the style ${selectedStyle}`
            
            // Get the authentication token
            const token = await getToken();
            if (!token) {
                 toast.error("Authentication failed. Please log in again.");
                 setLoading(false);
                 return;
            }

            // API call to generate the image
            const { data } = await axios.post(
                '/api/ai/generate-image', 
                { prompt, publish }, 
                { 
                    headers: { 
                        Authorization: `Bearer ${token}` 
                    } 
                }
            );

            // Handle API response
            if (data.success) {
                // *** FIX IS HERE: Change data.content to data.secure_url ***
                setContent(data.secure_url) 
                toast.success("Image generated successfully!");
            } else {
                // Display error message from the backend (e.g., "Limit reached," or "Not Premium")
                toast.error(data.message || "Failed to generate image.");
            }
        } catch (error) {
            // Handle network errors or other unexpected issues
            console.error("Image generation error:", error);
            // Use a more generic message for the toast if error.message is not user-friendly
            toast.error(error.response?.data?.message || error.message || "An unexpected error occurred during image generation.");
        } finally {
            // Ensure loading is set to false regardless of success or failure
            setLoading(false)
        }
    }

    return (
        <div className='h-full overflow-y-scroll p-6 flex items-start flex-wrap gap-4 text-slate-700'>
            {/* Left col */}
            <form onSubmit={onSubmitHandler} className='w-full max-w-lg p-4 bg-white rounded-lg border border-gray-200'>

                <div className='flex items-center gap-3'>
                    <Sparkles className='w-6 text-[#00AD25]' />
                    <h1 className='text-xl font-semibold'>AI Image Generator</h1>
                </div>

                <p className='mt-6 text-sm font-medium'>Describe Your Image</p>

                <textarea 
                    onChange={(e) => setInput(e.target.value)} 
                    value={input} 
                    rows={4} 
                    className='w-full p-2 px-3 mt-2 outline-none text-sm rounded-md border border-gray-300' 
                    placeholder='Describe what you what to see in the image...' 
                    required 
                />

                <p className='mt-4 text-sm font-medium'>Category</p>

                <div className='mt-3 flex gap-3 flex-wrap sm:max-w-9/11'>
                    {imageStyle.map((item) => (
                        <span 
                            onClick={() => setSelectedStyle(item)} 
                            className={`text-xs px-4 py-1 border rounded-full cursor-pointer ${selectedStyle === item ? 'bg-green-50 text-green-700' : 'text-gray-500 border-gray-300'}`} 
                            key={item}
                        >
                            {item}
                        </span>
                    ))}
                </div>
                
                <div className='my-6 flex items-center gap-2'>
                    <label className='relative cursor-pointer'>
                        <input 
                            type="checkbox" 
                            onChange={(e) => setPublish(e.target.checked)}
                            checked={publish} 
                            className='sr-only peer' 
                        />

                        <div className='w-9 h-5 bg-slate-300 rounded-full peer-checked:bg-green-500 transition'></div>

                        <span className='absolute left-1 top-1 w-3 h-3 bg-white rounded-full transition peer-checked:translate-x-4'></span>
                    </label>
                    <p className='text-sm'>Make this image Public</p>
                </div>

                
                <button 
                    disabled={loading} 
                    className='w-full flex justify-center items-center gap-2 bg-gradient-to-r from-[#00AD25] to-[#04ff50] text-white px-4 py-2 mt-6 text-sm rounded-lg cursor-pointer'
                >
                    {
                        loading ? (
                            <span className='w-4 h-4 my-1 rounded-full border-2 border-t-transparent animate-spin'></span>
                        ) : ( 
                            <Image className='w-5'/>
                        )
                    }
                    Generate Image
                </button>
            </form>
            
            {/* Right col */}
            <div className='w-full max-w-lg p-4 bg-white rounded-lg flex flex-col border border-gray-200 min-h-96 '>

                <div className='flex items-center gap-3'>
                    <Image className='w-5 h-5 text-[#00AD25]' />
                    <h1 className='text-xl font-semibold'>Generated image</h1>
                </div>
                
                {
                    !content ? (
                        <div className='flex-1 flex justify-center items-center'>
                            <div className='text-sm flex flex-col items-center gap-5 text-gray-400'>
                                <Image className='w-9 h-9' />
                                <p>Enter a prompt and click "Generate Image" to get started</p>
                            </div>
                        </div>
                    ) : (
                        <div className='mt-3 h-full'>
                            <img src={content} alt="Generated AI Image" className='w-full h-full object-contain'/>
                        </div>
                    )
                }

            </div>
        </div>
    )
}

export default GenerateImages