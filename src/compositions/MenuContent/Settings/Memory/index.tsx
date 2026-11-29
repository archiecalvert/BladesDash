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
import { fromMenuStore } from "../../../../stores/menuStore"
import { MenuComponent, StateMachineData } from "../../../../types/menus"
import { PlaySound, SOUNDS } from "../../../../utils/tauriWrapper"
import { MemoryDeviceButton } from "../../../../components/Buttons/MemoryDeviceButton/component"
import { LimitedButtonGroup } from "../../../../components/Buttons/LimitedButtonGroup/component"

export const MemorySettingsMenuContent: MenuComponent = Object.assign(
    function MemorySettingsMenuContent() {
        const currentOpenPage = fromGlobalStore(state => state.currentPage)
        const currentMenuState = fromMenuStore(state => {
            const content = state.menuData[currentOpenPage - 1]?.content
            return content?.[content.length - 1]
        })
        const tabIndexY = currentMenuState?.tabIndexY

        return (
            <div className="memory-settings-menu-content" style={{"--menu-z-index": MENU_Z_INDEX} as CSSProperties}>
                <MenuContentContainer  index={1} offsetIndex={6}>
                    <MenuTitle title="Storage Devices"/>
                    <div className="memory-settings-menu-rows">
                        <LimitedButtonGroup limit={4} tabIndex={tabIndexY}>
                            <MemoryDeviceButton selected={false} title={"Hard Drive"} storageAmountBytes={100000} maxStorageSizeBytes={200000}/>
                            <MemoryDeviceButton selected={false} title={"Hard Drive"} storageAmountBytes={100000} maxStorageSizeBytes={200000}/>
                            <MemoryDeviceButton selected={false} title={"Hard Drive"} storageAmountBytes={100000} maxStorageSizeBytes={200000}/>
                            <MemoryDeviceButton selected={false} title={"Hard Drive"} storageAmountBytes={100000} maxStorageSizeBytes={200000}/>
                            <MemoryDeviceButton selected={false} title={"Hard Drive"} storageAmountBytes={100000} maxStorageSizeBytes={200000}/>
                            <MemoryDeviceButton selected={false} title={"Hard Drive"} storageAmountBytes={100000} maxStorageSizeBytes={200000}/>
                            <MemoryDeviceButton selected={false} title={"Hard Drive"} storageAmountBytes={100000} maxStorageSizeBytes={200000}/>
                            <MemoryDeviceButton selected={false} title={"Hard Drive"} storageAmountBytes={100000} maxStorageSizeBytes={200000}/>
                            <MemoryDeviceButton selected={false} title={"Hard Drive"} storageAmountBytes={100000} maxStorageSizeBytes={200000}/>
                        </LimitedButtonGroup>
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
                return undefined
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
