interface MockWebSocketState {
  client: {
    connected: boolean;
    subscribe: (...args: unknown[]) => { id: string; unsubscribe: () => void };
    publish: (...args: unknown[]) => void;
  };
  isConnected: boolean;
}

export const useWebSocket = () => {
  const g = globalThis as unknown as {
    mockWebSocketState?: MockWebSocketState;
  };
  return (
    g.mockWebSocketState || {
      client: {
        connected: false,
        subscribe: () => ({ id: '', unsubscribe: () => {} }),
        publish: () => {},
      },
      isConnected: false,
    }
  );
};
