/** An entry of licenses.json, which is generated when the app is built. */
export interface License {
  name: string
  version?: string
  /** SPDX identifier, such as MIT. */
  identifier?: string
  /** Full text of the license. */
  text?: string
}
