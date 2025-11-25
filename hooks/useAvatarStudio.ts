
import { useReducer, useCallback, useEffect } from 'react';
import { avatarReducer, initialState } from '../store/avatarReducer';
import { generateAvatarImage, editAvatarImage } from '../services/geminiService';
import { Avatar, AvatarState } from '../types';

const STORAGE_KEY = 'nano-banana-avatars-v1';

// Initialize state from local storage if available
const init = (defaultState: AvatarState): AvatarState => {
  try {
    const savedAvatars = localStorage.getItem(STORAGE_KEY);
    if (savedAvatars) {
      return {
        ...defaultState,
        avatars: JSON.parse(savedAvatars),
      };
    }
  } catch (e) {
    console.error('Failed to load avatars from local storage', e);
  }
  return defaultState;
};

export const useAvatarStudio = () => {
  const [state, dispatch] = useReducer(avatarReducer, initialState, init);

  // Persistence Effect
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.avatars));
    } catch (e) {
      console.error('Failed to save avatars to local storage', e);
      // We catch quota errors silently to prevent app crash
    }
  }, [state.avatars]);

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
      dispatch({ type: 'GENERATE_SUCCESS', payload: newAvatar });
    } catch (error: any) {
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
      dispatch({ type: 'EDIT_SUCCESS', payload: newAvatar });
    } catch (error: any) {
      dispatch({ type: 'EDIT_FAILURE', payload: error.message || 'Edit failed' });
    }
  }, [selectedAvatar]);

  const selectAvatar = useCallback((id: string) => dispatch({ type: 'SELECT_AVATAR', payload: id }), []);
  const deleteAll = useCallback(() => dispatch({ type: 'DELETE_ALL' }), []);
  const dismissError = useCallback(() => dispatch({ type: 'DISMISS_ERROR' }), []);

  return {
    state,
    selectedAvatar,
    actions: {
      generate,
      edit,
      selectAvatar,
      deleteAll,
      dismissError
    }
  };
};
