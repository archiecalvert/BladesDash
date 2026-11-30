
import { create } from "zustand"
import { persist, createJSONStorage } from "zustand/middleware"
import { PersistentStore } from "../persistentStore"

export interface GameTitleData {
    title: string
    gameLocationPath: string
}

export interface GameDataModel {
    games: Record<string, GameTitleData>
    categories: Record<string, string[]>
}

export interface GamesStoreState extends GameDataModel {
    currentGameSelected: GameTitleData | null

    createCategory: (name: string) => Promise<void>
    deleteCategory: (name: string) => Promise<void>
    assignGameToCategory: (category: string, gamePath: string) => Promise<void>
    unassignGameFromCategory: (category: string, gamePath: string) => Promise<void>

    addGame: (gameData: GameTitleData) => Promise<void>
    deleteGame: (gamePath: string) => Promise<void>

    // Cached current game
    setSelectedGame: (gameData: GameTitleData | null) => void
    getSelectedGame: () => GameTitleData | null

    getGamesInCategory: (category: string) => GameTitleData[]
    getGame: (gamePath: string) => GameTitleData | null
    getCategories: () => string[]
    onRehydrateStorage: () => (state: GamesStoreState) => void
}

export const ALL_GAMES_CATEGORY = "All Games"
const STORE_NAME = "gameStateData"
const discStore = new PersistentStore(STORE_NAME)

export const fromGamesStore = create<GamesStoreState>()(
    persist(
        (set, get) => ({
            games: {},
            categories: {
                [ALL_GAMES_CATEGORY]: []
            },
            currentGameSelected: null,

            createCategory: async (name) => {
                const category = name.trim()

                if (!category) {
                    throw new Error("Category name cannot be empty")
                }

                if (category === ALL_GAMES_CATEGORY) {
                    throw new Error("All Games is a reserved category")
                }

                if (get().categories[category]) return

                set(state => ({
                    categories: {
                        ...state.categories,
                        [category]: []
                    }
                }))

                await discStore.flush()
            },
            deleteCategory: async (name) => {
                if (name === ALL_GAMES_CATEGORY) return

                set(state => {
                    const categories = { ...state.categories }
                    delete categories[name]

                    return { categories }
                })

                await discStore.flush()
            },
            addGame: async (gameData) => {
                if (!gameData.gameLocationPath) {
                    throw new Error("Game location path cannot be empty")
                }

                set(state => ({
                    games: {
                        ...state.games,
                        [gameData.gameLocationPath]: gameData
                    },
                    categories: {
                        ...state.categories,
                        [ALL_GAMES_CATEGORY]: [
                            ...new Set([
                                ...(state.categories[ALL_GAMES_CATEGORY] ?? []),
                                gameData.gameLocationPath
                            ])
                        ]
                    }
                }))

                await discStore.flush()
            },
            deleteGame: async (gamePath) => {
                set(state => {
                    const games = { ...state.games }
                    delete games[gamePath]

                    const categories = Object.fromEntries(
                        Object.entries(state.categories).map(([name, paths]) => [
                            name,
                            paths.filter(path => path !== gamePath)
                        ])
                    )

                    return {
                        games,
                        categories: {
                            ...categories,
                            [ALL_GAMES_CATEGORY]: categories[ALL_GAMES_CATEGORY] ?? []
                        },
                        currentGameSelected:
                            state.currentGameSelected?.gameLocationPath === gamePath
                                ? null
                                : state.currentGameSelected
                    }
                })
                
                await discStore.flush()
            },
            assignGameToCategory: async (category, gamePath) => {
                if (category === ALL_GAMES_CATEGORY) return
                const state = get()

                if (!state.categories[category]) {
                    throw new Error(`Category "${category}" does not exist`)
                }

                if (!state.games[gamePath]) {
                    throw new Error(`Game "${gamePath}" does not exist`)
                }

                if (state.categories[category].includes(gamePath)) {
                    return
                }

                set(state => ({
                    categories: {
                        ...state.categories,
                        [category]: [
                            ...state.categories[category],
                            gamePath
                        ]
                    }
                }))

                await discStore.flush()
            },

            unassignGameFromCategory: async (category, gamePath) => {
                if (category === ALL_GAMES_CATEGORY) return
                if (!get().categories[category]) return

                set(state => ({
                    categories: {
                        ...state.categories,
                        [category]: state.categories[category].filter(
                            path => path !== gamePath
                        )
                    }
                }))

                await discStore.flush()
            },
            setSelectedGame: (gameData) => {
                set({ currentGameSelected: gameData })
            },
            getSelectedGame: () => {
                return get().currentGameSelected
            },
            getGamesInCategory: (category) => {
                const state = get()

                return (state.categories[category] ?? [])
                    .map(path => state.games[path])
                    .filter(
                        (game): game is GameTitleData => game !== undefined
                    )
            },
            getGame: (gamePath) => {
                return get().games[gamePath] ?? null
            },
            getCategories: () => {
                return Object.keys(get().categories)
            },
            onRehydrateStorage: () => (state) => {
                if (!state) return

                if (!state.categories[ALL_GAMES_CATEGORY]) {
                    fromGamesStore.setState(current => ({
                        categories: {
                            ...current.categories,
                            [ALL_GAMES_CATEGORY]: Object.keys(current.games)
                        }
                    }))
                }
            },
            }),

        {
            name: STORE_NAME,
            storage: createJSONStorage(() => discStore),
            skipHydration: true,
            partialize: (state) => ({
                games: state.games,
                categories: state.categories,
                currentGameSelected: state.currentGameSelected
            }),
            version: 1
        }
    )
)

export async function loadGameDataFromDatastore(): Promise<void> {
    await fromGamesStore.persist.rehydrate()
}
