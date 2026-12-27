import type { CalendarEvent } from "../model/types";

export interface PositionedEvent {
  event: CalendarEvent;
  top: number;
  height: number;
  leftPercent: number;
  widthPercent: number;
}

export function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return (h || 0) * 60 + (m || 0); //09:00 = 540 = top: 540px
}

export function layoutDayEvents(events: CalendarEvent[]): PositionedEvent[] {
  if (events.length === 0) return [];

  const items = events
    .map((event) => {
      const start = timeToMinutes(event.startTime);
      const end = Math.max(timeToMinutes(event.endTime), start + 24); //24px
      return { event, start, end };
    })
    .sort((a, b) => a.start - b.start || b.end - a.end);

  const clusters: (typeof items)[] = [];
  let currentCluster: typeof items = [];
  let clusterEnd = -1;

  for (const item of items) {
    if (currentCluster.length > 0 && item.start >= clusterEnd) {
      clusters.push(currentCluster);
      currentCluster = [];
      clusterEnd = -1;
    }
    currentCluster.push(item);
    clusterEnd = Math.max(clusterEnd, item.end);
  }

  if (currentCluster.length > 0) {
    clusters.push(currentCluster);
  }

  const result: PositionedEvent[] = [];

  for (const cluster of clusters) {
    const columnEnds: number[] = [];
    const placed: { item: (typeof items)[number]; col: number }[] = [];

    for (const item of cluster) {
      let col = columnEnds.findIndex((end) => end <= item.start);
      if (col === -1) {
        col = columnEnds.length;
        columnEnds.push(item.end);
      } else {
        columnEnds[col] = item.end;
      }
      placed.push({ item, col });
    }

    const totalColumns = columnEnds.length;
    const widthPercent = 100 / totalColumns;

    for (const { item, col } of placed) {
      result.push({
        event: item.event,
        top: item.start,
        height: item.end - item.start,
        leftPercent: col * widthPercent,
        widthPercent,
      });
    }
  }

  return result;
}
