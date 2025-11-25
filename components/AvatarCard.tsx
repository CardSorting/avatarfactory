import React from 'react';
import { Avatar } from '../types';

interface AvatarCardProps {
  avatar: Avatar;
  isSelected?: boolean;
  onClick: () => void;
}

export const AvatarCard: React.FC<AvatarCardProps> = ({ avatar, isSelected, onClick }) => {
  return (
    <div 
      onClick={onClick}
      className={`
        relative aspect-square rounded-xl overflow-hidden cursor-pointer transition-all duration-300 group
        ${isSelected 
          ? 'ring-4 ring-indigo-500 ring-offset-2 ring-offset-slate-900 shadow-2xl shadow-indigo-900/50 z-10 scale-[1.02]' 
          : 'ring-1 ring-slate-700 hover:ring-slate-500 hover:shadow-xl'
        }
      `}
    >
      <img 
        src={avatar.imageData} 
        alt={avatar.prompt} 
        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        loading="lazy"
      />
      
      {/* Gradient Overlay */}
      <div className={`
        absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent transition-opacity duration-300
        ${isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}
      `} />

      {/* Content */}
      <div className={`
        absolute inset-0 p-3 flex flex-col justify-end transition-opacity duration-300
        ${isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}
      `}>
         <div className="flex items-center justify-between">
           <span className="text-[10px] font-mono text-slate-400 bg-black/50 px-1.5 py-0.5 rounded backdrop-blur-sm border border-white/10">
             {new Date(avatar.createdAt).toLocaleDateString()}
           </span>
           {isSelected && (
             <div className="bg-indigo-600 text-white p-1 rounded-full shadow-lg animate-scale-in">
               <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
               </svg>
             </div>
           )}
         </div>
      </div>
    </div>
  );
};