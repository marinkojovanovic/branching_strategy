// Registar aktivnih feature flag-ova: vlasnik i rok za brisanje.
export const FLAGS = {
  search: { owner: 'dev B', expires: '2027-03-31T00:00:00Z' },
};

// Feature flags: FEATURE_<NAME>=true u env-u uključuje flag.
export function isEnabled(name, env = process.env) {
  const key = `FEATURE_${name.toUpperCase()}`;
  return env[key] === 'true' || env[key] === '1';
}
