import { MenuTitle } from "../../../../components/MenuTitle/component"
import { StandardButton } from "../../../../components/Buttons/StandardButton/component"
import { MenuUnderlay } from "../../../../components/MenuUnderlay/component"
import { MENU_Z_INDEX } from "../../../../utils/constants"
import type { CSSProperties } from "react"
import "./index.css"
import { MenuContentContainer } from "../../../../components/MenuContentContainer/component"

import ConsoleSettingsIcon from "../../../../assets/icons/settings/console.png"
import {strings} from "../../../../assets/Texts/en_strings"
import { ButtonGroup } from "../../../../components/Buttons/ButtonGroup/component"
import { MenuTooltip } from "../../../../components/MenuTooltip/component"
import { fromGlobalStore } from "../../../../stores/globalStore"
import { fromMenuStore, MenuDataState } from "../../../../stores/menuStore"
import { MenuComponent, StateMachineData } from "../../../../types/menus"
import { PlaySound, SOUNDS } from "../../../../utils/tauriWrapper"
import { AddGameMenuContent } from "./AddGame"
import { getDrives } from "../../../../utils/fileOperations"

export const GamesLibrarySettingsMenuContent: MenuComponent = Object.assign(
    function GamesLibrarySettingsMenuContent() {
        const currentOpenPage = fromGlobalStore(state => state.currentPage)
        const currentMenuState = fromMenuStore(state => {
            const content = state.menuData[currentOpenPage - 1]?.content
            return content?.[content.length - 1]
        })
        const tabIndexY = currentMenuState?.tabIndexY ?? 0

        return (
            <div className="games-library-settings-menu-content" style={{"--menu-z-index": MENU_Z_INDEX} as CSSProperties}>
                <MenuContentContainer  index={1} offsetIndex={6}>
                    <MenuTitle title="Games Library Settings"/>
                    <div className="games-library-settings-menu-rows">
                        <div className="games-library-settings-menu-row" style={{alignItems: "start"}}>
                            <ButtonGroup>
                                <StandardButton selected={tabIndexY === 0}>Add Game</StandardButton>
                                <StandardButton selected={tabIndexY === 1}>Add Cateogry</StandardButton>
                                <StandardButton selected={tabIndexY === 2}>View Games Library</StandardButton>
                            </ButtonGroup>
                            <MenuTooltip disableTopShadow disableSideShadow>
                                {Object.values(strings.menus.settings).map((string, index) => {
                                    return index === tabIndexY ? Object.values(string).map(s => {
                                        return <p>{s}</p>
                                    }) : null
                                })}
                            </MenuTooltip>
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

                const menus: Record<number, MenuDataState> = {
                    0: {
                        tabIndexX: 0,
                        tabIndexY: 0,
                        maxTabIndexX: 0,
                        maxTabIndexY: 2,
                        content: AddGameMenuContent
                    } as MenuDataState,
                }
                
                const pushMenuData = context.menuStore.pushMenuData
                const currentPage = context.globalStore.currentPage
                const params = menus[context.tabIndexY]
                pushMenuData(
                    currentPage,
                    params.maxTabIndexX,
                    params.maxTabIndexY,
                    params.content,
                    params.tabIndexX,
                    params.tabIndexY
                )
            },

            triggerBackInput: async(context: StateMachineData) => {
                const currentPage = context.globalStore.currentPage
                context.menuStore.popMenuData(currentPage)
                context.globalStore.setFullyHideMenus(false)
                PlaySound(SOUNDS.BACK)
                PlaySound(SOUNDS.SECOND_LEVEL_CLOSE)
            }
        }
    }
)
