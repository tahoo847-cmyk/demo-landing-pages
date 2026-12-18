// Shared state for the Section 08 meeting-room canvas (frameloop="demand").
// GSAP writes these values; the canvas reads them each rendered frame.
export const roomMotion = {
  t: 0, // camera path progress 0..1 (entrance → final composition)
  light: 0, // interior lighting reveal 0..1
  settle: 0, // 1 = final stillness (ambient motion fades)
  mx: 0, // pointer -1..1 (offset only, never drives the path)
  my: 0,
  visible: false, // section on screen (render gate)
  reduced: false,
}

let invalidateFn = null
export const setRoomInvalidate = (fn) => (invalidateFn = fn)
export const renderRoom = () => roomMotion.visible && invalidateFn && invalidateFn()
