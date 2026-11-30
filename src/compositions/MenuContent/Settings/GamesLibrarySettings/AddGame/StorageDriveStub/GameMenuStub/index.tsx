import { MenuTitle } from "../../../../../../../components/MenuTitle/component"
import { MENU_Z_INDEX } from "../../../../../../../utils/constants"
import { useRef, type CSSProperties } from "react"
import { MenuContentContainer } from "../../../../../../../components/MenuContentContainer/component"
import { fromGlobalStore } from "../../../../../../../stores/globalStore"
import { fromMenuStore, MenuDataState } from "../../../../../../../stores/menuStore"
import { MenuComponent, StateMachineData } from "../../../../../../../types/menus"
import { ButtonGroup } from "../../../../../../../components/Buttons/ButtonGroup/component"
import { StandardButton } from "../../../../../../../components/Buttons/StandardButton/component"
import { PlaySound, SOUNDS } from "../../../../../../../utils/tauriWrapper"

import "./index.css"
import { GameTitleData } from "../../../../../../../stores/gamesStore"

export const GameAddStubMenuContent: MenuComponent = Object.assign(
    function GameAddStubMenuContent() {
        const currentOpenPage = fromGlobalStore(state => state.currentPage)
        const currentMenuState = fromMenuStore(state => {
            const content = state.menuData[currentOpenPage - 1]?.content
            return content?.[content.length - 1]
        })
        const overrideName = useRef<string | null>(null)
        const overrideArtwork = useRef<string | null>(null)

        const fileEntry = currentMenuState.params?.fileEntry
        const tabIndexY = currentMenuState?.tabIndexY ?? 0
        const tabIndexX = currentMenuState?.tabIndexX ?? 0

        const currentGame = fileEntry?.name.slice(0, fileEntry?.name.length - (fileEntry?.extension?.length ?? 0) - 1) ?? "<placeholder>"

        return (
            <div className="game-add-stub-menu-content" style={{"--menu-z-index": MENU_Z_INDEX} as CSSProperties}>
                <MenuContentContainer  index={1} offsetIndex={6}>
                    <MenuTitle title={`Add Game - ${currentGame}`}/>
                    <div className="game-add-stub-menu-rows">
                        <div className="game-add-stub-menu-row" style={{alignItems: "start"}}>
                            <div style={{display: "flex", flexDirection: "column", justifyContent: "space-between", height: "100%"}}>
                                <ButtonGroup>
                                    <StandardButton selected = {tabIndexY == 0}>Change Display Name</StandardButton>
                                    <StandardButton selected = {tabIndexY == 1}>Change Artwork</StandardButton>
                                    <StandardButton selected = {tabIndexY == 2}>Open in File Browser</StandardButton>
                                </ButtonGroup>
                                <StandardButton selected = {tabIndexY == 3}>Add Game to Library</StandardButton>
                            </div>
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
                
                if(currentMenuState.maxTabIndexY === currentMenuState.tabIndexY) {
                    const data: GameTitleData = {
                        title: currentMenuState.params?.fileEntry?.name ?? "",
                        gameLocationPath: currentMenuState.params?.fileEntry?.path ?? "",
                    }
                    context.gamesStore.addGame(data)
                }
                                
                PlaySound(SOUNDS.SECOND_LEVEL_OPEN)
            },

            triggerBackInput: async(context: StateMachineData) => {
                const currentPage = context.globalStore.currentPage
                context.menuStore.popMenuData(currentPage)
                PlaySound(SOUNDS.BACK)
            }
        }
    }
)
