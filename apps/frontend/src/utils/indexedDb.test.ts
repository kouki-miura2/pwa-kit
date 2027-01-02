import { IDBFactory } from 'fake-indexeddb'
import { afterEach, beforeEach, expect, test, vi } from 'vite-plus/test'

import { defineDatabase, toPromise } from './indexedDb.ts'

interface Stores {
  items: { id: number; name: string }
}

const defineTestDatabase = (version = 1) =>
  defineDatabase<Stores>({
    name: 'test',
    version,
    upgrade: (db, oldVersion) => {
      if (oldVersion < 1) {
        db.createObjectStore('items', { keyPath: 'id' })
      }
    },
  })

beforeEach(() => {
  vi.stubGlobal('indexedDB', new IDBFactory())
})

afterEach(() => {
  vi.unstubAllGlobals()
})

test('puts, gets, and deletes values', async () => {
  const database = defineTestDatabase()
  await database.put('items', { id: 1, name: 'a' })
  await database.put('items', { id: 2, name: 'b' })
  await database.put('items', { id: 1, name: 'c' })

  await expect(database.get('items', 1)).resolves.toEqual({ id: 1, name: 'c' })
  await expect(database.getAll('items')).resolves.toHaveLength(2)

  await database.delete('items', 1)
  await expect(database.get('items', 1)).resolves.toBeUndefined()
  await database.clear('items')
  await expect(database.getAll('items')).resolves.toEqual([])
})

test('transaction undoes its changes when the action fails', async () => {
  const database = defineTestDatabase()
  await expect(
    database.transaction('items', 'readwrite', async (store) => {
      await toPromise(store.put({ id: 1, name: 'a' }))
      throw new Error('failed')
    }),
  ).rejects.toThrow('failed')
  await expect(database.getAll('items')).resolves.toEqual([])
})

test('keeps the values and does not block when another tab upgrades the database', async () => {
  const oldTab = defineTestDatabase(1)
  await oldTab.put('items', { id: 1, name: 'a' })

  await expect(defineTestDatabase(2).getAll('items')).resolves.toEqual([{ id: 1, name: 'a' }])
  // The old version of the app can no longer open the database
  await expect(oldTab.getAll('items')).rejects.toThrow()
})
