import { useEffect } from "react"
import { fromMenuStore } from "../stores/menuStore"
import { fromGlobalStore } from "../stores/globalStore"

export const useSetNavigationBounds = (max: number, min:number = 0) => {
    const setNavigationBounds = fromMenuStore(state => state.setNavigationBounds)
    const currentOpenPage = fromGlobalStore(state => state.currentPage)

    useEffect(() => {
        setNavigationBounds(
            currentOpenPage,
            undefined,
            Math.max(min, max)
        )
    }, [currentOpenPage,max,setNavigationBounds])
}