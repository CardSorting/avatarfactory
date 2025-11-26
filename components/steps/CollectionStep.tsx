import React, { useState } from 'react';
import { Avatar } from '../../types';
import { AvatarCard } from '../AvatarCard';
import { Button } from '../Button';
import { AvatarDetailsModal } from '../AvatarDetailsModal';

interface CollectionStepProps {
  avatars: Avatar[];
  selectedAvatarId: string | null;
  onSelect: (id: string) => void;
  onDeleteAll: () => void;
  onNavigateToEditor: () => void;
  // Add optional prop for backward compatibility if needed, but App.tsx will need update
  onDeleteAvatar?: (id: string) => void; 
}

// NOTE: We need to update the prop passed from App.tsx. 
// However, since App.tsx consumes useAvatarStudio directly, we can just grab the action there.
// But wait, the previous interface didn't have onDeleteAvatar. 
// I will update App.tsx in a moment, but first let's handle the props here safely.

export const CollectionStep: React.FC<CollectionStepProps & { onDeleteAvatar?: (id: string) => void }> = ({ 
  avatars, 
  selectedAvatarId, 
  onSelect, 
  onDeleteAll,
  onNavigateToEditor,
  onDeleteAvatar
}) => {
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const selectedAvatar = avatars.find(a => a.id === selectedAvatarId);

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString(undefined, {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  if (avatars.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-32 animate-fade-in text-center border-2 border-dashed border-slate-800 rounded-3xl bg-slate-900/50">
        <div className="w-20 h-20 bg-slate-800 rounded-2xl flex items-center justify-center mb-6 shadow-xl">
            <span className="text-4xl grayscale opacity-40">🖼️</span>
        </div>
        <h3 className="text-xl font-bold text-slate-300 mb-2">Collection Empty</h3>
        <p className="text-slate-500 max-w-xs mx-auto mb-8">Generate your first avatar in the Ideation step to start building your library.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col-reverse lg:flex-row gap-8 items-start animate-fade-in pb-12">
      
      {/* LEFT COLUMN: Library Grid */}
      <div className="flex-1 w-full">
        <div className="flex items-center justify-between mb-6 px-1">
          <div className="flex items-baseline gap-3">
             <h2 className="text-xl font-bold text-white tracking-tight">Library</h2>
             <span className="text-sm font-mono text-slate-500 bg-slate-800 px-2 py-0.5 rounded-md border border-slate-700">{avatars.length} items</span>
          </div>
          <Button 
            variant="ghost" 
            onClick={onDeleteAll}
            className="text-xs text-red-400 hover:text-red-300 hover:bg-red-950/30 px-3 py-1.5"
          >
            Clear All
          </Button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-6">
          {avatars.map((avatar) => (
            <AvatarCard
              key={avatar.id}
              avatar={avatar}
              isSelected={selectedAvatarId === avatar.id}
              onClick={() => onSelect(avatar.id)}
            />
          ))}
        </div>
      </div>

      {/* RIGHT COLUMN: Inspector Panel (Sticky) */}
      <div className="w-full lg:w-[400px] lg:sticky lg:top-8 shrink-0 flex flex-col gap-4 animate-slide-in-right">
        <div className="bg-slate-800/60 backdrop-blur-md border border-slate-700/60 rounded-2xl overflow-hidden shadow-2xl">
          
          {/* Inspector Header */}
          <div className="p-4 border-b border-slate-700/50 bg-slate-900/50 flex items-center justify-between">
             <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Inspector</span>
             {selectedAvatar && (
                <span className="text-[10px] font-mono text-slate-500 truncate max-w-[150px]">ID: {selectedAvatar.id}</span>
             )}
          </div>

          {selectedAvatar ? (
            <div>
                {/* Large Preview */}
                <div className="p-6 bg-slate-900/30 flex justify-center border-b border-slate-700/50">
                    <div 
                        className="relative rounded-lg overflow-hidden shadow-lg cursor-zoom-in ring-1 ring-white/10 group"
                        onClick={() => setIsDetailsOpen(true)}
                    >
                        <img 
                            src={selectedAvatar.imageData} 
                            alt="Preview" 
                            className="max-h-[300px] object-contain"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <span className="text-white text-sm font-medium flex items-center gap-2">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" /></svg>
                                Zoom
                            </span>
                        </div>
                    </div>
                </div>

                {/* Metadata & Actions */}
                <div className="p-5 space-y-6">
                    {/* Prompt */}
                    <div className="space-y-2">
                        <label className="text-xs text-indigo-300 font-semibold uppercase tracking-wider">Prompt DNA</label>
                        <div className="bg-slate-950 p-3 rounded-lg border border-slate-800/80">
                            <p className="text-sm text-slate-300 leading-relaxed max-h-[120px] overflow-y-auto custom-scrollbar italic">
                                "{selectedAvatar.prompt}"
                            </p>
                        </div>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-700/30">
                        <div>
                            <span className="block text-[10px] uppercase text-slate-500 font-bold mb-1">Created</span>
                            <span className="text-xs text-slate-300 font-mono">{formatDate(selectedAvatar.createdAt)}</span>
                        </div>
                        <div>
                            <span className="block text-[10px] uppercase text-slate-500 font-bold mb-1">Type</span>
                            <span className="text-xs text-slate-300 font-mono">
                                {selectedAvatar.parentId ? 'Lineage: Evolved' : 'Lineage: Original'}
                            </span>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col gap-3 pt-4">
                        <Button 
                            onClick={onNavigateToEditor} 
                            variant="primary" 
                            className="w-full justify-center py-3 text-sm shadow-indigo-900/20"
                        >
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                            Edit Avatar
                        </Button>
                        <div className="flex gap-2">
                            <Button 
                                onClick={() => setIsDetailsOpen(true)}
                                variant="secondary"
                                className="flex-1 justify-center text-sm"
                            >
                                Info
                            </Button>
                            {onDeleteAvatar && (
                                <Button 
                                    onClick={() => onDeleteAvatar(selectedAvatar.id)}
                                    variant="danger"
                                    className="flex-1 justify-center text-sm"
                                >
                                    Delete
                                </Button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
          ) : (
            <div className="h-[400px] flex flex-col items-center justify-center p-8 text-center text-slate-500">
                <svg className="w-12 h-12 mb-3 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                </svg>
                <p className="text-sm">Select an avatar from the library to inspect details and perform actions.</p>
            </div>
          )}
        </div>
      </div>

      <AvatarDetailsModal 
        isOpen={isDetailsOpen} 
        onClose={() => setIsDetailsOpen(false)} 
        avatar={selectedAvatar || null} 
      />
    </div>
  );
};