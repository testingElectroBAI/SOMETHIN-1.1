import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, DeleteButton } from '../components/Buttons';
import { PickField, TextField } from '../components/Inputs';
import { Segmented } from '../components/Segmented';
import { appStore } from '../../data/appStore';
import { closeSheet } from '../../data/uiStore';
import { showToast } from '../../data/toast';
import { deleteTask, updateTask } from '../../actions/tasks';
import { deleteMemory, updateMemory } from '../../actions/memories';
import { completeReminder, deleteReminder, updateReminder } from '../../actions/reminders';
import { removeTimer, rename, setDuration } from '../../actions/timers';
import { parseTags } from '../../domain/memories';
import { parseMinutes } from '../../domain/timers';
import { Priority } from '../../domain/types';
import { clock, dateKey, dayMonthYear, keyToNoon } from '../../domain/time';
import { animateList } from '../animate';
import { pickDate, pickTime, withDate, withTime } from '../pickers';
import { space } from '../theme';

/** Closes the sheet and shows a toast; list changes animate. */
function done(message: string) {
  animateList();
  closeSheet();
  showToast(message);
}

export function TaskBody({ id }: { id: string }) {
  const task = appStore.get().tasks.find((t) => t.id === id);
  const [title, setTitle] = useState(task?.title ?? '');
  const [priority, setPriority] = useState<Priority>(task?.priority ?? 2);
  const [due, setDue] = useState<string | null>(task?.dueDate ?? null);
  if (!task) return null;

  return (
    <>
      <TextField value={title} onChangeText={setTitle} placeholder="Task" accessibilityLabel="Task title" maxLength={200} />
      <Segmented
        value={String(priority) as '1' | '2' | '3'}
        onChange={(k) => setPriority(Number(k) as Priority)}
        options={[
          { key: '1', label: 'P1' },
          { key: '2', label: 'P2' },
          { key: '3', label: 'P3' },
        ]}
      />
      <View style={styles.row}>
        <PickField
          icon="calendar-blank-outline"
          label="Due date"
          value={due ? dayMonthYear(keyToNoon(due)) : 'NO DUE DATE'}
          onPress={() => pickDate(due ? keyToNoon(due) : Date.now(), (d) => setDue(dateKey(d.getTime())))}
          onClear={due ? () => setDue(null) : undefined}
        />
      </View>
      <View style={styles.row}>
        <Button
          label="Save task"
          style={styles.flex}
          onPress={() => (updateTask(id, { title, priority, dueDate: due }) ? done('TASK UPDATED') : showToast('TITLE REQUIRED'))}
        />
        <DeleteButton
          style={styles.flex}
          onConfirm={() => {
            deleteTask(id);
            done('TASK DELETED');
          }}
        />
      </View>
    </>
  );
}

export function MemoryBody({ id }: { id: string }) {
  const memory = appStore.get().memories.find((m) => m.id === id);
  const [title, setTitle] = useState(memory?.title ?? '');
  const [content, setContent] = useState(memory?.content ?? '');
  const [tags, setTags] = useState(memory?.tags.join(', ') ?? '');
  if (!memory) return null;

  return (
    <>
      <TextField value={title} onChangeText={setTitle} placeholder="Title" accessibilityLabel="Memory title" maxLength={200} />
      <TextField
        value={content}
        onChangeText={setContent}
        placeholder="Write memory..."
        accessibilityLabel="Memory content"
        multiline
        textAlignVertical="top"
        style={styles.multiline}
      />
      <TextField
        value={tags}
        onChangeText={setTags}
        placeholder="Tags, comma separated"
        accessibilityLabel="Memory tags"
        autoCapitalize="none"
        autoCorrect={false}
      />
      <View style={styles.row}>
        <Button
          label="Save memory"
          style={styles.flex}
          onPress={() =>
            updateMemory(id, { title, content, tags: parseTags(tags) }) ? done('MEMORY UPDATED') : showToast('TITLE REQUIRED')
          }
        />
        <DeleteButton
          style={styles.flex}
          onConfirm={() => {
            deleteMemory(id);
            done('MEMORY DELETED');
          }}
        />
      </View>
    </>
  );
}

export function ReminderBody({ id }: { id: string }) {
  const reminder = appStore.get().reminders.find((r) => r.id === id);
  const [title, setTitle] = useState(reminder?.title ?? '');
  const [at, setAt] = useState(reminder?.remindAt ?? Date.now());
  if (!reminder) return null;

  const save = () => {
    if (at !== reminder.remindAt && at <= Date.now()) return showToast('PICK A FUTURE TIME');
    updateReminder(id, { title, remindAt: at }) ? done('REMINDER UPDATED') : showToast('TITLE REQUIRED');
  };

  return (
    <>
      <TextField value={title} onChangeText={setTitle} placeholder="Reminder" accessibilityLabel="Reminder title" maxLength={200} />
      <View style={styles.row}>
        <PickField
          icon="calendar-blank-outline"
          label="Reminder date"
          value={dayMonthYear(at)}
          onPress={() => pickDate(at, (d) => setAt(withDate(at, d)))}
        />
        <PickField
          icon="clock-outline"
          label="Reminder time"
          value={clock(at)}
          onPress={() => pickTime(at, (d) => setAt(withTime(at, d)))}
        />
      </View>
      <Button label="Save reminder" onPress={save} />
      <View style={styles.row}>
        <Button
          label="Mark done"
          variant="secondary"
          style={styles.flex}
          onPress={() => {
            completeReminder(id);
            done('REMINDER DONE');
          }}
        />
        <DeleteButton
          style={styles.flex}
          onConfirm={() => {
            deleteReminder(id);
            done('REMINDER DELETED');
          }}
        />
      </View>
    </>
  );
}

export function TimerBody({ id }: { id: string }) {
  const timer = appStore.get().timers.find((t) => t.id === id);
  const editable = timer?.status === 'idle' || timer?.status === 'done';
  const [name, setName] = useState(timer?.name ?? '');
  const [minutes, setMinutes] = useState(timer ? String(Math.round(timer.durationMs / 60_000)) : '25');
  if (!timer) return null;

  const save = () => {
    if (!name.trim()) return showToast('NAME REQUIRED');
    if (editable) {
      const m = parseMinutes(minutes);
      if (m === null) return showToast('ENTER 1–999 MINUTES');
      if (m * 60_000 !== timer.durationMs) setDuration(id, m * 60_000);
    }
    rename(id, name);
    done('TIMER SAVED');
  };

  return (
    <>
      <TextField value={name} onChangeText={setName} placeholder="Timer name" accessibilityLabel="Timer name" maxLength={24} />
      {editable && (
        <TextField
          value={minutes}
          onChangeText={(t) => setMinutes(t.replace(/\D/g, ''))}
          placeholder="Minutes (1–999)"
          accessibilityLabel="Duration in minutes"
          keyboardType="number-pad"
          maxLength={3}
        />
      )}
      <View style={styles.row}>
        <Button label="Save timer" style={styles.flex} onPress={save} />
        <DeleteButton
          style={styles.flex}
          onConfirm={() => {
            removeTimer(id);
            done('TIMER REMOVED');
          }}
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.sm },
  flex: { flex: 1 },
  multiline: { minHeight: 96, maxHeight: 200 },
});
