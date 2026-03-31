import React, { useState } from "react";
import Markdown from 'react-markdown'

const CreationItem = ({item}) => {

    const [expanded , setExpanded] = useState(false)
    
    return (
        <> 
            {/* 1. The main clickable card (Element 1) */}
            <div 
                onClick={() => setExpanded(!expanded)} 
                className='p-4 max-w-5xl text-sm bg-white border border-gray-200
                rounded-lg cursor-pointer'
            >
                {/* 1a. Prompt and Button Row (Uses flex to align) */}
                <div className='flex justify-between items-start gap-4'>
                    <h2 className='text-base font-medium'>{item.prompt}</h2> 
                    {/* The button is placed here to align right */}
                    <button className='bg-[#EFF6FF] border border-[#BFDFBE] text-[#1E40AF]
                    px-3 py-1 text-xs rounded-full whitespace-nowrap'>{item.type}</button>
                </div>
                
                {/* 1b. Metadata Row (Placed below the prompt) */}
                <p className='text-gray-500 text-xs mt-1'>
                    {item.type} - {new Date(item.created_at).toLocaleDateString()}
                </p>

                {/* 2. Conditional Expanded Content (Element 2 - for viewing the result) */}
                {
                    expanded && (
                        <div className='mt-3 p-4 rounded-lg bg-gray-50 border border-gray-200'>
                            {item.type === 'image' ? (
                                <div>
                                    <img src={item.content} alt="image" className='mt-3
                                    w-full max-w-md'/>
                                </div>
                            ) : (
                                <div className='mt-3 h-full overflow-y-scroll text-sm
                                text-slate-700'>
                                    <div className="reset-tw">
                                        <Markdown>{item.content}</Markdown>
                                    </div>
                                </div>
                            )}
                        </div>
                    )
                }
            </div>
        </>
    )
}

export default CreationItem;