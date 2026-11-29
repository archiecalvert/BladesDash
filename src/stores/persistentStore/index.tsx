
import { load, type Store } from "@tauri-apps/plugin-store"
import type { StateStorage } from "zustand/middleware"

export class PersistentStore implements StateStorage {
    private store: Store | null = null
    private storePromise: Promise<Store> | null = null

    private writeQueue: Promise<void> = Promise.resolve()

    constructor(private storeName: string) {}

    private async getStore(): Promise<Store> {
        if (this.store) return this.store

        if (!this.storePromise) {
            this.storePromise = load(`${this.storeName}.json`, {
                autoSave: false
            }).then(store => {
                this.store = store
                return store
            }).catch(error => {
                this.storePromise = null
                throw error
            })
        }

        return this.storePromise
    }

    private queueWrite(
        operation: (store: Store) => Promise<void>
    ): Promise<void> {
        const write = this.writeQueue
            .catch(() => undefined)
            .then(async () => {
                const store = await this.getStore()
                await operation(store)
                await store.save()
            })

        this.writeQueue = write

        return write
    }

    async getItem(key: string): Promise<string | null> {
        await this.writeQueue.catch(() => undefined)

        const store = await this.getStore()

        return (await store.get<string>(key)) ?? null
    }

    async setItem(key: string, value: string): Promise<void> {
        return this.queueWrite(async store => {
            await store.set(key, value)
        })
    }

    async removeItem(key: string): Promise<void> {
        return this.queueWrite(async store => {
            await store.delete(key)
        })
    }

    async flush(): Promise<void> {
        await this.writeQueue
    }
}
