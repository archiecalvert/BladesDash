import {
    useState,
    useEffect,
    useRef,
    useLayoutEffect,
    useCallback,
    RefObject
} from "react"
import { motion, useAnimationControls } from "motion/react"

import WingDeselected from "../../assets/Blade/blade_left_opaque.png"
import WingSelected from "../../assets/Blade/blade_left_transparent.png"
import WingTransition from "../../assets/Blade/blade_left_blank.png"
import WingMask from "../../assets/Blade/blade_mask.png"

import WingDeselectedFlipped from "../../assets/Blade/blade_left_opaque_flipped.png"
import WingSelectedFlipped from "../../assets/Blade/blade_left_transparent_flipped.png"
import WingMaskFlipped from "../../assets/Blade/blade_mask_flipped.png"

import {
    BLADE_BACKGROUND_SWIPEIN_DURATION,
    BLADE_SLIDER_BACKGROUND_Z_INDEX,
    BLADE_SWIPE_ANIMATION_DURATION,
    BLADE_WHITESPACE_LEFT,
    BLADE_WHITESPACE_RIGHT,
    BLADE_COUNT,
    BLADE_UNHIDE_ANIMATION_DURATION,
    BLADE_UNSTACK_ANIMATION_DURATION,
    MENU_TRANSITION_DURATION
} from "../../utils/constants"

import { sleep } from "../../utils/sleep"
import { fromGlobalStore } from "../../stores/globalStore"

import "./component.css"

interface WingProps {
    title: string,
    index: number,
    color: string
}

export function Wing({
    title = "<placeholder>",
    index,
    color = "#ff0000",
} : WingProps) {
    const controls = useAnimationControls()

    const openPageIndex = fromGlobalStore(state => state.currentPage)
    const backgroundRef = fromGlobalStore(state => state.bladeBackgroundRef)
    const setGlobalRef = fromGlobalStore(state => state.setWing)
    const fullyHideMenus = fromGlobalStore(state => state.fullyHideMenus)
    const setInitialAnimationCompleted = fromGlobalStore(state => state.setInitialAnimationCompleted)

    const [isMiddleTransitionState, setIsMiddleTransitionState] = useState(false)
    const [isLeft, setIsLeft] = useState(index <= openPageIndex)
    const [hasSettled, setHasSettled] = useState(false)

    const selfRef = useRef<HTMLElement | null>(null)
    const [selfElement, setSelfElement] = useState<HTMLElement | null>(null)
    const animationId = useRef<number>(0)
    const previousOpenIndex = useRef<number>(openPageIndex)
    const initialised = useRef(false)

    const savedPosition = useRef<{ x: number; y: number } | null>(null)
    const [isReadyForMenuTransitions, setIsReadyForMenuTransitions] = useState(false)

    const NORMAL_SCALE = 1.0
    const Y_SCALE = 1.25
    const SELECTED_SCALE = 1.1
    
    // ===========================================================================
    // ================================= HELPERS =================================
    // ===========================================================================

    /**
     * Gets the width of the blade element.
     * @returns The width of the blade element.
     */
    function getSelfWidth() {
        return selfRef.current?.offsetWidth ?? 0
    }

    function getTargetScale(settled: boolean = true) {
        return index === openPageIndex && hasSettled
            ? SELECTED_SCALE
            : NORMAL_SCALE
    }

    /**
     * Gets the width of the blade element after scaling.
     * @returns The width of the blade element, scaled.
     */
    function getBladeScaledWidth(scale = getTargetScale()) {
        return getSelfWidth() * scale * Y_SCALE
    }

    function getBackgroundXPosition() {
        if (!backgroundRef || !selfRef.current) return 0

        const backgroundWidth = backgroundRef.getBoundingClientRect().width
        const offset = window.innerWidth * 0.038 / Y_SCALE

        return (
            backgroundWidth -
            offset -
            getBladeScaledWidth() * (1 - BLADE_WHITESPACE_LEFT)
        )
    }

    // Returns the absolute X position of the blade's base.
    function getBaseX(left: boolean) {
        const backgroundX = getBackgroundXPosition()

        return left
            ? backgroundX * 0.85
            : window.innerWidth - backgroundX - getSelfWidth() * 1.23
    }

    function calculateZIndex(left: boolean, current: number) {
        return BLADE_SLIDER_BACKGROUND_Z_INDEX +
            (left ? current : BLADE_COUNT - current)
    }

    const setRefs = useCallback((element: HTMLImageElement | null) => {
        selfRef.current = element
        setSelfElement(element)
        setGlobalRef(index - 1, element)
    }, [index, setGlobalRef])

    function getOffsetPosition(i: number, cur: number) {
        const bladeWidth = getBladeScaledWidth() *
            ((1 - BLADE_WHITESPACE_LEFT) - BLADE_WHITESPACE_RIGHT)

        if (i > cur) {
            const offsetX = (BLADE_COUNT - i) * bladeWidth
            const offsetY = (BLADE_COUNT - cur - i - 2.5) * 4

            return [-offsetX, -offsetY]
        }

        const offsetX = -(i - 2) * bladeWidth - getSelfWidth() * 0.05
        const offsetY = (cur - i - 1) * 10

        if (i == cur) {
            const adjustX = (i / BLADE_COUNT) * (SELECTED_SCALE - 1) * (offsetX * 0.85)
            const adjustY = (i / BLADE_COUNT) * (SELECTED_SCALE - 1) * (offsetY * 10)
            return [-offsetX + adjustX, offsetY - adjustY]
        }

        return [-offsetX, offsetY]
    }

    /** 
     * Returns the final absolute position of the blade.
     * @param index the index which we want to calculate the offset for
     * @param currentOpenPage the currently active page index
     * */ 
    function getTargetPosition(index: number, currentOpenPage: number) {
        const left = index <= currentOpenPage
        const baseX = getBaseX(left)
        const [offsetX, offsetY] = getOffsetPosition(index, currentOpenPage)

        return { x: baseX + offsetX, y: offsetY, left }
    }

    /**
     * Gets the current position of the blade in the DOM. This is
     * used when the animation is interrupted, and can be used to recover.
     */
    function getCurrentPosition() : Record<string, number>{
        if (selfRef?.current === null) {
            return { x: 0, y: 0 }
        }

        const transform = window.getComputedStyle(selfRef.current.parentElement as Element).transform

        const matrix = transform === "none"
            ? new DOMMatrixReadOnly()
            : new DOMMatrixReadOnly(transform)

        return {
            x: matrix.m41,
            y: matrix.m42
        }
    }

    // ===========================================================================
    // ================================ ANIMATIONS ===============================
    // ===========================================================================

    /**
     * Function which sets the wing to its offset position when idle. This does not set the
     * actual page position.
     * @param {number} duration 
     */
    async function animBladesIdlePosition(duration: number = 0.2) {
        const target = getTargetPosition(index, openPageIndex)

        await controls.start({
            x: target.x,
            y: target.y,
            transition: {
                duration,
                ease: "linear"
            }
        })
    }

    /**
    * Updates the blades to move from being stacked ontop of eachother, to set in their default position.
    */
    async function animBladesInitHideUnhide() {
        const left = index <= openPageIndex
        const baseX = getBaseX(left)

        // hide behind blade for now behind the background
        controls.set({
            x: baseX + (index > openPageIndex ? 0.5 : -0.5) * getSelfWidth(),
            zIndex: calculateZIndex(left, index) - BLADE_COUNT * 2,
        })

        // wait for the blade backgrounds to enter and settle
        await sleep(BLADE_BACKGROUND_SWIPEIN_DURATION * 1000)
        // Move into the open position.
        await controls.start({ x: baseX, transition: { duration: BLADE_UNHIDE_ANIMATION_DURATION, ease: "linear" }})
        // set the z order
        controls.set({ zIndex: calculateZIndex(left, index)})
    }

    // ===========================================================================
    // =============================== STATE LOGIC ===============================
    // ===========================================================================

    useLayoutEffect(() => {
        if (backgroundRef == null || selfElement == null) return

        let cancelled = false
        let started = false

        async function initialise() {
            if (backgroundRef == null || selfElement == null) return
            if (started || cancelled) return

            const backgroundBounds = backgroundRef.getBoundingClientRect()
            const selfBounds = selfElement.getBoundingClientRect()

            if (backgroundBounds.width <= 0 ||
                backgroundBounds.height <= 0 ||
                selfBounds.width <= 0 ||
                selfBounds.height <= 0) {
                return
            }

            started = true
            await animBladesInitHideUnhide()

            if (cancelled) return

            await animBladesIdlePosition(BLADE_UNSTACK_ANIMATION_DURATION)

            if (cancelled) return

            initialised.current = true
            setIsReadyForMenuTransitions(true)
            index == openPageIndex ?  animateScale(true, SELECTED_SCALE) : animateScale(true)
            setHasSettled(true)
            setInitialAnimationCompleted()
            
        }

        function handleResize() {
            if (!initialised.current) {
                initialise()
                return
            }
            setIsLeft(index <= openPageIndex)
            animBladesIdlePosition(0)
        }

        const observer = new ResizeObserver(handleResize)

        observer.observe(backgroundRef)
        observer.observe(selfElement)
        window.addEventListener("resize", handleResize)

        initialise()

        const frame = requestAnimationFrame(initialise)

        return () => {
            cancelled = true

            cancelAnimationFrame(frame)
            observer.disconnect()

            window.removeEventListener("resize", handleResize)

            controls.stop()
        }
    }, [backgroundRef, selfElement])

    /**
     * Function which causes the blade to scale based if its selected and has settled
     */
    async function animateScale(settled = true, setOverrideScale: number | undefined = undefined) {
        await controls.start({
            scale: typeof setOverrideScale == "undefined" ? getTargetScale(settled) : setOverrideScale,
            transition: {
                scale: {
                    duration: BLADE_SWIPE_ANIMATION_DURATION,
                    ease: "linear"
                }
            }
        })
    }

    useEffect(() => {
        if (!initialised.current) return

        const id = ++animationId.current

        // Stop the previous animation
        controls.stop()
        const isCancelled = () => animationId.current !== id

        const oldOpen = previousOpenIndex.current
        previousOpenIndex.current = openPageIndex

        const { x: currentX, y: currentY } = getCurrentPosition()

        /**
         * Responsible for animating the blades into their correct positions
         */
        async function transition() {
            setHasSettled(false)
            setIsMiddleTransitionState(false)
            animateScale(false)

            const opening = oldOpen < index && openPageIndex >= index
            const closing = oldOpen >= index && openPageIndex < index

            if (opening || closing) {
                const target = getTargetPosition(index, openPageIndex)

                const newX = target.x
                const newY = target.y

                const distance = newX - currentX

                const x1 = currentX + distance * 0.25
                const x2 = currentX + distance * 0.75

                // Start at position of old animation
                controls.set({
                    x: currentX,
                    y: currentY,
                    zIndex: calculateZIndex(!opening, index)
                })

                // First quarter of the transition.
                await controls.start({x: x1, y: newY, transition: { duration: BLADE_SWIPE_ANIMATION_DURATION / 4, ease: "linear" }})

                if (isCancelled()) return

                setIsMiddleTransitionState(true)

                // Middle half of the transition.
                await controls.start({x: x2,y: newY,transition: { duration: BLADE_SWIPE_ANIMATION_DURATION / 2, ease: "linear" }})

                if (isCancelled()) return

                // prepare its z index
                controls.set({
                    zIndex: calculateZIndex(opening, index)
                })

                setIsLeft(opening)
                setIsMiddleTransitionState(false)

                // Final quarter of the transition.
                await controls.start({ x: newX, y: newY, transition: { duration: BLADE_SWIPE_ANIMATION_DURATION / 4, ease: "linear" }})
                
                if (isCancelled()) return

            } else {
                // Blade does not need to cross the screen.
                await animBladesIdlePosition(BLADE_SWIPE_ANIMATION_DURATION)

                if (isCancelled()) return
            }

            if (isCancelled()) return
            animateScale(true)
            setIsMiddleTransitionState(false)
            setHasSettled(true)
        }

        transition()

        return () => {
            animationId.current++
            controls.stop()
        }

    }, [index, openPageIndex])

    useEffect(() => {
        if (!isReadyForMenuTransitions) return
        let cancelled = false
        async function f() {
            if (fullyHideMenus) {
                // Save the original resting position before hiding.
                const target = getTargetPosition(index, openPageIndex)
                savedPosition.current = { x: target.x, y: target.y }
                // Hide the wing.
                await controls.start({
                    x: index <= openPageIndex
                        ? -getSelfWidth() * 1.5
                        : window.innerWidth + getSelfWidth() * 1.5,

                    transition: {
                        duration: MENU_TRANSITION_DURATION * 0.78,
                        ease: "linear"
                    }
                })

            } else {
                // Restore the original position.
                const target = savedPosition.current
                    ?? getTargetPosition(index, openPageIndex)
                await controls.start({
                    x: target.x,
                    y: target.y,
                    zIndex: calculateZIndex(index <= openPageIndex, index),
                    transition: {
                        duration: MENU_TRANSITION_DURATION * 0.78,
                        ease: "linear"
                    }
                })
                savedPosition.current = null
            }
        }
        f()
        return () => {
            cancelled = true
            controls.stop()
        }

    }, [fullyHideMenus, isReadyForMenuTransitions])

    return (
        <motion.div
            className="blade-wing"
            style={{
                left: 0,
                top: 0,
                transformOrigin: !isLeft ? "left center" : "right center",
                filter: index === openPageIndex
                    ? "drop-shadow(-6px -2px 5px rgba(40,40,40,0.6)) drop-shadow(6px -2px 1px rgba(40,40,40,0.8))"
                    : "drop-shadow(-6px -2px 5px rgba(40,40,40,0.6)) drop-shadow(6px -2px 5px rgba(40,40,40,0.6))",
                }}
            animate={controls}
            initial={{scaleY: NORMAL_SCALE, scaleX: NORMAL_SCALE * Y_SCALE}}
        >
            <img
                ref={setRefs}
                className="blade-wing-image"
                id={`blade-wing-image-${index}`}
                src={
                    isMiddleTransitionState
                        ? WingTransition
                        : index === openPageIndex
                            ? (isLeft ? WingSelected : WingSelectedFlipped)
                            : (isLeft ? WingDeselected : WingDeselectedFlipped)
                }
                style={
                    !isMiddleTransitionState
                        ? {
                            background: index === openPageIndex
                                ? color
                                : "rgb(205, 205, 205)",

                            maskImage: isLeft
                                ? `url(${WingMask})`
                                : `url(${WingMaskFlipped})`,
                            maskRepeat: "no-repeat",
                            maskPosition: "center",
                            maskSize: "100% 100%",

                            WebkitMaskImage: isLeft
                                ? `url(${WingMask})`
                                : `url(${WingMaskFlipped})`,
                            WebkitMaskRepeat: "no-repeat",
                            WebkitMaskPosition: "center",
                            WebkitMaskSize: "100% 100%",
                        }
                        : {}
                }
            />

            <div className="blade-wing-title-anchor">
                {!isMiddleTransitionState && (
                    <p
                        style={!isLeft ? { transform: `rotate(90deg) translateY(2.3vh) scaleY(0.8)`,} : {} }
                        className="blade-wing-title"
                    >
                        {title}
                    </p>
                )}
            </div>
        </motion.div>
    )
}
