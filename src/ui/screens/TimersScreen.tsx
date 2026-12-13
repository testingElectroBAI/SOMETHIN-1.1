import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { Screen, Section, EmptyRow } from '../components/Layout';
import { List } from '../components/List';
import { Txt } from '../components/Txt';
import { Icon } from '../components/Icon';
import { Pressy } from '../components/Pressy';
import { Button } from '../components/Buttons';
import { Segmented } from '../components/Segmented';
import { TimerText } from '../components/TimerText';
import { appStore } from '../../data/appStore';
import { useStore } from '../../data/createStore';
import { openSheet, setUi, uiStore } from '../../data/uiStore';
import { showToast } from '../../data/toast';
import {
  addTimer, lapStopwatch, pause, removeTimer, reset, resetStopwatch, selectTimer, setDuration, start,
  toggleStopwatch,
} from '../../actions/timers';
import { PRESET_MINUTES, stopwatchElapsed } from '../../domain/timers';
import { CountdownTimer, Stopwatch } from '../../domain/types';
import { fmtStopwatch, pad2 } from '../../domain/time';
import { animateList } from '../animate';
import { useNow } from '../hooks';
import { RIPPLE, colors, radius, space } from '../theme';
import { ms } from '../motion';

export function TimersScreen() {
  const timers = useStore(appStore, (s) => s.timers);
  const selectedId = useStore(appStore, (s) => s.selectedTimerId);
  const stopwatch = useStore(appStore, (s) => s.stopwatch);
  const mode = useStore(uiStore, (s) => s.timerMode);

  const selected = timers.find((t) => t.id === selectedId) ?? timers[0];
  // The panel owns the selected timer while it is still a blank draft; everything else is listed.
  const listed = timers.filter((t) => !(t.id === selected?.id && t.status === 'idle'));
  const active = timers.filter((t) => t.status === 'running').length + (stopwatch.startedAt !== null ? 1 : 0);

  if (!selected) return null;
  return (
    <Screen
      title="Timers"
      gap={space.xl}
      right={<Txt variant="mono" color="secondary">{`${active} ACTIVE`}</Txt>}
    >
      <View style={{ gap: space.lg }}>
        <Segmented
          fill="surface"
          padding={space.sm}
          value={mode}
          onChange={(m) => setUi({ timerMode: m })}
          options={[
            { key: 'countdown', label: 'Countdown' },
            { key: 'stopwatch', label: 'Stopwatch' },
          ]}
        />
        {mode === 'countdown' ? <CountdownPanel timer={selected} /> : <StopwatchPanel stopwatch={stopwatch} />}
      </View>

      <Section label="RUNNING & PAUSED" right={`${listed.length} ${listed.length === 1 ? 'ITEM' : 'ITEMS'}`}>
        {listed.length === 0 ? (
          <EmptyRow text="NO RUNNING TIMERS" />
        ) : (
          <List boxed>
            {listed.map((t) => (
              <TimerRow key={t.id} timer={t} onOpen={() => { setUi({ timerMode: 'countdown' }); selectTimer(t.id); }} />
            ))}
          </List>
        )}
      </Section>
    </Screen>
  );
}

function CountdownPanel({ timer }: { timer: CountdownTimer }) {
  const editable = timer.status === 'idle' || timer.status === 'done';
  const dim = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.timing(dim, { toValue: timer.status === 'paused' ? 0.55 : 1, duration: ms(160), useNativeDriver: true }).start();
  }, [timer.status, dim]);

  const primary = { idle: 'Start', running: 'Pause', paused: 'Resume', done: 'Restart' }[timer.status];

  return (
    <View style={styles.panel}>
      {timer.status !== 'idle' && (
        <Pressy
          onPress={() => {
            animateList();
            addTimer();
          }}
          hitSlop={14}
          accessibilityLabel="New timer"
          style={styles.newBtn}
        >
          <Txt variant="mono" color="secondary">NEW</Txt>
        </Pressy>
      )}
      <Pressable
        onPress={() => openSheet({ kind: 'timer', id: timer.id })}
        hitSlop={8}
        accessibilityLabel={`Edit timer ${timer.name}`}
      >
        <Txt variant="section" color="secondary">{timer.name.toUpperCase()}</Txt>
      </Pressable>
      <Pressable
        disabled={!editable}
        onPress={() => openSheet({ kind: 'timer', id: timer.id })}
        accessibilityLabel="Set custom duration"
      >
        <Animated.View style={{ opacity: dim }}>
          <TimerText timer={timer} variant="monoXl" />
        </Animated.View>
      </Pressable>

      <View style={styles.presets}>
        {PRESET_MINUTES.map((m) => {
          const on = timer.durationMs === m * 60_000;
          return (
            <Pressy
              key={m}
              scale={0.96}
              accessibilityLabel={`${m} minutes`}
              accessibilityState={{ selected: on }}
              onPress={() => (editable ? setDuration(timer.id, m * 60_000) : showToast('RESET TO CHANGE DURATION'))}
              style={[styles.preset, on && styles.presetOn]}
            >
              <Txt variant="mono" color={on ? 'text' : 'secondary'}>{`${m}M`}</Txt>
            </Pressy>
          );
        })}
      </View>

      <View style={styles.controls}>
        <Button
          label={primary}
          style={styles.flex}
          onPress={() => (timer.status === 'running' ? pause(timer.id) : start(timer.id))}
        />
        <Button label="Reset" variant="secondary" style={styles.flex} onPress={() => reset(timer.id)} />
      </View>
    </View>
  );
}

function TimerRow({ timer, onOpen }: { timer: CountdownTimer; onOpen: () => void }) {
  const running = timer.status === 'running';
  const done = timer.status === 'done';
  return (
    <View style={styles.timerRow}>
      <Pressable
        style={styles.timerText}
        onPress={onOpen}
        onLongPress={() => openSheet({ kind: 'timer', id: timer.id })}
        android_ripple={RIPPLE}
        accessibilityLabel={`Show ${timer.name}`}
        accessibilityHint="Long press to edit or delete"
      >
        <Txt numberOfLines={1}>{timer.name}</Txt>
        <TimerText timer={timer} variant="monoMd" withStatus color={running ? 'text' : 'secondary'} />
      </Pressable>
      <View style={styles.rowBtns}>
        {done ? (
          <RowButton
            icon="close"
            label={`Remove ${timer.name}`}
            onPress={() => {
              animateList();
              removeTimer(timer.id);
            }}
          />
        ) : (
          <RowButton
            icon={running ? 'pause' : 'play'}
            on={running}
            label={`${running ? 'Pause' : 'Start'} ${timer.name}`}
            onPress={() => (running ? pause(timer.id) : start(timer.id))}
          />
        )}
        <RowButton icon="refresh" label={`Reset ${timer.name}`} onPress={() => reset(timer.id)} />
      </View>
    </View>
  );
}

function RowButton({ icon, label, onPress, on }: { icon: 'pause' | 'play' | 'refresh' | 'close'; label: string; onPress: () => void; on?: boolean }) {
  return (
    <Pressy onPress={onPress} accessibilityLabel={label} hitSlop={{ top: 8, bottom: 8, left: 2, right: 2 }} style={styles.iconBtn}>
      <Icon name={icon} color={on ? colors.text : colors.secondary} />
    </Pressy>
  );
}

function StopwatchReadout({ stopwatch }: { stopwatch: Stopwatch }) {
  const now = useNow(50, stopwatch.startedAt !== null);
  return <Txt variant="monoXl">{fmtStopwatch(stopwatchElapsed(stopwatch, now))}</Txt>;
}

function StopwatchPanel({ stopwatch }: { stopwatch: Stopwatch }) {
  const running = stopwatch.startedAt !== null;
  const canReset = !running && stopwatch.elapsedMs > 0;
  return (
    <View style={styles.panel}>
      <Txt variant="section" color="secondary">ELAPSED</Txt>
      <StopwatchReadout stopwatch={stopwatch} />
      <View style={styles.controls}>
        <Button label={running ? 'Pause' : 'Start'} style={styles.flex} onPress={toggleStopwatch} />
        <Button
          label={canReset ? 'Reset' : 'Lap'}
          variant="secondary"
          style={styles.flex}
          disabled={!running && !canReset}
          onPress={() => {
            animateList();
            running ? lapStopwatch() : resetStopwatch();
          }}
        />
      </View>
      {stopwatch.laps.length > 0 && (
        <View style={styles.laps}>
          {stopwatch.laps
            .map((total, i) => ({ total, n: i + 1, split: total - (i > 0 ? stopwatch.laps[i - 1] : 0) }))
            .reverse()
            .map(({ total, n, split }, idx) => (
              <View key={n} style={[styles.lap, idx > 0 && styles.lapDivider]}>
                <Txt variant="mono" color="secondary">{`LAP ${pad2(n)}`}</Txt>
                <View style={styles.lapTimes}>
                  <Txt variant="mono">{fmtStopwatch(split)}</Txt>
                  <Txt variant="mono" color="secondary">{fmtStopwatch(total)}</Txt>
                </View>
              </View>
            ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  panel: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.base,
    padding: space.xl,
    alignItems: 'center',
    gap: space.lg,
  },
  newBtn: { position: 'absolute', top: space.md, right: space.md, zIndex: 1 },
  presets: { flexDirection: 'row', gap: space.sm, width: '100%' },
  preset: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: space.xs,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
  },
  presetOn: { borderColor: colors.text, backgroundColor: colors.elevated },
  controls: { flexDirection: 'row', gap: space.sm, width: '100%' },
  timerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.md,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
  },
  timerText: { flex: 1, gap: space.xs },
  rowBtns: { flexDirection: 'row', gap: space.xs },
  iconBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.base,
  },
  laps: { width: '100%', borderTopWidth: 1, borderTopColor: colors.border, paddingTop: space.xs },
  lap: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: space.xs },
  lapTimes: { flexDirection: 'row', gap: space.md },
  lapDivider: { borderTopWidth: 1, borderTopColor: colors.border },
});
