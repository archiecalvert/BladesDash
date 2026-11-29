import type { ReactElement } from "react"
import { GlobalState } from "../stores/globalStore"
import { MenuState } from "../stores/menuStore"
import { GamesStoreState } from "../stores/gamesStore"

export interface StateMachineData {
    globalStore: GlobalState
    gamesStore: GamesStoreState
    menuStore: MenuState
    tabIndexX: number
    tabIndexY: number
}

export interface MenuStateMachineActions {
    triggerUpInput: (context: StateMachineData) => Promise<void | undefined>
    triggerDownInput: (context: StateMachineData) => Promise<void | undefined>
    triggerLeftInput: (context: StateMachineData) => Promise<void | undefined>
    triggerRightInput: (context: StateMachineData) => Promise<void | undefined>
    triggerEnterInput: (context: StateMachineData) => Promise<void | undefined>
    triggerBackInput: (context: StateMachineData) => Promise<void | undefined>
}

export interface MenuType {
    stateMachine: MenuStateMachineActions
}

export type MenuComponent = (() => ReactElement) & MenuType