import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button } from '../components/Buttons';
import { PickField, TextField } from '../components/Inputs';
import { Segmented } from '../components/Segmented';
import { capture } from '../../actions/capture';
import { appStore } from '../../data/appStore';
import { closeSheet, uiStore } from '../../data/uiStore';
import { showToast } from '../../data/toast';
import { allTags } from '../../domain/memories';
import { CaptureType, Tab } from '../../domain/types';
import { clock, dayMonthYear, defaultRemindAt } from '../../domain/time';
import { animateList } from '../animate';
import { pickDate, pickTime, withDate, withTime } from '../pickers';
import { space } from '../theme';

// Copy per screen, taken from the supplied designs.
const COPY: Record<Tab, { type: CaptureType; placeholder: string; button: string }> = {
  home: { type: 'task', placeholder: 'Write entry...', button: 'Create entry' },
  memories: { type: 'note', placeholder: 'Write memory...', button: 'Save memory' },
  tasks: { type: 'task', placeholder: 'Write task...', button: 'Create task' },
  timers: { type: 'task', placeholder: 'Write entry...', button: 'Create entry' },
};

export function QuickAddBody() {
  const copy = COPY[uiStore.get().tab];
  const [type, setType] = useState<CaptureType>(copy.type);
  const [text, setText] = useState('');
  const [remindAt, setRemindAt] = useState(() => defaultRemindAt(Date.now()));

  const submit = () => {
    if (!text.trim()) return closeSheet();
    // A note added while a tag filter is active keeps that tag, so it stays visible in the list.
    const ui = uiStore.get();
    const tag = ui.tab === 'memories' && ui.memoryTag && allTags(appStore.get().memories).includes(ui.memoryTag) ? ui.memoryTag : null;
    const res = capture(type, text, { remindAt, tags: tag ? [tag] : [] });
    if (res.ok) {
      animateList();
      closeSheet();
    }
    showToast(res.message); // after closing, so it sits at the bottom; failures show at the top
  };

  return (
    <>
      <Segmented
        value={type}
        onChange={setType}
        options={[
          { key: 'task', label: 'Task' },
          { key: 'note', label: 'Note' },
          { key: 'reminder', label: 'Reminder' },
        ]}
      />
      <TextField
        autoFocus
        value={text}
        onChangeText={setText}
        placeholder={copy.placeholder}
        accessibilityLabel="Entry text"
        returnKeyType="done"
        submitBehavior="blurAndSubmit"
        onSubmitEditing={submit}
        maxLength={200}
      />
      {type === 'reminder' && (
        <View style={styles.row}>
          <PickField
            icon="calendar-blank-outline"
            label="Reminder date"
            value={dayMonthYear(remindAt)}
            onPress={() => pickDate(remindAt, (d) => setRemindAt(withDate(remindAt, d)))}
          />
          <PickField
            icon="clock-outline"
            label="Reminder time"
            value={clock(remindAt)}
            onPress={() => pickTime(remindAt, (d) => setRemindAt(withTime(remindAt, d)))}
          />
        </View>
      )}
      <Button label={copy.button} onPress={submit} />
    </>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', gap: space.sm } });
