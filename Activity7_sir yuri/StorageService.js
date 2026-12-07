import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'notes_list';

export const loadNotes = async () => {
  const stored = await AsyncStorage.getItem(STORAGE_KEY);
  return stored ? JSON.parse(stored) : [];
};

export const saveNotes = async (notes) => {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
};

export const clearNotes = async () => {
  await AsyncStorage.removeItem(STORAGE_KEY);
};
