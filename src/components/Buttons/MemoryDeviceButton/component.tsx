import { motion, useAnimationControls } from "motion/react"
import "./component.css"
import { CSSProperties, ReactNode, useEffect } from "react"
import Shadow from "../../../assets/shadow-horizontal.png"
import {UI_Z_INDEX} from "../../../utils/constants"
import HDDImage from "../../../assets/Rips/bl/$flash_dash/ico_96x_HD.png"
import MSLogo from "../../../assets/Rips/bl/$flash_dash/msLogo.png"
import Progress0 from "../../../assets/Rips/bl/$flash_dash/ico_prgbar_0.png"
import Progress20 from "../../../assets/Rips/bl/$flash_dash/ico_prgbar_20.png" // empty
import Progress40 from "../../../assets/Rips/bl/$flash_dash/ico_prgbar_40.png"
import Progress60 from "../../../assets/Rips/bl/$flash_dash/ico_prgbar_60.png"
import Progress80 from "../../../assets/Rips/bl/$flash_dash/ico_prgbar_80.png"
import Progress100 from "../../../assets/Rips/bl/$flash_dash/ico_prgbar_100.png" // full
import { formatFileSize } from "../../../utils/formatFileSize"

export interface MemoryDeviceButtonProps {
    title: string,
    storageAmountBytes: number,
    maxStorageSizeBytes: number,
    height?: string,
    buttonHeight?: string,
    iconImage?: string,
    selected: boolean,
    forceInstantAnimation?: boolean,
}

export function MemoryDeviceButton({title="<placeholder>", storageAmountBytes=0, maxStorageSizeBytes=0, buttonHeight="10vh", iconImage, selected=false, forceInstantAnimation=false}: MemoryDeviceButtonProps) {
    const controls = useAnimationControls()
    const formattedFileSize = formatFileSize(storageAmountBytes)
    const driveFullPercentage = Math.min(1, storageAmountBytes / maxStorageSizeBytes) * 100
    const drivePercentageImage = 
        driveFullPercentage < 10 ? Progress0 :
        driveFullPercentage < 30 ? Progress20 :
        driveFullPercentage < 50 ? Progress40 :
        driveFullPercentage < 70 ? Progress60 :
        driveFullPercentage < 90 ? Progress80 :
                                   Progress100

    useEffect(() => {
        async function f() {
            const D = 0.25
            if(selected) {
                await controls.start({opacity: 1, transition: {duration: D, ease: "linear"}})
            } else {
                await controls.start({opacity: 0, transition: {duration: D, ease: "linear"}})
            }
        }
        f()
    }, [selected, forceInstantAnimation])
    return (
        <motion.div
            className={`memory-device-button-container`}
            style={{"--memory-device-button-z-index": UI_Z_INDEX, minHeight: buttonHeight} as CSSProperties}
        >
            <motion.div initial={{opacity: 0}} animate={controls} className="memory-device-button-container-selected"/>
            <motion.img initial={{opacity: 0}} animate={controls} className="memory-device-button-shadow" src={Shadow} alt=""/>
            <div className="memory-device-button-content">
                <div style={{
                    display: "flex",
                    flexDirection: "column",
                }}>
                    <img className="memory-device-button-icon" src={HDDImage} style={{aspectRatio: "1"}} />
                    <img style={{aspectRatio: "8 / 2"}} src={drivePercentageImage}></img>
                </div>
                <div style={{
                        zIndex: UI_Z_INDEX + 1,
                        display: "flex",
                        flexDirection: "column",
                        height: "100%",
                        paddingRight: "2vh",
                        flex: 1,
                    }}
                >
                    <p style={{
                        flex: 1,
                        margin: 0,
                        display: "flex",
                        alignItems: "center"
                    }}>
                        {title}
                    </p>
                    <div style={{ margin: 0, display: "flex", alignItems: "center", justifyContent: "space-between"}}>
                        <p>{formattedFileSize} free</p>
                        <img style={{height: "50%"}} src={MSLogo}></img>
                    </div>
                </div>
            </div>
        </motion.div>
    )
}