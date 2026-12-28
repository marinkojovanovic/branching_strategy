// Feature flags: FEATURE_<NAME>=true u env-u uključuje flag.
export function isEnabled(name, env = process.env) {
  const key = `FEATURE_${name.toUpperCase()}`;
  return env[key] === 'true' || env[key] === '1';
}
