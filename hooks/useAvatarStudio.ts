import { useReducer, useCallback, useEffect } from 'react';
import { avatarReducer, initialState } from '../store/avatarReducer';
import { generateAvatarImage, editAvatarImage } from '../services/geminiService';
import { avatarStorage } from '../services/storageService';
import { Avatar } from '../types';

export const useAvatarStudio = () => {
  const [state, dispatch] = useReducer(avatarReducer, initialState);

  // Initial Load from IndexedDB
  useEffect(() => {
    const hydrateState = async () => {
      const savedAvatars = await avatarStorage.getAllAvatars();
      if (savedAvatars && savedAvatars.length > 0) {
        dispatch({ type: 'LOAD_SUCCESS', payload: savedAvatars });
      }
    };
    hydrateState();
  }, []);

  // Selector for currently active avatar
  const selectedAvatar = state.avatars.find(a => a.id === state.selectedAvatarId);

  // --- Actions ---

  const generate = useCallback(async (prompt: string) => {
    if (!prompt.trim()) return;
    dispatch({ type: 'GENERATE_START' });
    try {
      const imageData = await generateAvatarImage(prompt);
      const newAvatar: Avatar = {
        id: crypto.randomUUID(),
        imageData,
        prompt,
        createdAt: Date.now(),
      };
      
      // 1. Save to Persistent Storage (Async)
      await avatarStorage.saveAvatar(newAvatar);
      
      // 2. Update UI State
      dispatch({ type: 'GENERATE_SUCCESS', payload: newAvatar });
      
    } catch (error: any) {
      console.error("Generation workflow failed:", error);
      dispatch({ type: 'GENERATE_FAILURE', payload: error.message || 'Generation failed' });
    }
  }, []);

  const edit = useCallback(async (instruction: string) => {
    if (!selectedAvatar || !instruction.trim()) return;
    dispatch({ type: 'EDIT_START' });
    try {
      const imageData = await editAvatarImage(selectedAvatar.imageData, instruction);
      const newAvatar: Avatar = {
        id: crypto.randomUUID(),
        imageData,
        prompt: instruction,
        createdAt: Date.now(),
        parentId: selectedAvatar.id
      };
      
      // 1. Save to Persistent Storage
      await avatarStorage.saveAvatar(newAvatar);

      // 2. Update UI State
      dispatch({ type: 'EDIT_SUCCESS', payload: newAvatar });

    } catch (error: any) {
      console.error("Edit workflow failed:", error);
      dispatch({ type: 'EDIT_FAILURE', payload: error.message || 'Edit failed' });
    }
  }, [selectedAvatar]);

  const selectAvatar = useCallback((id: string) => dispatch({ type: 'SELECT_AVATAR', payload: id }), []);

  const deleteAvatar = useCallback(async (id: string) => {
    try {
      // 1. Remove from Storage
      await avatarStorage.deleteAvatar(id);
      
      // 2. Update UI State
      dispatch({ type: 'DELETE_AVATAR', payload: id });
    } catch (error) {
       console.error("Failed to delete avatar:", error);
       // We still try to remove from UI to keep it responsive, or show error
       dispatch({ type: 'DELETE_AVATAR', payload: id });
    }
  }, []);

  const deleteAll = useCallback(async () => {
    try {
      // 1. Clear Persistent Storage
      await avatarStorage.clearStore();
      
      // 2. Clear UI State
      dispatch({ type: 'DELETE_ALL' });
    } catch (error) {
      console.error("Failed to clear library:", error);
      dispatch({ type: 'DELETE_ALL' }); 
    }
  }, []);

  const dismissError = useCallback(() => dispatch({ type: 'DISMISS_ERROR' }), []);

  return {
    state,
    selectedAvatar,
    actions: {
      generate,
      edit,
      selectAvatar,
      deleteAvatar,
      deleteAll,
      dismissError
    }
  };
};