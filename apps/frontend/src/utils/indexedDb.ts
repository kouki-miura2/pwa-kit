// A thin wrapper around IndexedDB. The app's own database is defined in src/database.ts.

interface DatabaseOptions {
  name: string
  /** Increase this when changing the stores, which makes the browser call `upgrade`. */
  version: number
  /** Creates or changes the stores. `oldVersion` is 0 when the database is new. */
  upgrade: (database: IDBDatabase, oldVersion: number) => void
}

/** Converts a request to a promise. Use it inside `transaction`. */
export const toPromise = <Result>(request: IDBRequest<Result>) =>
  new Promise<Result>((resolve, reject) => {
    request.addEventListener('success', () => resolve(request.result))
    request.addEventListener('error', () => reject(request.error))
  })

const waitForTransaction = (transaction: IDBTransaction) =>
  new Promise<void>((resolve, reject) => {
    transaction.addEventListener('complete', () => resolve())
    transaction.addEventListener('abort', () => reject(transaction.error))
  })

/**
 * Defines a database, which is opened when it is first used.
 * `Stores` maps the name of each store to the type of its values.
 */
export const defineDatabase = <Stores extends object>({
  name,
  version,
  upgrade,
}: DatabaseOptions) => {
  type StoreName = keyof Stores & string

  let connection: Promise<IDBDatabase> | undefined

  const open = async () => {
    const request = indexedDB.open(name, version)
    request.addEventListener('upgradeneeded', (event) => upgrade(request.result, event.oldVersion))
    const database = await toPromise(request)
    // Let another tab with a newer version of the app upgrade the database
    database.addEventListener('versionchange', () => {
      database.close()
      connection = undefined
    })
    database.addEventListener('close', () => {
      connection = undefined
    })
    return database
  }

  const connect = async () => {
    connection ??= open()
    try {
      return await connection
    } catch (error) {
      // Try again the next time
      connection = undefined
      throw error
    }
  }

  /**
   * Runs several operations on a store so that either all or none of them take effect.
   * Await only IndexedDB requests in `action`, or the transaction ends before it finishes.
   */
  const transaction = async <Result>(
    storeName: StoreName,
    mode: 'readonly' | 'readwrite',
    action: (store: IDBObjectStore) => Promise<Result>,
  ) => {
    const database = await connect()
    const current = database.transaction(storeName, mode)
    const completion = waitForTransaction(current)
    try {
      const result = await action(current.objectStore(storeName))
      await completion
      return result
    } catch (error) {
      // Undo the operations. The original error is more useful than the one from aborting.
      completion.catch(() => {})
      try {
        current.abort()
      } catch {
        // Already ended
      }
      throw error
    }
  }

  return {
    transaction,

    get: <Name extends StoreName>(storeName: Name, key: IDBValidKey) =>
      transaction(storeName, 'readonly', (store) =>
        toPromise<Stores[Name] | undefined>(store.get(key)),
      ),

    getAll: <Name extends StoreName>(storeName: Name) =>
      transaction(storeName, 'readonly', (store) => toPromise<Array<Stores[Name]>>(store.getAll())),

    /** Adds a value, or replaces the one with the same key. Returns its key. */
    put: <Name extends StoreName>(storeName: Name, value: Stores[Name], key?: IDBValidKey) =>
      transaction(storeName, 'readwrite', (store) => toPromise(store.put(value, key))),

    delete: (storeName: StoreName, key: IDBValidKey) =>
      transaction(storeName, 'readwrite', (store) => toPromise(store.delete(key))),

    clear: (storeName: StoreName) =>
      transaction(storeName, 'readwrite', (store) => toPromise(store.clear())),
  }
}
