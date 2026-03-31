import { Eraser, Sparkles, Hash } from 'lucide-react';
import React, { useState } from 'react';
import axios from 'axios';
import { useAuth } from '@clerk/clerk-react';
import toast from 'react-hot-toast'; // <--- FIX 1: Import toast

// Assuming VITE_BASE_URL is defined and available in your environment
axios.defaults.baseURL = import.meta.env.VITE_BASE_URL;


const RemoveBackground = () => {
    const [input, setInput] = useState(null); // Initialize with null for file object
    const [loading, setLoading] = useState(false);
    const [content, setContent] = useState('');

    // Authentication hook
    const { getToken } = useAuth();

    const onSubmitHandler = async (e) => {
        e.preventDefault();

        if (!input) {
            toast.error("Please select an image to upload.");
            return;
        }

        setLoading(true);

        try {
            const formData = new FormData();
            // 'image' must match the key expected by your backend's multer middleware
            formData.append('image', input); 

            const token = await getToken();
            if (!token) {
                toast.error("Authentication failed. Please log in again.");
                return;
            }

            const { data } = await axios.post(
                '/api/ai/remove-image-background',
                formData, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (data.success) {
                // data.content should be the URL of the background-removed image
                setContent(data.content);
                toast.success("Background removed successfully!");
            } else {
                toast.error(data.message || "Failed to remove background.");
            }
        } catch (error) {
            console.error("Background removal error:", error);
            // Catch error response from backend (if available) or general error message
            toast.error(error.response?.data?.message || error.message || "An unexpected error occurred.");
        } finally {
            // Guarantee loading is set to false after try/catch block finishes
            setLoading(false);
        }
    };

    return (
        <div className='h-full overflow-y-scroll p-6 flex items-start flex-wrap gap-4 text-slate-700'>
            {/* Left col */}
            <form onSubmit={onSubmitHandler} className='w-full max-w-lg p-4 bg-white rounded-lg border border-gray-200'>

                <div className='flex items-center gap-3'>
                    <Sparkles className='w-6 text-[#8E37EB]' />
                    <h1 className='text-xl font-semibold'>Background Removal</h1>
                </div>

                <p className='mt-6 text-sm font-medium'>Upload image</p>

                <input 
                    onChange={(e) => setInput(e.target.files[0])} 
                    type="file" 
                    accept='image/*' 
                    className='w-full p-2 px-3 mt-2 outline-none text-sm rounded-md border border-gray-600' 
                    required 
                />

                <p className='text-xs text-gray-500 font-light mt-1'>Supports JPG , PNG, and other image formats</p>

                <button disabled={loading} className='w-full flex justify-center items-center gap-2 bg-gradient-to-r from-[#F6AB41] to-[#FF4938] text-white px-4 py-2 mt-6 text-sm rounded-lg cursor-pointer'>
                    {
                        // FIX 2: Corrected the class for the loading spinner
                        loading ? <span className='w-4 h-4 my-1 rounded-full border-2 border-t-transparent animate-spin'></span>
                        : <Eraser className='w-5' />
                    }
                    Remove Background
                </button>
            </form>

            {/* Right col */}
            <div className='w-full max-w-lg p-4 bg-white rounded-lg flex flex-col border border-gray-200 min-h-96 '>

                <div className='flex items-center gap-3'>
                    <Hash className='w-5 h-5 text-[#FF4938]' />
                    <h1 className='text-xl font-semibold'>Processed Image</h1>
                </div>

                {
                    !content ? 
                    (
                        <div className='flex-1 flex justify-center items-center'>
                            <div className='text-sm flex flex-col items-center gap-5 text-gray-400'>
                                <Eraser className='w-9 h-9' />
                                <p>Upload an image and click "Remove Background" to get started</p>
                            </div>
                        </div>
                    ) : (
                        // Added 'object-contain' for better display in the limited space
                        <img src={content} alt="Processed Image" className='mt-3 w-full h-full object-contain'/>
                    )
                }
            </div>
        </div>
    );
};

export default RemoveBackground;