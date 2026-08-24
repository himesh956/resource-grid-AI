export interface QueuedSOS {
  localId: string;
  timestamp: number;
  payload: any;
  retryAttempts: number;
}

const STORAGE_KEY = 'rescuegrid_offline_sos_queue_v1';

export class OfflineQueueManager {
  public static saveToQueue(payload: any): QueuedSOS {
    const queue = this.getQueue();
    const item: QueuedSOS = {
      localId: `OFFLINE-SOS-${Date.now()}`,
      timestamp: Date.now(),
      payload,
      retryAttempts: 0
    };
    queue.push(item);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(queue));
    }
    return item;
  }

  public static getQueue(): QueuedSOS[] {
    if (typeof localStorage === 'undefined') return [];
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  public static async flushQueue(
    submitFn: (payload: any) => Promise<any>
  ): Promise<{ synced: number; failed: number }> {
    const queue = this.getQueue();
    if (queue.length === 0) return { synced: 0, failed: 0 };

    let synced = 0;
    const remaining: QueuedSOS[] = [];

    for (const item of queue) {
      try {
        await submitFn({
          ...item.payload,
          syncedFromOffline: true,
          offlineRecordedAt: new Date(item.timestamp).toISOString()
        });
        synced++;
      } catch (err) {
        item.retryAttempts++;
        remaining.push(item);
      }
    }

    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(remaining));
    }
    return { synced, failed: remaining.length };
  }

  public static clearQueue() {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(STORAGE_KEY);
    }
  }
}
