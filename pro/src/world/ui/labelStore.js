const listeners = new Set();

let labels = [];
let hovered = null;
let mode = 'hover';

const emit = () => {
  for (const listener of listeners) {
    listener({ labels, hovered, mode });
  }
};

export const publishLabels = (next) => {
  labels = next;
  emit();
};

export const publishHover = (zoneId) => {
  if (hovered === zoneId) {
    return;
  }

  hovered = zoneId;
  emit();
};

export const setLabelMode = (next) => {
  if (mode === next) {
    return;
  }

  mode = next;
  emit();
};

export const getLabelState = () => ({ labels, hovered, mode });

export const subscribeLabels = (listener) => {
  listeners.add(listener);
  listener({ labels, hovered, mode });

  return () => {
    listeners.delete(listener);
  };
};
