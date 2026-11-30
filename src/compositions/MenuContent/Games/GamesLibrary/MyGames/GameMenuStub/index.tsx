import { MenuTitle } from "../../../../../../components/MenuTitle/component"
import { MENU_Z_INDEX } from "../../../../../../utils/constants"
import { useEffect, useState, type CSSProperties } from "react"
import "./index.css"
import { MenuContentContainer } from "../../../../../../components/MenuContentContainer/component"
import { fromGlobalStore } from "../../../../../../stores/globalStore"
import { fromMenuStore } from "../../../../../../stores/menuStore"
import { MenuComponent, StateMachineData } from "../../../../../../types/menus"
import { OpenApplication, PlaySound, SOUNDS } from "../../../../../../utils/tauriWrapper"
import { MenuSelectionCarousel } from "../../../../../../components/MenuSelectionCarousel/component"
import { ButtonGroup } from "../../../../../../components/Buttons/ButtonGroup/component"
import { StandardButton } from "../../../../../../components/Buttons/StandardButton/component"
import { GameTileButton } from "../../../../../../components/Buttons/GameTileButton/component"
import { LimitedButtonGroup } from "../../../../../../components/Buttons/LimitedButtonGroup/component"

export const GamesLibraryMyGamesMenuStubContent: MenuComponent = Object.assign(
    function GamesLibraryMyGamesMenuStubContent() {

        const currentOpenPage = fromGlobalStore(state => state.currentPage)
        const currentMenuState = fromMenuStore(state => {
            const content = state.menuData[currentOpenPage - 1]?.content
            return content?.[content.length - 1]
        })

        const tabIndexY = currentMenuState?.tabIndexY ?? 0
        const tabIndexX = currentMenuState?.tabIndexX ?? 0

        const game = currentMenuState.params?.fileEntry
        const currentGame = game?.name

        return (
            <div className="games-library-my-games-menu-content" style={{"--menu-z-index": MENU_Z_INDEX} as CSSProperties}>
                <MenuContentContainer  index={1} offsetIndex={6}>
                    <MenuTitle title={`My Games - ${currentGame}`}/>
                    <div className="games-library-my-games-menu-rows">
                        <div className="games-library-my-games-menu-row" style={{alignItems: "start"}}>
                            <ButtonGroup>
                                <StandardButton selected = {tabIndexY == 0}>Play Game</StandardButton>
                                <StandardButton selected = {tabIndexY == 1}>View Achievement Details</StandardButton>
                                <StandardButton selected = {tabIndexY == 2}>View Friends Leaderboard</StandardButton>
                                <StandardButton selected = {tabIndexY == 3}>Downloads</StandardButton>
                                <StandardButton selected = {tabIndexY == 4}>Tell a Friend</StandardButton>
                                <StandardButton selected = {tabIndexY == 5}>Delete Game</StandardButton>
                            </ButtonGroup>
                        </div>
                        <div style={{height: "100%"}} className="games-library-my-games-menu-row">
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
                if (context.menuStore.decreaseTabIndexY(currentPage, 1)) PlaySound(SOUNDS.MENU_NAVIGATION)
            },

            triggerDownInput: async(context: StateMachineData) => {
                const currentPage = context.globalStore.currentPage
                if (context.menuStore.increaseTabIndexY(currentPage, 1)) PlaySound(SOUNDS.MENU_NAVIGATION)
            },

            triggerLeftInput: async(context: StateMachineData) => {

            },

            triggerRightInput: async(context: StateMachineData) => {

            },

            triggerEnterInput: async(context: StateMachineData) => {
                PlaySound(SOUNDS.SELECT)
                const currentOpenPage = context.globalStore.currentPage
                const content = context.menuStore.menuData[currentOpenPage - 1]?.content
                const currentMenuState = content?.[content.length - 1]
                const currentGame = currentMenuState?.params?.fileEntry
                if (!currentGame) return
                if (context.tabIndexY == 0) {
                    // add path
                    OpenApplication(currentGame.path)
                } else if(context.tabIndexY == currentMenuState.maxTabIndexY) {
                    // delete path
                    console.log("Deleting: ", currentGame)
                    context.gamesStore.deleteGame(currentGame.path)
                }
            },

            triggerBackInput: async(context: StateMachineData) => {
                const currentPage = context.globalStore.currentPage
                context.menuStore.popMenuData(currentPage)
                PlaySound(SOUNDS.BACK)
            }
        }
    }
)
