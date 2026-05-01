import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  StatusBar,
  SafeAreaView,
} from 'react-native';

// ─── Priority Config ─────────────────────────────────────────────────────────
const PRIORITIES = [
  { label: 'Tinggi', value: 'high', color: '#FF4757', bg: '#FF47571A' },
  { label: 'Sedang', value: 'medium', color: '#FFA502', bg: '#FFA5021A' },
  { label: 'Rendah', value: 'low', color: '#2ED573', bg: '#2ED5731A' },
];

const FILTERS = ['Semua', 'Aktif', 'Selesai'];

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [inputText, setInputText] = useState('');
  const [tasks, setTasks] = useState([]);
  const [selectedPriority, setSelectedPriority] = useState('medium');
  const [activeFilter, setActiveFilter] = useState('Semua');
  const [inputError, setInputError] = useState('');

  // ── Derived Data ─────────────────────────────────────────────────────────
  const doneCount = tasks.filter((t) => t.done).length;
  const totalCount = tasks.length;

  const filteredTasks = tasks.filter((t) => {
    if (activeFilter === 'Aktif') return !t.done;
    if (activeFilter === 'Selesai') return t.done;
    return true;
  });

  // ── Handlers ─────────────────────────────────────────────────────────────
  const handleAdd = () => {
    if (inputText.trim() === '') {
      setInputError('Task tidak boleh kosong, bro! 😅');
      return;
    }
    setInputError('');
    const newTask = {
      id: Date.now().toString(),
      text: inputText.trim(),
      done: false,
      priority: selectedPriority,
      createdAt: new Date().toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    setTasks([newTask, ...tasks]);
    setInputText('');
  };

  const handleDelete = (id) => {
    Alert.alert('Hapus Task', 'Yakin mau hapus task ini?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: () => setTasks(tasks.filter((t) => t.id !== id)),
      },
    ]);
  };

  const handleToggleDone = (id) => {
    setTasks(tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const getPriority = (value) => PRIORITIES.find((p) => p.value === value);

  // ── Render Item ───────────────────────────────────────────────────────────
  const renderTask = ({ item }) => {
    const prio = getPriority(item.priority);
    return (
      <View style={[styles.taskCard, { borderLeftColor: prio.color }]}>
        {/* Checkbox */}
        <TouchableOpacity
          style={[styles.checkbox, item.done && { backgroundColor: '#2ED573', borderColor: '#2ED573' }]}
          onPress={() => handleToggleDone(item.id)}
        >
          {item.done && <Text style={styles.checkmark}>✓</Text>}
        </TouchableOpacity>

        {/* Content */}
        <View style={styles.taskContent}>
          <Text style={[styles.taskText, item.done && styles.taskTextDone]}>
            {item.text}
          </Text>
          <View style={styles.taskMeta}>
            <View style={[styles.priorityBadge, { backgroundColor: prio.bg }]}>
              <Text style={[styles.priorityBadgeText, { color: prio.color }]}>
                {prio.label}
              </Text>
            </View>
            <Text style={styles.taskTime}>{item.createdAt}</Text>
          </View>
        </View>

        {/* Delete */}
        <TouchableOpacity
          style={styles.deleteBtn}
          onPress={() => handleDelete(item.id)}
        >
          <Text style={styles.deleteBtnText}>✕</Text>
        </TouchableOpacity>
      </View>
    );
  };

  // ── Empty State ───────────────────────────────────────────────────────────
  const EmptyState = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyEmoji}>📋</Text>
      <Text style={styles.emptyTitle}>Belum ada task</Text>
      <Text style={styles.emptySubtitle}>
        {activeFilter === 'Semua'
          ? 'Tambah task pertama lo sekarang!'
          : `Tidak ada task "${activeFilter}" nih.`}
      </Text>
    </View>
  );

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0D0D1A" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* ── Header ── */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>MyTaskList ✦</Text>
            <Text style={styles.headerSub}>Kelola task lo dengan style</Text>
          </View>
          {/* Counter Badge */}
          {totalCount > 0 && (
            <View style={styles.counterBadge}>
              <Text style={styles.counterText}>
                {doneCount}/{totalCount}
              </Text>
              <Text style={styles.counterLabel}>selesai</Text>
            </View>
          )}
        </View>

        {/* ── Progress Bar ── */}
        {totalCount > 0 && (
          <View style={styles.progressContainer}>
            <View style={styles.progressBg}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${(doneCount / totalCount) * 100}%` },
                ]}
              />
            </View>
            <Text style={styles.progressLabel}>
              {Math.round((doneCount / totalCount) * 100)}% done
            </Text>
          </View>
        )}

        {/* ── Filter Tabs ── */}
        <View style={styles.filterRow}>
          {FILTERS.map((f) => (
            <TouchableOpacity
              key={f}
              style={[styles.filterTab, activeFilter === f && styles.filterTabActive]}
              onPress={() => setActiveFilter(f)}
            >
              <Text
                style={[
                  styles.filterTabText,
                  activeFilter === f && styles.filterTabTextActive,
                ]}
              >
                {f}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── Task List ── */}
        <FlatList
          data={filteredTasks}
          keyExtractor={(item) => item.id}
          renderItem={renderTask}
          ListEmptyComponent={EmptyState}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />

        {/* ── Input Area ── */}
        <View style={styles.inputArea}>
          {/* Priority Selector */}
          <View style={styles.priorityRow}>
            {PRIORITIES.map((p) => (
              <TouchableOpacity
                key={p.value}
                style={[
                  styles.priorityBtn,
                  { borderColor: p.color },
                  selectedPriority === p.value && { backgroundColor: p.color },
                ]}
                onPress={() => setSelectedPriority(p.value)}
              >
                <Text
                  style={[
                    styles.priorityBtnText,
                    { color: selectedPriority === p.value ? '#fff' : p.color },
                  ]}
                >
                  {p.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Error Message */}
          {inputError !== '' && (
            <Text style={styles.errorText}>{inputError}</Text>
          )}

          {/* Text Input + Add Button */}
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              placeholder="Tulis task lo di sini..."
              placeholderTextColor="#555577"
              value={inputText}
              onChangeText={(text) => {
                setInputText(text);
                if (text.trim() !== '') setInputError('');
              }}
              onSubmitEditing={handleAdd}
              returnKeyType="done"
            />
            <TouchableOpacity style={styles.addBtn} onPress={handleAdd}>
              <Text style={styles.addBtnText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0D0D1A',
  },
  flex: {
    flex: 1,
  },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  headerSub: {
    fontSize: 13,
    color: '#6B6B8D',
    marginTop: 2,
  },
  counterBadge: {
    backgroundColor: '#1E1E35',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2A2A45',
  },
  counterText: {
    color: '#7C6FFF',
    fontWeight: '800',
    fontSize: 16,
  },
  counterLabel: {
    color: '#6B6B8D',
    fontSize: 10,
    marginTop: 1,
  },

  // Progress Bar
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 12,
    gap: 10,
  },
  progressBg: {
    flex: 1,
    height: 6,
    backgroundColor: '#1E1E35',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#7C6FFF',
    borderRadius: 3,
  },
  progressLabel: {
    color: '#7C6FFF',
    fontSize: 11,
    fontWeight: '700',
    width: 48,
  },

  // Filter Tabs
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 12,
    gap: 8,
  },
  filterTab: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#1E1E35',
    borderWidth: 1,
    borderColor: '#2A2A45',
  },
  filterTabActive: {
    backgroundColor: '#7C6FFF',
    borderColor: '#7C6FFF',
  },
  filterTabText: {
    color: '#6B6B8D',
    fontSize: 13,
    fontWeight: '600',
  },
  filterTabTextActive: {
    color: '#fff',
  },

  // Task List
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    flexGrow: 1,
  },

  // Task Card
  taskCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A1A2E',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderWidth: 1,
    borderColor: '#2A2A45',
    gap: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#3A3A5C',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmark: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '800',
  },
  taskContent: {
    flex: 1,
  },
  taskText: {
    color: '#E0E0F0',
    fontSize: 15,
    fontWeight: '500',
    marginBottom: 6,
  },
  taskTextDone: {
    textDecorationLine: 'line-through',
    color: '#4A4A6A',
  },
  taskMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  priorityBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  taskTime: {
    color: '#4A4A6A',
    fontSize: 11,
  },
  deleteBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: '#FF47571A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteBtnText: {
    color: '#FF4757',
    fontSize: 13,
    fontWeight: '700',
  },

  // Empty State
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
  },
  emptyEmoji: {
    fontSize: 52,
    marginBottom: 16,
  },
  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 6,
  },
  emptySubtitle: {
    color: '#6B6B8D',
    fontSize: 13,
    textAlign: 'center',
    paddingHorizontal: 40,
  },

  // Input Area
  inputArea: {
    backgroundColor: '#12122A',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
    borderTopWidth: 1,
    borderTopColor: '#1E1E35',
  },
  priorityRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  priorityBtn: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  priorityBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  errorText: {
    color: '#FF4757',
    fontSize: 12,
    marginBottom: 8,
    marginLeft: 4,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 10,
  },
  input: {
    flex: 1,
    backgroundColor: '#1A1A2E',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 13,
    color: '#E0E0F0',
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#2A2A45',
  },
  addBtn: {
    backgroundColor: '#7C6FFF',
    borderRadius: 12,
    width: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtnText: {
    color: '#fff',
    fontSize: 26,
    fontWeight: '300',
    lineHeight: 30,
  },
});