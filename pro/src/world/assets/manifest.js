export const MANIFEST_LICENSE_FIELD = 'license';

export class ManifestValidationError extends Error {
  constructor(errors) {
    super(
      `Manifest validation failed with ${errors.length} error(s):\n${errors
        .map((error) => `- ${error}`)
        .join('\n')}`
    );
    this.name = 'ManifestValidationError';
    this.errors = errors;
  }
}

export function validateManifest(entries) {
  if (!Array.isArray(entries)) {
    return ['manifest must be an array of asset entries'];
  }

  return entries.flatMap((entry, index) => {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
      return [`asset at index ${index} is not an object`];
    }

    const license = entry[MANIFEST_LICENSE_FIELD];
    if (typeof license !== 'string' || license.trim() === '') {
      return [`asset ${entry.id ?? index} is missing a ${MANIFEST_LICENSE_FIELD} field`];
    }

    return [];
  });
}

export function loadManifest(entries) {
  const errors = validateManifest(entries);
  if (errors.length > 0) {
    throw new ManifestValidationError(errors);
  }
  return entries;
}

export function parseManifest(raw) {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.assets)) {
    throw new ManifestValidationError(['manifest is missing an assets array']);
  }
  return loadManifest(raw.assets);
}
