import { version } from '../../../../package.json'

/** Returns the version in the root package.json, embedded when the frontend is built. */
export const getVersion = () => {
  return version
}
