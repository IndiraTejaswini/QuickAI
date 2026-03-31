import React, { useEffect, useState } from 'react'
import { Gem, Sparkles } from 'lucide-react'
// FIX 1: Import toast and useUser
import { Protect, useAuth, useUser } from '@clerk/clerk-react' 
import toast from 'react-hot-toast';
import axios from 'axios'
import CreationItem from '../components/CreationItem'

// Assuming VITE_BASE_URL is defined and available
axios.defaults.baseURL = import.meta.env.VITE_BASE_URL;

const Dashboard = () => {
    // FIX 2: Set loading to true initially
    const [creations, setCreations] = useState([])
    const [loading, setLoading] = useState(true) 
    
    // Get auth and user details
    const { getToken } = useAuth()
    const { user } = useUser()

    const getDashboardData = async () => {
        try {
            // Check for user and token function before proceeding
            if (!getToken) {
                setLoading(false);
                return;
            }
            const token = await getToken();

            const { data } = await axios.get('/api/user/get-user-creations', {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (data.success) {
                setCreations(data.creations);
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            console.error("Dashboard Fetch Error:", error);
            toast.error(error.message);
        } finally {
            // Ensure loading is always stopped
            setLoading(false);
        }
    };

    // FIX 3: Add dependencies (getToken, user) to useEffect
    useEffect(() => {
        if (user && getToken) {
            getDashboardData();
        }
    }, [user, getToken]) 


    return (
        <div className='h-full overflow-y-scroll p-6'>
            <div className='flex justify-start gap-4 flex-wrap'>
                {/* Total Creations Card */}
                <div className='flex justify-between items-center w-72 p-4 px-6 bg-white 
                rounded-xl border border-gray-200'>

                    <div className='text-slate-600'>
                        <p className='text-sm'>Total Creations</p>
                        {/* Use a defensive check if you rely on the length of data from the API */}
                        <h2 className='text-xl font-semibold'>{creations.length}</h2>
                    </div>

                    <div className='w-10 h-10 rounded-lg bg-gradient-to-br from-[#3588F2] 
                    to-[#0BB0D7] text-white flex justify-center items-center'>
                        <Sparkles className='w-5 text-white' />
                    </div>

                </div>


                {/* Active Plan Card */}
                <div className='flex justify-between items-center w-72 p-4 px-6 bg-white 
                rounded-xl border border-gray-200'>

                    <div className='text-slate-600'>
                        <p className='text-sm'>Active Plan</p>
                        <h2 className='text-xl font-semibold'>
                            <Protect plan='premium' fallback="Free">Premium</Protect>
                        </h2>
                    </div>

                    <div className='w-10 h-10 rounded-lg bg-gradient-to-br from-[#FF61C5] 
                    to-[#9E53EE] text-white flex justify-center items-center'>
                        <Gem className='w-5 text-white' />
                    </div>

                </div>

            </div>
            {
                loading ?
                    (
                        // FIX 4: Corrected spinner class to use standard Tailwind values
                        <div className='flex justify-center items-center h-3/4'>
                            <div className='animate-spin rounded-full h-11 w-11 border-4 border-purple-500 border-t-transparent'></div>
                        </div>
                    )
                    :
                    (
                        <div className='space-y-3'>
                            <p className='mt-6 mb-4 font-medium text-lg text-slate-700'>Recent Creations</p>
                            {/* Check if CreationItem is correctly implemented and imported */}
                            {
                                creations.length > 0 ? (
                                    creations.map((item) => <CreationItem key={item.id} item={item} />)
                                ) : (
                                    <p className='text-gray-500'>No creations found.</p>
                                )
                            }
                        </div>
                    )
            }

        </div>
    )
}

export default Dashboard