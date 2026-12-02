export function isWorldFooterEnabled(flagValue = import.meta.env?.VITE_ENABLE_WORLD_FOOTER) {
  return flagValue === 'true' || flagValue === true;
}

export const WORLD_FOOTER_ENABLED = isWorldFooterEnabled();
