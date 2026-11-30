import { MenuTitle } from "../../../../../components/MenuTitle/component"
import { MENU_Z_INDEX } from "../../../../../utils/constants"
import { useEffect, type CSSProperties } from "react"
import "./index.css"

import { MenuContentContainer } from "../../../../../components/MenuContentContainer/component"
import { fromGlobalStore } from "../../../../../stores/globalStore"
import { fromMenuStore, MenuDataState } from "../../../../../stores/menuStore"
import { fromGamesStore, ALL_GAMES_CATEGORY } from "../../../../../stores/gamesStore"

import { MenuComponent, StateMachineData } from "../../../../../types/menus"
import { PlaySound, SOUNDS } from "../../../../../utils/tauriWrapper"
import { MenuSelectionCarousel } from "../../../../../components/MenuSelectionCarousel/component"
import { GameTileButton } from "../../../../../components/Buttons/GameTileButton/component"
import { LimitedButtonGroup } from "../../../../../components/Buttons/LimitedButtonGroup/component"
import { GamesLibraryMyGamesMenuStubContent } from "./GameMenuStub"
import { useSetNavigationBounds } from "../../../../../hooks/useSetNavigationBounds"
import { FileEntry } from "../../../../../utils/fileOperations"

export const GamesLibraryMyGamesMenuContent: MenuComponent = Object.assign(
    function GamesLibraryMyGamesMenuContent() {
        const currentOpenPage = fromGlobalStore(state => state.currentPage)

        const currentMenuState = fromMenuStore(state => {
            const content = state.menuData[currentOpenPage - 1]?.content
            return content?.[content.length - 1]
        })

        const resetTabIndexY = fromMenuStore(state => state.resetTabIndexY)

        const tabIndexY = currentMenuState?.tabIndexY ?? 0
        const tabIndexX = currentMenuState?.tabIndexX ?? 0

        const games = fromGamesStore(state => state.games)
        const categories = fromGamesStore(state => state.categories)

        const menuNames = [ ALL_GAMES_CATEGORY, ...Object.keys(categories).filter( category => category !== ALL_GAMES_CATEGORY ) ]

        const selectedCategory = menuNames.length > 0 ? menuNames[Math.abs(tabIndexX % menuNames.length)] : ALL_GAMES_CATEGORY

        const gamesList = (categories[selectedCategory] ?? [])
            .map(gamePath => games[gamePath])
            .filter(game => game !== undefined)

        useSetNavigationBounds(gamesList.length - 1)

        useEffect(() => {
            resetTabIndexY(currentOpenPage)
        }, [currentOpenPage,selectedCategory,resetTabIndexY])

        return (
            <div
                className="games-library-my-games-menu-content"
                style={{ "--menu-z-index": MENU_Z_INDEX } as CSSProperties}
            >
                <MenuContentContainer index={1} offsetIndex={6}>
                    <MenuTitle title="My Games" />
                    <div className="games-library-my-games-menu-rows">
                        {menuNames.length == 1
                            ? <p className="menu-selection-carousel-selected menu-selection-carousel-items">{menuNames[0] ?? "<placeholder>"}</p>
                            : <MenuSelectionCarousel menuNames={menuNames} />
                        }
                        <div className="games-library-my-games-menu-row" style={{ alignItems: "start" }} >
                            <LimitedButtonGroup limit={8} tabIndex={tabIndexY}>
                                {gamesList.map(game => (
                                    <GameTileButton key={game.gameLocationPath} selected={false} >{game.title}</GameTileButton>
                                ))}
                            </LimitedButtonGroup>
                        </div>

                        <div style={{ height: "100%" }} className="games-library-my-games-menu-row">
                            <p className="games-library-my-games-title-position-text">
                                {gamesList.length === 0
                                    ? "0 of 0"
                                    : `${tabIndexY + 1} of ${gamesList.length}`}
                            </p>
                        </div>
                    </div>
                </MenuContentContainer>
            </div>
        )
    },
    {
        stateMachine: {
            triggerUpInput: async(context: StateMachineData) => {
                const currentPage = context.globalStore.currentPage

                if (context.menuStore.decreaseTabIndexY(currentPage, 1)) {
                    PlaySound(SOUNDS.MENU_NAVIGATION)
                }
            },

            triggerDownInput: async(context: StateMachineData) => {
                const currentPage = context.globalStore.currentPage

                if (context.menuStore.increaseTabIndexY(currentPage, 1)) {
                    PlaySound(SOUNDS.MENU_NAVIGATION)
                }
            },

            triggerLeftInput: async(context: StateMachineData) => {
                const currentPage = context.globalStore.currentPage

                if (context.menuStore.decreaseTabIndexX(currentPage, 1)) {
                    PlaySound(SOUNDS.MENU_NAVIGATION)
                }
            },

            triggerRightInput: async(context: StateMachineData) => {
                const currentPage = context.globalStore.currentPage

                if (context.menuStore.increaseTabIndexX(currentPage, 1)) {
                    PlaySound(SOUNDS.MENU_NAVIGATION)
                }
            },

            triggerEnterInput: async(context: StateMachineData) => {
                function getCurrentGame() {
                    const currentOpenPage = context.globalStore.currentPage
                    const content = context.menuStore.menuData[currentOpenPage - 1]?.content
                    const currentMenuState = content?.[content.length - 1]
                    
                    const categories = context.gamesStore.categories
                    const games = context.gamesStore.games

                    const menuNames = [ ALL_GAMES_CATEGORY, ...Object.keys(categories).filter( category => category !== ALL_GAMES_CATEGORY ) ]
                    const selectedCategory = menuNames.length > 0 ? menuNames[Math.abs(context.tabIndexX % menuNames.length)] : ALL_GAMES_CATEGORY
                    
                    const gamesList = (categories[selectedCategory] ?? [])
                        .map(gamePath => games[gamePath])
                        .filter(game => game !== undefined)

                    const currentGame = gamesList[context.tabIndexY]
                    const gameAsFileEntry = {
                            name: currentGame.title,
                            path: currentGame.gameLocationPath,
                            is_directory: false,
                            size: -1,
                            extension: ""
                    } as FileEntry

                    return gameAsFileEntry
                }

                PlaySound(SOUNDS.SELECT)

                const menu = {
                    tabIndexX: 0,
                    tabIndexY: 0,
                    maxTabIndexX: 0,
                    maxTabIndexY: 5,
                    content: GamesLibraryMyGamesMenuStubContent
                } as MenuDataState

                const pushMenuData = context.menuStore.pushMenuData
                const currentPage = context.globalStore.currentPage

                pushMenuData(
                    currentPage,
                    menu.maxTabIndexX,
                    menu.maxTabIndexY,
                    menu.content,
                    menu.tabIndexX,
                    menu.tabIndexY,
                    {
                        fileEntry: getCurrentGame()
                    }
                )

                context.globalStore.setFullyHideMenus(true)
            },

            triggerBackInput: async(context: StateMachineData) => {
                const currentPage = context.globalStore.currentPage

                context.menuStore.popMenuData(currentPage)
                PlaySound(SOUNDS.BACK)
            }
        }
    }
)