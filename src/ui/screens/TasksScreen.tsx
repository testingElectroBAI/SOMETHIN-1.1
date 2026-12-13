import React, { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Screen, EmptyRow } from '../components/Layout';
import { List } from '../components/List';
import { Txt } from '../components/Txt';
import { Checkbox } from '../components/Checkbox';
import { Segmented } from '../components/Segmented';
import { appStore } from '../../data/appStore';
import { useStore } from '../../data/createStore';
import { openSheet, setUi, uiStore } from '../../data/uiStore';
import { toggleTask } from '../../actions/tasks';
import { filterTasks, openCount, taskMeta } from '../../domain/tasks';
import { dateKey } from '../../domain/time';
import { TaskFilter } from '../../domain/types';
import { animateList } from '../animate';
import { useNow } from '../hooks';
import { RIPPLE, space } from '../theme';

const EMPTY: Record<TaskFilter, string> = {
  all: 'NO TASKS YET · TAP + TO ADD',
  today: 'NOTHING DUE TODAY',
  done: 'NOTHING COMPLETED',
};

export function TasksScreen() {
  const tasks = useStore(appStore, (s) => s.tasks);
  const filter = useStore(uiStore, (s) => s.taskFilter);
  const today = dateKey(useNow(30_000));
  const visible = useMemo(() => filterTasks(tasks, filter, today), [tasks, filter, today]);

  return (
    <Screen title="Tasks" right={<Txt variant="mono" color="secondary">{`${openCount(tasks)} OPEN`}</Txt>}>
      <Segmented
        fill="surface"
        value={filter}
        onChange={(f) => {
          animateList();
          setUi({ taskFilter: f });
        }}
        options={[
          { key: 'all', label: 'All' },
          { key: 'today', label: 'Today' },
          { key: 'done', label: 'Completed' },
        ]}
      />
      {visible.length === 0 ? (
        <EmptyRow text={EMPTY[filter]} />
      ) : (
        <List>
          {visible.map((t) => (
            <View key={t.id} style={styles.row}>
              <View style={styles.check}>
                <Checkbox
                  checked={t.done}
                  label={t.done ? 'Mark task incomplete' : 'Mark task complete'}
                  onToggle={() => {
                    animateList();
                    toggleTask(t.id);
                  }}
                />
              </View>
              <Pressable
                style={styles.body}
                onPress={() => openSheet({ kind: 'task', id: t.id })}
                android_ripple={RIPPLE}
                accessibilityLabel={`Edit task ${t.title}`}
              >
                <Txt color={t.done ? 'secondary' : 'text'} style={t.done && styles.strike}>{t.title}</Txt>
                <Txt variant="mono" color="secondary">{taskMeta(t, today)}</Txt>
              </Pressable>
            </View>
          ))}
        </List>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: space.md, paddingVertical: space.md },
  check: { paddingTop: 2 },
  body: { flex: 1, gap: space.xs },
  strike: { textDecorationLine: 'line-through' },
});
