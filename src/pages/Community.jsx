import React, { useEffect, useState } from 'react';
import { Heart } from 'lucide-react'; 
import { useUser, useAuth } from '@clerk/clerk-react'; 
import axios from 'axios';
import toast from 'react-hot-toast';

axios.defaults.baseURL = import.meta.env.VITE_BASE_URL;

const Community = () => {
    const [creations, setCreations] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useUser();
    
    // Call useAuth to get getToken()
    const { getToken } = useAuth(); 
    const userId = user?.id; 

    const fetchCreations = async () => {
        try {
            // Check if getToken is available before calling it
            if (!getToken) {
                setLoading(false);
                return; 
            }
            
            const token = await getToken();
            if (!token) {
                setLoading(false);
                return;
            }

            const { data } = await axios.get('/api/user/get-published-creations', {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (data.success) {
                setCreations(data.creations);
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.message);
        }
        setLoading(false);
    };

    const imageLikeToggle = async (id) => {
        try {
            if (!getToken) return; 
            
            const token = await getToken();
            if (!token) return;

            // This structure is correct for the POST request
            const { data } = await axios.post('/api/user/toggle-like-creation', { id }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (data.success) {
                toast.success(data.message);
                await fetchCreations();
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.message);
        }
    };

    useEffect(() => {
        if (user && getToken) {
            fetchCreations();
        }
    }, [user, getToken]);

    if (loading) {
        return (
            <div className='flex-1 h-full flex items-center justify-center'>
                <span className='w-8 h-8 rounded-full border-4 border-t-transparent animate-spin border-green-500'></span>
            </div>
        );
    }


    return (
        <div className='flex-1 h-full flex flex-col gap-4 p-6'>
            
            <div className='bg-white h-full w-full rounded-xl overflow-y-scroll'>
                {creations.length === 0 ? (
                    <div className='flex items-center justify-center h-full text-gray-500'>
                        <p>No public creations found yet.</p>
                    </div>
                ) : (
                    <div className='flex flex-wrap'>
                        {creations.map((creation, index) => (
                            <div key={index} className='relative group inline-block pl-3 pt-3 w-full sm:max-w-1/2 lg:max-w-1/3'>
                                
                                <img src={creation.content} alt={`Creation by ${creation.user_id}`} className='w-full h-full object-cover rounded-lg'/>
                                
                                <div className='absolute bottom-0 top-0 right-0 left-0 flex gap-2 items-end justify-end group-hover:justify-between p-3 group-hover:bg-gradient-to-b from-transparent to-black/80 text-white rounded-lg'> 

                                    <p className='text-sm hidden group-hover:block'>{creation.prompt}</p>
                                    
                                    <div className='flex gap-1 items-center'>
                                        <p >{creation.likes.length} </p>
                                        
                                        <Heart 
                                            onClick={() => imageLikeToggle(creation.id)}
                                            className={`min-w-5 h-5 hover:scale-110 cursor-pointer 
                                            ${creation.likes.includes(userId) ? 'fill-red-500 text-red-600' : 'text-white'}
                                            `} 
                                        />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Community;