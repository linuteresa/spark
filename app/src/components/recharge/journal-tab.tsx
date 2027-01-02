import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Modal, Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { RechargeTheme } from '@/constants/palette';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/lib/auth-context';
import { supabase } from '@/lib/supabase';
import { EMOTIONS, type Emotion, type JournalEntry } from '@/lib/types';
  
const PROMPTS: Record<Emotion, string> = {
  anxious: "What's worrying you, and what is within your control?",
  sad: 'What would feel gentle to do for yourself today?',
  frustrated: 'What is frustrating you, and what could help?',
  calm: 'What is helping you feel peaceful today?',
  happy: "What's one thing you want to remember about today?",
};

interface MinimalSpeechRecognitionEvent {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      [index: number]: { transcript: string };
    };
  };
}

interface MinimalSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: MinimalSpeechRecognitionEvent) => void) | null;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((event: { error: string }) => void) | null;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function useWebDictation(onResult: (text: string) => void) {
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<MinimalSpeechRecognition | null>(null);

  const supported =
    Platform.OS === 'web' &&
    typeof window !== 'undefined' &&
    ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window);

  function start() {
    if (!supported || recognitionRef.current) return;

    const browser = window as unknown as {
      webkitSpeechRecognition?: new () => MinimalSpeechRecognition;
      SpeechRecognition?: new () => MinimalSpeechRecognition;
    };

    const Recognition =
      browser.webkitSpeechRecognition ?? browser.SpeechRecognition;

    if (!Recognition) return;

    const recognition = new Recognition();

    recognition.lang = 'en-US';
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          const text = event.results[i][0].transcript.trim();
          if (text) onResult(text);
        }
      }
    };

    recognition.onstart = () => setListening(true);

    recognition.onend = () => {
      recognitionRef.current = null;
      setListening(false);
    };

    recognition.onerror = (event) => setError(event.error);

    recognitionRef.current = recognition;
    setError(null);

    try {
      recognition.start();
    } catch {
      recognitionRef.current = null;
      setError('Unable to start microphone.');
    }
  }

  function stop() {
    recognitionRef.current?.stop();
  }

  function cancel() {
    recognitionRef.current?.abort();
  }

  useEffect(() => {
    return () => recognitionRef.current?.abort();
  }, []);

  return { supported, listening, error, start, stop, cancel };
}

export function JournalTab() {
  const { session } = useAuth();
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [composing, setComposing] = useState(false);
  const [body, setBody] = useState('');
  const [promptUsed, setPromptUsed] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [publishEntry, setPublishEntry] =
  useState<JournalEntry | null>(null);

  const [editingEntry, setEditingEntry] =
  useState<JournalEntry | null>(null);

  const [deleteEntry, setDeleteEntry] =
  useState<JournalEntry | null>(null);

  const dictation = useWebDictation((text) => setBody((prev) => (prev ? `${prev} ${text}` : text)));
  
  const load = useCallback(async () => {
    if (!session) return;

    await supabase
      .from('journal_entry')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        setEntries((data as JournalEntry[]) ?? []);
        setLoading(false);
      });
  }, [session]);

  useEffect(() => {
    load();
  }, [load]);

  function editEntry(entry: JournalEntry) {
  setEditingEntry(entry);
  setBody(entry.body);
  setPromptUsed(entry.prompt_used ?? null);
  setComposing(true);
}
  async function confirmDelete() {
    if (!session || !deleteEntry) return;

    const { error } = await supabase
      .from('journal_entry')
      .delete()
      .eq('id', deleteEntry.id)
      .eq('user_id', session.user.id)
      .select('id')
      .single();

    if (error) {
      console.error(error.message);
      return;
    }

    setDeleteEntry(null);
    await load();
  }

  async function save() {
    if (!session || !body.trim()) return;
    setSaving(true);
    try {
    if (editingEntry) {
      const { error } = await supabase
        .from('journal_entry')
        .update({
          body: body.trim(),
          prompt_used: promptUsed,
        })
        .eq('id', editingEntry.id)
        .eq('user_id', session.user.id);

      if (error) {
        console.error(error.message);
        return;
      }
    } else {
      const { error } = await supabase.from('journal_entry').insert({
        user_id: session.user.id,
        body: body.trim(),
        prompt_used: promptUsed,
      });

      if (error) {
        console.error(error.message);
        return;
      }
    }

    setEditingEntry(null);

      setBody('');
      setPromptUsed(null);
      setComposing(false);
      await load();
    } finally {
      setSaving(false);
    }
  }

  if (composing) {
    return (
      <View style={styles.composer}>
        <ThemedText type="smallBold">Need a prompt?</ThemedText>
        <View style={styles.promptRow}>
          {EMOTIONS.map((e) => (
            <Pressable
              key={e.value}
              onPress={() => setPromptUsed(PROMPTS[e.value])}
              style={[styles.promptChip, { backgroundColor: RechargeTheme.card }]}>
              <ThemedText type="small">{e.label}</ThemedText>
            </Pressable>
          ))}
        </View>
        {promptUsed && (
          <ThemedText type="small" style={{ color: RechargeTheme.textSecondary }}>
            {promptUsed}
          </ThemedText>
        )}

        <TextInput
          value={body}
          onChangeText={setBody}
          placeholder="Give your entry a title if you'd like, or simply start writing…"
          multiline
          style={styles.textArea}
        />

        {dictation.supported && (
          <Button
            label={dictation.listening ? 'Stop Mic' : 'Start Mic'}
            onPress={dictation.listening ? dictation.stop : dictation.start}
            variant="outline"
            color={dictation.listening ? '#D64545' : '#0075FF'}
          />
        )}

        {dictation.error && (
          <ThemedText type="small" style={{ color: '#D64545' }}>
            Microphone error: {dictation.error}
          </ThemedText>
        )}

        <View style={styles.composerActions}>
          <Button
            label="Cancel"
            onPress={() => {
            dictation.cancel();
            setEditingEntry(null);
            setComposing(false);
          }}
            variant="outline"
            color="#B5B5B5"
            style={styles.flexButton}
          />
          <Button
            label="Save entry"
            onPress={save}
            loading={saving}
            disabled={!body.trim() || dictation.listening}
            color="#0075FF"
            style={styles.saveButton}
          />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.list}>
      <Button
        label="+ Add new entry"
        onPress={() => {
          setEditingEntry(null);
          setBody('');
          setPromptUsed(null);
          setComposing(true);
        }}
        color="#0075FF"
      />

      {loading && <ActivityIndicator />}

      {!loading && entries.length === 0 && (
        <ThemedText type="small" style={{ color: RechargeTheme.textSecondary }}>
          No journal entries yet.
        </ThemedText>
      )}

      {entries.map((entry) => (
        <View key={entry.id} style={styles.entryCard}>
          <ThemedText style={styles.entryPreview} numberOfLines={2}>
            {entry.body}
          </ThemedText>

          <View style={styles.entryFooter}>
            <ThemedText style={styles.entryDate}>
              {formatDate(entry.created_at)}
            </ThemedText>

            <View style={styles.entryActions}>
              <Pressable
                style={styles.actionChip}
                onPress={() => setPublishEntry(entry)}>
                <ThemedText style={styles.actionText}>
                  Publish
                </ThemedText>
              </Pressable>

              <Pressable
                style={styles.actionChip}
                onPress={() => editEntry(entry)}>
                <ThemedText style={styles.actionText}>
                  Edit
                </ThemedText>
              </Pressable>

              <Pressable
                style={styles.actionChip}
                onPress={() => setDeleteEntry(entry)}>
                <ThemedText style={[styles.actionText, { color: '#D64545' }]}>
                  Delete
                </ThemedText>
              </Pressable>
            </View>
          </View>
        
        </View>
      ))}

      <Modal
        visible={publishEntry !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setPublishEntry(null)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <ThemedText style={styles.modalTitle}>
              Are you sure?
            </ThemedText>

            <ThemedText style={styles.modalMessage}>
              Are you sure you want to share your entire journal
              entry on the Social Hub Campus Feed?
            </ThemedText>

            <ThemedText style={styles.modalMessage}>
              Your entry will be posted anonymously. Please make
              sure it does not contain any identifying information.
            </ThemedText>

            <View style={styles.composerActions}>
              <Button
                label="Cancel"
                variant="outline"
                color="#B5B5B5"
                onPress={() => setPublishEntry(null)}
                style={styles.flexButton}
              />

              <Button
                label="Publish"
                color="#0075FF"
                onPress={() => {}}
                disabled
                style={styles.saveButton}
              />
            </View>
          </View>
        </View>
      </Modal>
      <Modal
  visible={deleteEntry !== null}
  transparent
  animationType="fade"
  onRequestClose={() => setDeleteEntry(null)}>
  <View style={styles.modalOverlay}>
    <View style={styles.modalCard}>
      <ThemedText style={styles.modalTitle}>
        Are you sure?
      </ThemedText>

      <ThemedText style={styles.modalMessage}>
        Are you sure you want to delete this journal entry?
        This action cannot be undone.
      </ThemedText>

      <View style={styles.composerActions}>
        <Button
          label="Cancel"
          variant="outline"
          color="#B5B5B5"
          onPress={() => setDeleteEntry(null)}
          style={styles.flexButton}
        />

        <Button
          label="Delete"
          color="#D64545"
          onPress={confirmDelete}
          style={styles.saveButton}
        />
      </View>
    </View>
  </View>
</Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: Spacing.three,
  },
  entryCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#B5B5B5',
    borderRadius: 24,
    padding: 16,
    gap: 12,
  },
  entryPreview: {
    fontSize: 16,
    lineHeight: 24,
    color: '#000000',
  },
  entryFooter: {
    gap: 10,
  },
  entryDate: {
    fontSize: 14,
    color: RechargeTheme.textSecondary,
  },
  entryActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 6,
  },
  actionChip: {
    backgroundColor: '#EEEEEE',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  actionText: {
    fontSize: 13,
    color: '#333333',
  },
  composer: {
    gap: Spacing.three,
  },
  promptRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  promptChip: {
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.five,
  },
  textArea: {
    borderRadius: 16,
    padding: 16,
    minHeight: 150,
    textAlignVertical: 'top',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#B5B5B5',
    fontSize: 16,
    lineHeight: 24,
    color: '#000000',
  },
  composerActions: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  flexButton: {
    flex: 1,
  },
  saveButton: {
    flex: 1.2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalCard: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 24,
    gap: 16,
  },
  modalTitle: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '700',
    textAlign: 'center',
    color: '#000000',
  },
modalMessage: {
    fontSize: 15,
    lineHeight: 22,
    color: '#555555',
    textAlign: 'center',
  },
});
