import { MenuTitle } from "../../../../../../components/MenuTitle/component"
import { StandardButton } from "../../../../../../components/Buttons/StandardButton/component"
import { MENU_Z_INDEX } from "../../../../../../utils/constants"
import { useEffect, useState, type CSSProperties } from "react"
import { MenuContentContainer } from "../../../../../../components/MenuContentContainer/component"
import { fromGlobalStore } from "../../../../../../stores/globalStore"
import { fromMenuStore, MenuDataState } from "../../../../../../stores/menuStore"
import { MenuComponent, StateMachineData } from "../../../../../../types/menus"
import { PlaySound, SOUNDS } from "../../../../../../utils/tauriWrapper"
import { LimitedButtonGroup } from "../../../../../../components/Buttons/LimitedButtonGroup/component"
import FolderIcon from "../../../../../../assets/Rips/bl/$flash_dash/ico_96x_folder.png"
import ExecIcon from "../../../../../../assets/Rips/bl/xam/ico_64x_controller.png"
import { readDirectory } from "../../../../../../api/filesystem"
import { DriveInfo, FileEntry, ExecutableExtentions } from "../../../../../../models/filesystem"
import { GamesLibraryMyGamesMenuStubContent } from "../../../../Games/GamesLibrary/MyGames/GameMenuStub"
import { useSetNavigationBounds } from "../../../../../../hooks/useSetNavigationBounds"

import "./index.css"
import { GameAddStubMenuContent } from "./GameMenuStub"

export const StorageDriveStubMenuContent: MenuComponent = Object.assign(
    function StorageDriveStubMenuContent() {
        const currentOpenPage = fromGlobalStore(state => state.currentPage)
        const currentMenuState = fromMenuStore(state => {
            const content = state.menuData[currentOpenPage - 1]?.content
            return content?.[content.length - 1]
        })
        const [currentDrive, setCurrentDrive] = useState<DriveInfo>()
        const [fileData, setFileData] = useState<FileEntry[]>()
        const tabIndexY = currentMenuState?.tabIndexY ?? 0
        useSetNavigationBounds((fileData?.length ?? 1) - 1)

        useEffect(() => {
            const f = async () => {
                const drive = currentMenuState.params?.selectedDrive
                const fileEntry = currentMenuState.params?.fileEntry
                if(!drive) return
                setCurrentDrive(drive)
                // if we've just gone from drive selection
                if (!fileEntry) {
                    const data = await readDirectory(drive.mount_point, ExecutableExtentions)
                    setFileData(data)
                }
                else {
                    const data = await readDirectory(fileEntry.path, ExecutableExtentions)
                    setFileData(data)
                }
            }
            f()
            
        }, [currentMenuState])

        if(fileData === null || fileData === undefined) return <></>
        return (
            <div className="storage-drive-stub-menu-content" style={{"--menu-z-index": MENU_Z_INDEX} as CSSProperties}>
                <MenuContentContainer index={1} offsetIndex={6}>
                    <MenuTitle title={`Add Game - ${currentDrive?.name}`}/>
                    <div className="storage-drive-stub-menu-rows">
                        {fileData.length == 0 ? 
                            <div style={{display: "flex", width: "100%", marginTop: "25vh", justifyContent: "center", height: "100%"}}>
                                <p style={{display: "flex", textAlign:"center", width: "max-content"}}>This folder directory contains no files.</p>
                            </div>
                        :
                            <LimitedButtonGroup limit={9} tabIndex={tabIndexY}>
                                {fileData.map((fileEntry) => {
                                    const isExecutable = ExecutableExtentions.includes(fileEntry.extension ?? "")
                                    const fileName = isExecutable 
                                                        ? fileEntry.name.slice(0, fileEntry.name.length - (fileEntry.extension ?? "").length - 1)
                                                        : fileEntry.name
                                    const icon = isExecutable ? ExecIcon : FolderIcon
                                    return <StandardButton key={fileEntry.path} iconImage={icon} selected={false}>{fileName}</StandardButton>
                                })}
                            </LimitedButtonGroup>
                        }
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
                // get current parameters
                const currentOpenPage = context.globalStore.currentPage
                const c = context.menuStore.menuData[currentOpenPage - 1]?.content
                const currentMenuState = c?.[c.length - 1]
                const driveParams = currentMenuState.params
                const drive = currentMenuState.params?.selectedDrive
                const fileEntry = currentMenuState.params?.fileEntry
                
                if(!drive) return
    
                let parameters
                if(!fileEntry) {
                    const data = await readDirectory(drive.mount_point, ExecutableExtentions)
                    const currentFileSelected = data[context.tabIndexY]
                    parameters = {...driveParams, fileEntry: currentFileSelected}
                }
                else {
                    const data = await readDirectory(fileEntry.path, ExecutableExtentions)
                    const currentFileSelected = data[context.tabIndexY]
                    parameters = {...driveParams, fileEntry: currentFileSelected}
                }

                const pushMenuData = context.menuStore.pushMenuData
                const currentPage = context.globalStore.currentPage
                
                if (ExecutableExtentions.includes(parameters.fileEntry?.extension ?? "")) {
                    const params = {
                        tabIndexX: 0,
                        tabIndexY: 0,
                        maxTabIndexX: 0,
                        maxTabIndexY: 3,
                        content: GameAddStubMenuContent,
                    } as MenuDataState
                    
                    pushMenuData(
                        currentPage,
                        params.maxTabIndexX,
                        params.maxTabIndexY,
                        params.content,
                        params.tabIndexX,
                        params.tabIndexY,
                        {
                            ...parameters
                        },
                    )
                } else {
                    const params = {
                        tabIndexX: 0,
                        tabIndexY: 0,
                        maxTabIndexX: 0,
                        content: StorageDriveStubMenuContent,
                    } as MenuDataState
                    
                    pushMenuData(
                        currentPage,
                        params.maxTabIndexX,
                        params.maxTabIndexY,
                        params.content,
                        params.tabIndexX,
                        params.tabIndexY,
                        {
                            ...parameters
                        },
                    )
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
