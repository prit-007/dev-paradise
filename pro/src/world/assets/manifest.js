export const MANIFEST_LICENSE_FIELD = 'license';

export const ALLOWED_LICENSES = ['CC0-1.0', 'MIT', 'CC-BY-4.0', 'Apache-2.0'];

export const ASSET_CATEGORIES = ['CHR', 'ANM', 'FRN', 'NAT', 'PRP', 'ENV', 'FX', 'AUD'];

export const ASSET_STATUSES = ['planned', 'sourced', 'processed', 'integrated'];

export const REQUIRED_FIELDS = [
  'id',
  'name',
  'category',
  'zone',
  'source_url',
  'pack',
  'pack_version',
  'author',
  'license',
  'license_url',
  'retrieved_on',
  'files',
  'status',
];

const ID_PATTERN = /^(CHR|ANM|FRN|NAT|PRP|ENV|FX|AUD)-\d{3}$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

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

const isBlank = (value) =>
  value === undefined || value === null || (typeof value === 'string' && value.trim() === '');

const hasText = (value) => typeof value === 'string' && value.trim() !== '';

const checkEntry = (entry, index) => {
  const label = entry?.id ?? `at index ${index}`;

  if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
    return `asset at index ${index} is not an object`;
  }

  const license = entry[MANIFEST_LICENSE_FIELD];
  if (isBlank(license)) {
    return `asset ${label} is missing a ${MANIFEST_LICENSE_FIELD} field`;
  }
  if (!ALLOWED_LICENSES.includes(license)) {
    return `asset ${label} has an unknown ${MANIFEST_LICENSE_FIELD} value "${license}". Allowed: ${ALLOWED_LICENSES.join(', ')}`;
  }

  if (!hasText(entry.id)) {
    return `asset ${label} is missing an id field`;
  }
  if (!ID_PATTERN.test(entry.id)) {
    return `asset ${label} does not match the id format PREFIX-000`;
  }

  if (!hasText(entry.name)) {
    return `asset ${label} is missing a name field`;
  }

  if (!hasText(entry.category)) {
    return `asset ${label} is missing a category field`;
  }
  if (!ASSET_CATEGORIES.includes(entry.category)) {
    return `asset ${label} has an unknown category "${entry.category}". Allowed: ${ASSET_CATEGORIES.join(', ')}`;
  }
  if (entry.id.slice(0, entry.id.indexOf('-')) !== entry.category) {
    return `asset ${label} category "${entry.category}" does not match its id prefix`;
  }

  const zoneIsList = Array.isArray(entry.zone) && entry.zone.length > 0;
  if (!hasText(entry.zone) && !zoneIsList) {
    return `asset ${label} is missing a zone field`;
  }
  if (zoneIsList && !entry.zone.every(hasText)) {
    return `asset ${label} has an empty zone name`;
  }

  if (!hasText(entry.source_url)) {
    return `asset ${label} is missing a source_url field`;
  }

  if (!hasText(entry.author)) {
    return `asset ${label} is missing an author field`;
  }

  if (!hasText(entry.license_url)) {
    return `asset ${label} is missing a license_url field`;
  }

  if (!('pack' in entry)) {
    return `asset ${label} is missing a pack field`;
  }
  if (!('pack_version' in entry)) {
    return `asset ${label} is missing a pack_version field`;
  }

  if (!hasText(entry.retrieved_on)) {
    return `asset ${label} is missing a retrieved_on field`;
  }
  if (!DATE_PATTERN.test(entry.retrieved_on)) {
    return `asset ${label} has a malformed retrieved_on value "${entry.retrieved_on}"`;
  }

  if (!entry.files || typeof entry.files !== 'object' || Array.isArray(entry.files)) {
    return `asset ${label} is missing a files field`;
  }
  if (!('raw' in entry.files) || !('processed' in entry.files)) {
    return `asset ${label} files must declare raw and processed paths`;
  }

  if (!hasText(entry.status)) {
    return `asset ${label} is missing a status field`;
  }
  if (!ASSET_STATUSES.includes(entry.status)) {
    return `asset ${label} has an unknown status "${entry.status}". Allowed: ${ASSET_STATUSES.join(', ')}`;
  }

  return null;
};

export function validateManifest(entries) {
  if (!Array.isArray(entries)) {
    return ['manifest must be an array of asset entries'];
  }

  const errors = entries.map((entry, index) => checkEntry(entry, index)).filter(Boolean);

  const seen = new Set();
  for (const entry of entries) {
    if (!entry || typeof entry !== 'object' || !hasText(entry.id)) {
      continue;
    }
    if (seen.has(entry.id)) {
      errors.push(`asset ${entry.id} appears more than once`);
    }
    seen.add(entry.id);
  }

  return errors;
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
