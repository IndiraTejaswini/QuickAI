import { Scissors, Sparkles } from 'lucide-react';
import React, { useState } from 'react';
import axios from 'axios';
import { useAuth } from '@clerk/clerk-react';
import toast from 'react-hot-toast'; // Ensure this is imported for toasts

// Move axios default setup outside the component function (good practice)
axios.defaults.baseURL = import.meta.env.VITE_BASE_URL;

const RemoveObject = () => {
    // Initialize input to null for the file object
    const [input, setInput] = useState(null); 
    const [object, setObject] = useState('');
    const [loading, setLoading] = useState(false);
    const [content, setContent] = useState('');

    const { getToken } = useAuth();

    const onSubmitHandler = async (e) => {
        e.preventDefault();
        
        // Basic frontend validation for file and object name
        if (!input || !object.trim()) {
            toast.error("Please upload an image and specify an object.");
            return;
        }

        // --- Core Logic encapsulated in try/finally ---
        try {
            setLoading(true);

            // 1. Single-word check (improved check against empty spaces)
            // The split() check is generally effective but often results in an array
            // with an empty string if the input is only spaces. 
            if (object.trim().split(/\s+/).length > 1) {
                toast.error('Please enter only one object name.');
                return; // Use return here to stop execution before the API call
            }

            // 2. Get Token and Prepare FormData
            const token = await getToken();
            if (!token) {
                toast.error("Authentication failed. Please log in again.");
                return;
            }
            
            const formData = new FormData();
            formData.append('image', input);
            formData.append('object', object.trim()); // Trim whitespace for the object name

            // 3. API Call
            const { data } = await axios.post(
                '/api/ai/remove-image-object',
                formData, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            // 4. Handle Response
            if (data.success) {
                setContent(data.content);
                toast.success('Object removed successfully!');
            } else {
                // Display error message from the backend
                toast.error(data.message || 'Failed to remove object.');
            }
        } catch (error) {
            console.error("Object removal error:", error);
            // Improved error reporting for API issues
            toast.error(error.response?.data?.message || error.message || 'An unexpected error occurred during object removal.');
        } finally {
            // 5. Guaranteed Cleanup
            setLoading(false); 
        }
    };

    return (
        <div className='h-full overflow-y-scroll p-6 flex items-start flex-wrap gap-4 text-slate-700'>
            {/* Left col */}
            <form onSubmit={onSubmitHandler} className='w-full max-w-lg p-4 bg-white rounded-lg border border-gray-200'>

                <div className='flex items-center gap-3'>
                    <Sparkles className='w-6 text-[#4A7AFF]' />
                    <h1 className='text-xl font-semibold'>Object Removal</h1>
                </div>

                <p className='mt-6 text-sm font-medium'>Upload image</p>

                <input 
                    onChange={(e) => setInput(e.target.files[0])} 
                    type="file" 
                    accept='image/*' 
                    className='w-full p-2 px-3 mt-2 outline-none text-sm rounded-md border border-gray-600' 
                    required 
                />

                <p className='mt-6 text-sm font-medium'>Describe Object name to remove</p>

                <textarea 
                    onChange={(e) => setObject(e.target.value)} 
                    value={object} 
                    rows={4} 
                    className='w-full p-2 px-3 mt-2 outline-none text-sm rounded-md border border-gray-300' 
                    placeholder='e.g., watch or spoon , Only single object name' 
                    required 
                />

                <button 
                    disabled={loading || !input || !object.trim()} // Disabled if loading or missing input
                    className='w-full flex justify-center items-center gap-2 bg-gradient-to-r from-[#417DF6] to-[#8E37EB] text-white px-4 py-2 mt-6 text-sm rounded-lg cursor-pointer'
                >
                    {
                        loading ? <span className='w-4 h-4 my-1 rounded-full border-2 border-t-transparent animate-spin'></span>
                        : <Scissors className='w-5' />
                    }
                    
                    Remove Object
                </button>
            </form>
            
            {/* Right col */}
            <div className='w-full max-w-lg p-4 bg-white rounded-lg flex flex-col border border-gray-200 min-h-96 '>

                <div className='flex items-center gap-3'>
                    <Scissors className='w-5 h-5 text-[#417DF6]' />
                    <h1 className='text-xl font-semibold'>Processed Image</h1>
                </div>
                {
                    !content ? 
                    (
                        <div className='flex-1 flex justify-center items-center'>
                            <div className='text-sm flex flex-col items-center gap-5 text-gray-400'>
                                <Scissors className='w-9 h-9' />
                                <p>Upload an image and click "Remove Object" to get started</p>
                            </div>
                        </div>
                    ) : (
                        <img src={content} alt="Processed Image" className='mt-3 w-full h-full object-contain' />
                    )
                }
            </div>
        </div>
    );
};

export default RemoveObject;