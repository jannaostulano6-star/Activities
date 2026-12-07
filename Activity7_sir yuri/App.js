import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Alert,
  StyleSheet,
} from 'react-native';
import { loadNotes as loadFromStorage, saveNotes as saveToStorage } from './StorageService';
import NoteItem from './NoteItem';
import styles from './styles';

export default function App() {
  const [notes, setNotes] = useState([]);
  const [text, setText] = useState('');
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    loadNotes();
  }, []);

  const loadNotes = async () => {
    try {
      const stored = await loadFromStorage();
      setNotes(stored);
    } catch (e) {
      Alert.alert('Error', 'Failed to load notes.');
    }
  };

  const saveNotes = async (nextNotes) => {
    try {
      await saveToStorage(nextNotes);
    } catch (e) {
      Alert.alert('Error', 'Failed to save notes.');
    }
  };

  const handleAdd = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const next = [
      ...notes,
      { id: Date.now().toString(), text: trimmed, createdAt: new Date().toISOString() },
    ];
    setNotes(next);
    saveNotes(next);
    setText('');
  };

  const handleUpdate = () => {
    const trimmed = text.trim();
    if (!trimmed || !editingId) return;
    const next = notes.map((n) =>
      n.id === editingId ? { ...n, text: trimmed } : n
    );
    setNotes(next);
    saveNotes(next);
    setText('');
    setEditingId(null);
  };

  const handleDelete = (id) => {
    const next = notes.filter((n) => n.id !== id);
    setNotes(next);
    saveNotes(next);
  };

  const startEdit = (note) => {
    setEditingId(note.id);
    setText(note.text);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setText('');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Persistent Notes</Text>
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={text}
          onChangeText={setText}
          placeholder={editingId ? 'Edit note...' : 'New note...'}
        />
        {editingId ? (
          <>
            <TouchableOpacity style={styles.button} onPress={handleUpdate}>
              <Text style={styles.buttonText}>Save</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancelButton} onPress={cancelEdit}>
              <Text style={styles.buttonText}>Cancel</Text>
            </TouchableOpacity>
          </>
        ) : (
          <TouchableOpacity style={styles.button} onPress={handleAdd}>
            <Text style={styles.buttonText}>Add</Text>
          </TouchableOpacity>
        )}
      </View>
      <FlatList
        data={notes}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <NoteItem
            note={item}
            onEdit={() => startEdit(item)}
            onDelete={() => handleDelete(item.id)}
          />
        )}
        ListEmptyComponent={<Text style={styles.empty}>No notes yet.</Text>}
      />
    </View>
  );
}
