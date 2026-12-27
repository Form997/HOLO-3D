import { events } from "@react-three/fiber";

// Fiber can finish creating its root after React has detached the host during a tab switch.
// Never register pointer listeners on a stale host or its detached canvas.
export const pointerEvents: typeof events = (store) => {
  const manager = events(store);
  const connect = manager.connect;
  manager.connect = (element) => {
    if (element?.isConnected) connect?.(element);
  };
  return manager;
};
