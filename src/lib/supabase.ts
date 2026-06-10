import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta as any).env?.VITE_SUPABASE_URL || '';
const supabaseAnonKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || '';

// Local event listeners for in-memory real-time fallback (crucial for preview instant-action)
type CallbackHook = (payload: any) => void;
interface ListenerConfig {
  channel: string;
  event: string;
  table: string;
  callback: CallbackHook;
}

const localSubscribers = new Set<ListenerConfig>();

class MockChannel {
  private channelName: string;
  constructor(name: string) {
    this.channelName = name;
  }
  
  on(event: string, filter: any, callback: CallbackHook) {
    let finalCallback = callback;
    let finalTable = '*';
    let finalEvent = '*';
    if (typeof filter === 'object') {
      finalTable = filter.table || '*';
      finalEvent = filter.event || '*';
    } else if (typeof filter === 'function') {
      finalCallback = filter;
    }
    
    localSubscribers.add({
      channel: this.channelName,
      event: finalEvent,
      table: finalTable,
      callback: finalCallback
    });
    return this;
  }
  
  send(payload: any) {
    return Promise.resolve('ok');
  }
  
  subscribe(cb?: (status: string) => void) {
    if (cb) {
      setTimeout(() => cb('SUBSCRIBED'), 10);
    }
    return {
      unsubscribe: () => {
        // Cleanup listeners of this channel to prevent memory leaks
        Array.from(localSubscribers).forEach(sub => {
          if (sub.channel === this.channelName) {
            localSubscribers.delete(sub);
          }
        });
      }
    };
  }
}

// Simulated simple client that mirrors supabase API
export const mockSupabase = {
  channel(name: string) {
    return new MockChannel(name);
  },
  from(table: string) {
    return {
      select() {
        return {
          eq() {
            return Promise.resolve({ data: [], error: null });
          },
          then(resolve: any) {
            resolve({ data: [], error: null });
          }
        };
      },
      insert(data: any) {
        // Trigger local subscription event in realtime
        const records = Array.isArray(data) ? data : [data];
        records.forEach(record => {
          setTimeout(() => {
            const payload = {
              eventType: 'INSERT',
              new: record,
              table,
              schema: 'public'
            };
            localSubscribers.forEach(sub => {
              if (sub.table === '*' || sub.table === table) {
                if (sub.event === '*' || sub.event === 'INSERT') {
                  sub.callback(payload);
                }
              }
            });
          }, 30);
        });
        return Promise.resolve({ data, error: null });
      },
      update(data: any) {
        return {
          eq(column: string, value: any) {
            setTimeout(() => {
              const payload = {
                eventType: 'UPDATE',
                new: { ...data, [column]: value },
                table,
                schema: 'public'
              };
              localSubscribers.forEach(sub => {
                if (sub.table === '*' || sub.table === table) {
                  if (sub.event === '*' || sub.event === 'UPDATE') {
                    sub.callback(payload);
                  }
                }
              });
            }, 30);
            return Promise.resolve({ data, error: null });
          }
        };
      }
    };
  }
};

// Valid URL check to prevent initialization crashes with invalid/placeholder credentials
let isSupabaseConfigured = false;
if (supabaseUrl && supabaseAnonKey) {
  try {
    new URL(supabaseUrl);
    isSupabaseConfigured = true;
  } catch (err) {
    console.warn('[Supabase Setup] Soft error: Invalid VITE_SUPABASE_URL provided or placeholder detected. Falling back to Mock service.', err);
    isSupabaseConfigured = false;
  }
}

// Export the supabase client - use real if keys exist and are valid, otherwise fall back gracefully
export const supabase = isSupabaseConfigured 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : mockSupabase;

// Local broadcast helper to synchronize states between Buyer and Chef contexts instantly
export function publishOrderChange(eventType: 'INSERT' | 'UPDATE', orderData: any) {
  console.log(`[Supabase Mock Realtime] Publishing ${eventType} on orders table:`, orderData);
  
  // Also pass to real Supabase channel if configured
  if (isSupabaseConfigured) {
    const channel = (supabase as any).channel('public:orders');
    channel.send({
      type: 'broadcast',
      event: eventType,
      payload: orderData
    });
  }

  // Always invoke local listeners for immediate visual updates
  const payload = {
    eventType,
    schema: 'public',
    table: 'orders',
    new: orderData
  };
  
  localSubscribers.forEach(sub => {
    if (sub.table === '*' || sub.table === 'orders') {
      if (sub.event === '*' || sub.event === eventType) {
        sub.callback(payload);
      }
    }
  });
}
