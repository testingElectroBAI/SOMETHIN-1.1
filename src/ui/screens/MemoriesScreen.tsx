import React, { useMemo } from 'react';
import { Keyboard, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { Screen, EmptyRow } from '../components/Layout';
import { List } from '../components/List';
import { Txt } from '../components/Txt';
import { Icon } from '../components/Icon';
import { Pressy } from '../components/Pressy';
import { appStore } from '../../data/appStore';
import { useStore } from '../../data/createStore';
import { openSheet, setUi, uiStore } from '../../data/uiStore';
import { allTags, filterMemories, memoryMeta } from '../../domain/memories';
import { animateList } from '../animate';
import { RIPPLE, colors, radius, space } from '../theme';

export function MemoriesScreen() {
  const memories = useStore(appStore, (s) => s.memories);
  const query = useStore(uiStore, (s) => s.memoryQuery);
  const tag = useStore(uiStore, (s) => s.memoryTag);

  const tags = useMemo(() => allTags(memories), [memories]);
  const activeTag = tag && tags.includes(tag) ? tag : null; // a deleted tag falls back to ALL
  const visible = useMemo(() => filterMemories(memories, query, activeTag), [memories, query, activeTag]);

  return (
    <Screen
      title="Memories"
      right={<Txt variant="mono" color="secondary">{`${visible.length} ${visible.length === 1 ? 'NOTE' : 'NOTES'}`}</Txt>}
    >
      <View style={{ gap: space.md }}>
        <View style={styles.search}>
          <TextInput
            value={query}
            onChangeText={(q) => setUi({ memoryQuery: q })}
            returnKeyType="search"
            placeholder="Search notes, tags, or snippets..."
            placeholderTextColor={colors.secondary}
            selectionColor={colors.text}
            cursorColor={colors.text}
            accessibilityLabel="Search memories"
            maxFontSizeMultiplier={1.3}
            style={styles.searchInput}
          />
          <Pressy onPress={() => Keyboard.dismiss()} hitSlop={10} accessibilityLabel="Submit search">
            <Icon name="magnify" color={colors.secondary} />
          </Pressy>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.tags}>
          {[null, ...tags].map((t) => {
            const on = t === activeTag;
            return (
              <Pressy
                key={t === null ? '__all' : `tag:${t}`}
                scale={0.96}
                onPress={() => {
                  animateList();
                  setUi({ memoryTag: t });
                }}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                style={[styles.pill, on && styles.pillOn]}
              >
                <Txt variant="mono" color={on ? 'onPrimary' : 'secondary'}>{(t ?? 'all').toUpperCase()}</Txt>
              </Pressy>
            );
          })}
        </ScrollView>
      </View>

      {visible.length === 0 ? (
        <EmptyRow text={memories.length === 0 ? 'NO MEMORIES YET · TAP + TO CAPTURE' : 'NO MATCHES'} />
      ) : (
        <List>
          {visible.map((m) => (
            <Pressable
              key={m.id}
              onPress={() => openSheet({ kind: 'memory', id: m.id })}
              accessibilityLabel={`Edit memory ${m.title}`}
              android_ripple={RIPPLE}
              style={styles.row}
            >
              <View style={styles.rowHead}>
                <Txt variant="title" style={styles.flex}>{m.title}</Txt>
                <Txt variant="mono" color="secondary">{memoryMeta(m)}</Txt>
              </View>
              {m.content ? <Txt variant="bodySm" color="secondary" numberOfLines={2}>{m.content}</Txt> : null}
            </Pressable>
          ))}
        </List>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  search: {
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
  searchInput: { flex: 1, padding: 0, fontFamily: 'InstrumentSans_400Regular', fontSize: 14, lineHeight: 20, color: colors.text },
  tags: { gap: space.sm, paddingBottom: space.xs },
  pill: {
    paddingHorizontal: space.sm,
    paddingVertical: space.xs,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pillOn: { backgroundColor: colors.text, borderColor: colors.text },
  row: { gap: space.xs, paddingVertical: space.md },
  rowHead: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: space.md },
});
