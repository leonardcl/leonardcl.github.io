/**
 * Why the webcam didn't start, as a plain sentence with the next step, or
 * null when the reason is unknown (the caller then says what else to check).
 */
export const cameraError = (e: unknown): string | null => {
  const name = e instanceof Error ? e.name : "";
  if (name === "NotAllowedError")
    return "Camera access was refused. Allow the camera for this site in your browser's settings, then press start again.";
  if (name === "SecurityError")
    return "This page isn't allowed to use the camera here. Open it over https in a normal browser tab, then press start again.";
  if (name === "NotFoundError")
    return "No camera was found. Connect one, then press start again.";
  if (name === "OverconstrainedError")
    return "Your camera can't give the 640 × 480 picture this demo asks for. Try another camera.";
  if (name === "NotReadableError")
    return "The camera couldn't be read. Another app may be using it, or the system blocked it. Close other camera apps, then press start again.";
  if (name === "AbortError")
    return "The camera stopped before it started. Press start again.";
  if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia)
    return "This browser can't open a camera on this page. Try a current Chrome, Safari or Firefox.";
  return null;
};
