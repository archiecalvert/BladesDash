import { MenuTitle } from "../../../../../components/MenuTitle/component"
import { MENU_Z_INDEX } from "../../../../../utils/constants"
import { useEffect, useState, type CSSProperties } from "react"
import { MenuContentContainer } from "../../../../../components/MenuContentContainer/component"
import { fromGlobalStore } from "../../../../../stores/globalStore"
import { fromMenuStore, MenuDataState } from "../../../../../stores/menuStore"
import { MenuComponent, StateMachineData } from "../../../../../types/menus"
import { PlaySound, SOUNDS } from "../../../../../utils/tauriWrapper"
import { LimitedButtonGroup } from "../../../../../components/Buttons/LimitedButtonGroup/component"
import { MemoryDeviceButton } from "../../../../../components/Buttons/MemoryDeviceButton/component"
import { StorageDriveStubMenuContent } from "./StorageDriveStub"
import { DriveInfo, getDrives } from "../../../../../utils/fileOperations"
import { useSetNavigationBounds } from "../../../../../hooks/useSetNavigationBounds"

import "./index.css"

export const AddGameMenuContent: MenuComponent = Object.assign(
    function AddGameMenuContent() {
        const currentOpenPage = fromGlobalStore(state => state.currentPage)
        const currentMenuState = fromMenuStore(state => {
            const content = state.menuData[currentOpenPage - 1]?.content
            return content?.[content.length - 1]
        })
        const tabIndexY = currentMenuState?.tabIndexY ?? 0
        const [drives, setDrives] = useState<DriveInfo[] | null>(null)

        useSetNavigationBounds((drives?.length ?? 1) - 1)

        useEffect(() => {
            const f = async() => {
                const data = await getDrives()
                setDrives(data)
            }
            f()
        }, [])

        if (drives == null) return <></>
        return (
            <div className="add-game-menu-content" style={{"--menu-z-index": MENU_Z_INDEX} as CSSProperties}>
                <MenuContentContainer  index={1} offsetIndex={6}>
                    <MenuTitle title="Add Game"/>
                    <div className="add-game-menu-rows">
                        <LimitedButtonGroup limit={5} tabIndex={tabIndexY}>
                            {drives.map((driveData, index) => {
                                return <MemoryDeviceButton key={index} selected={false} title={driveData.name} storageAmountBytes={driveData.used_space} maxStorageSizeBytes={driveData.total_space}/>
                            })}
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

            triggerEnterInput: async (context: StateMachineData) => {
                PlaySound(SOUNDS.SELECT)

                const drives = await getDrives()
                const selectedDrive = drives[context.tabIndexY]
                
                const pushMenuData = context.menuStore.pushMenuData
                const currentPage = context.globalStore.currentPage
                const params = {
                    tabIndexX: 0,
                    tabIndexY: 0,
                    maxTabIndexX: 0,
                    content: StorageDriveStubMenuContent
                } as MenuDataState
                pushMenuData(
                    currentPage,
                    params.maxTabIndexX,
                    params.maxTabIndexY,
                    params.content,
                    params.tabIndexX,
                    params.tabIndexY,
                    {
                        selectedDrive
                    },
                )
            },

            triggerBackInput: async(context: StateMachineData) => {
                const currentPage = context.globalStore.currentPage
                context.menuStore.popMenuData(currentPage)
                PlaySound(SOUNDS.BACK)
            }
        }
    }
)
