import React, { useRef } from 'react';
import { Sheet } from '../components/Sheet';
import { QuickAddBody } from './QuickAddSheet';
import { MemoryBody, ReminderBody, TaskBody, TimerBody } from './EditSheets';
import { closeSheet, Sheet as SheetState, uiStore } from '../../data/uiStore';
import { useStore } from '../../data/createStore';

const TITLES: Record<SheetState['kind'], string> = {
  quick: 'QUICK ADD',
  task: 'TASK',
  memory: 'MEMORY',
  reminder: 'REMINDER',
  timer: 'TIMER',
};

function Body({ sheet }: { sheet: SheetState }) {
  switch (sheet.kind) {
    case 'quick':
      return <QuickAddBody />;
    case 'task':
      return <TaskBody id={sheet.id} />;
    case 'memory':
      return <MemoryBody id={sheet.id} />;
    case 'reminder':
      return <ReminderBody id={sheet.id} />;
    case 'timer':
      return <TimerBody id={sheet.id} />;
  }
}

export function SheetHost() {
  const sheet = useStore(uiStore, (s) => s.sheet);
  // Keep the last content mounted while the close animation plays.
  const last = useRef<SheetState | null>(sheet);
  if (sheet) last.current = sheet;
  const cur = last.current;
  return (
    <Sheet visible={!!sheet} title={cur ? TITLES[cur.kind] : ''} onClose={closeSheet}>
      {cur && <Body key={`${cur.kind}:${'id' in cur ? cur.id : ''}`} sheet={cur} />}
    </Sheet>
  );
}
