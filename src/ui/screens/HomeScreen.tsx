import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Screen, Section, EmptyRow } from '../components/Layout';
import { List } from '../components/List';
import { Txt } from '../components/Txt';
import { Icon } from '../components/Icon';
import { Pressy } from '../components/Pressy';
import { Checkbox } from '../components/Checkbox';
import { TimerText } from '../components/TimerText';
import { appStore } from '../../data/appStore';
import { useStore } from '../../data/createStore';
import { go, openSheet } from '../../data/uiStore';
import { showToast } from '../../data/toast';
import { capture } from '../../actions/capture';
import { toggleTask } from '../../actions/tasks';
import { pause, start } from '../../actions/timers';
import { dashboardTasks, taskMeta } from '../../domain/tasks';
import { openReminders, todayReminderCount } from '../../domain/reminders';
import { dateKey, headerStamp, reminderLabel } from '../../domain/time';
import { animateList } from '../animate';
import { RIPPLE, colors, radius, space } from '../theme';
import { useNow } from '../hooks';

export function HomeScreen() {
  const timers = useStore(appStore, (s) => s.timers);
  const tasks = useStore(appStore, (s) => s.tasks);
  const reminders = useStore(appStore, (s) => s.reminders);
  const now = useNow(30_000);
  const today = dateKey(now);
  const [text, setText] = useState('');

  const active = useMemo(() => timers.filter((t) => t.status === 'running' || t.status === 'paused'), [timers]);
  const upcoming = useMemo(() => openReminders(reminders), [reminders]);
  const todays = useMemo(() => dashboardTasks(tasks, today), [tasks, today]);

  const submit = () => {
    const res = capture('task', text);
    if (!res.ok) return;
    animateList();
    showToast('CAPTURED');
    setText('');
  };

  return (
    <Screen
      title="SOMETHIN"
      gap={space.xl}
      right={<Txt variant="mono" color="secondary">{headerStamp(now)}</Txt>}
    >
      <View style={styles.capture}>
        <TextInput
          value={text}
          onChangeText={setText}
          onSubmitEditing={submit}
          returnKeyType="done"
          placeholder="Capture a task..."
          placeholderTextColor={colors.secondary}
          selectionColor={colors.text}
          cursorColor={colors.text}
          accessibilityLabel="Quick capture"
          maxLength={200}
          maxFontSizeMultiplier={1.3}
          style={styles.captureInput}
        />
        <Pressy onPress={submit} hitSlop={10} accessibilityLabel="Save quick capture">
          <Icon name="keyboard-return" color={colors.secondary} />
        </Pressy>
      </View>

      <Section label="ACTIVE TIMERS" right={`ALL (${active.length})`} onRightPress={() => go('timers')}>
        {active.length === 0 ? (
          <EmptyRow text="NO ACTIVE TIMERS" />
        ) : (
          <List boxed>
            {active.map((t) => {
              const running = t.status === 'running';
              return (
                <View key={t.id} style={styles.timerRow}>
                  <View style={styles.timerText}>
                    <Txt numberOfLines={1}>{t.name}</Txt>
                    <TimerText timer={t} variant="monoMd" color={running ? 'text' : 'secondary'} />
                  </View>
                  <Pressy
                    onPress={() => (running ? pause(t.id) : start(t.id))}
                    accessibilityLabel={`${running ? 'Pause' : 'Resume'} ${t.name}`}
                    hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
                    style={styles.iconBtn}
                  >
                    <Icon name={running ? 'pause' : 'play'} color={running ? colors.text : colors.secondary} />
                  </Pressy>
                </View>
              );
            })}
          </List>
        )}
      </Section>

      <Section label="REMINDERS" right={`${todayReminderCount(reminders, now)} TODAY`}>
        {upcoming.length === 0 ? (
          <EmptyRow text="NO REMINDERS" />
        ) : (
          <List>
            {upcoming.map((r) => (
              <Pressable
                key={r.id}
                onPress={() => openSheet({ kind: 'reminder', id: r.id })}
                accessibilityLabel={`Edit reminder ${r.title}`}
                android_ripple={RIPPLE}
                style={styles.row}
              >
                <Txt style={styles.flex}>{r.title}</Txt>
                <Txt variant="mono" color={r.remindAt < now ? 'text' : 'secondary'}>
                  {(r.remindAt < now ? 'LATE · ' : '') + reminderLabel(r.remindAt, now)}
                </Txt>
              </Pressable>
            ))}
          </List>
        )}
      </Section>

      <Section label="TODAY'S TASKS" right="VIEW ALL" onRightPress={() => go('tasks')}>
        {todays.length === 0 ? (
          <EmptyRow text="NOTHING DUE TODAY" />
        ) : (
          <List>
            {todays.map((t) => (
              <View key={t.id} style={[styles.row, { gap: space.md }]}>
                <Checkbox
                  checked={t.done}
                  label={t.done ? 'Mark task incomplete' : 'Mark task complete'}
                  onToggle={() => {
                    animateList();
                    toggleTask(t.id);
                  }}
                />
                <Pressable style={styles.flex} android_ripple={RIPPLE} onPress={() => openSheet({ kind: 'task', id: t.id })} accessibilityLabel={`Edit task ${t.title}`}>
                  <Txt color={t.done ? 'secondary' : 'text'} style={t.done && styles.strike}>{t.title}</Txt>
                </Pressable>
                <Txt variant="mono" color={t.priority === 1 && !t.done ? 'text' : 'secondary'}>
                  {taskMeta(t, today).split(' · ')[1]}
                </Txt>
              </View>
            ))}
          </List>
        )}
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  capture: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.base,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
  },
  captureInput: { flex: 1, padding: 0, fontFamily: 'InstrumentSans_400Regular', fontSize: 14, lineHeight: 20, color: colors.text },
  timerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.md,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
  },
  timerText: { flex: 1, gap: space.xs },
  iconBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.base,
  },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md, paddingVertical: space.md },
  strike: { textDecorationLine: 'line-through' },
});
