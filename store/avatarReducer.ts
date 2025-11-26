
import { AvatarState, AvatarAction } from '../types';

export const initialState: AvatarState = {
  avatars: [],
  selectedAvatarId: null,
  loadingState: 'idle',
  error: null,
};

export function avatarReducer(state: AvatarState, action: AvatarAction): AvatarState {
  switch (action.type) {
    case 'GENERATE_START':
      return { ...state, loadingState: 'generating', error: null };
    
    case 'GENERATE_SUCCESS':
      return {
        ...state,
        loadingState: 'idle',
        avatars: [action.payload, ...state.avatars],
        selectedAvatarId: action.payload.id,
      };

    case 'GENERATE_FAILURE':
      return { ...state, loadingState: 'idle', error: action.payload };

    case 'SELECT_AVATAR':
      return { ...state, selectedAvatarId: action.payload };

    case 'EDIT_START':
      return { ...state, loadingState: 'editing', error: null };

    case 'EDIT_SUCCESS':
      return {
        ...state,
        loadingState: 'idle',
        avatars: [action.payload, ...state.avatars],
        selectedAvatarId: action.payload.id,
      };

    case 'EDIT_FAILURE':
      return { ...state, loadingState: 'idle', error: action.payload };

    case 'DELETE_AVATAR':
      const remainingAvatars = state.avatars.filter(a => a.id !== action.payload);
      return {
        ...state,
        avatars: remainingAvatars,
        // If the selected avatar was deleted, deselect it
        selectedAvatarId: state.selectedAvatarId === action.payload ? null : state.selectedAvatarId
      };

    case 'DELETE_ALL':
      return { ...state, avatars: [], selectedAvatarId: null };

    case 'DISMISS_ERROR':
      return { ...state, error: null };

    case 'LOAD_SUCCESS':
      return { ...state, avatars: action.payload };

    default:
      return state;
  }
}