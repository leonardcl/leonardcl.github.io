/**
 * Why the webcam didn't start, as a plain sentence with the next step, or
 * null when the reason is unknown (the caller then says what else to check).
 */
export const cameraError = (e: unknown): string | null => {
  const name = e instanceof Error ? e.name : "";
  if (name === "NotAllowedError" || name === "SecurityError")
    return "Camera access was refused. Allow the camera for this site in your browser's settings, then press start again.";
  if (name === "NotFoundError" || name === "OverconstrainedError")
    return "No camera was found. Connect one, then press start again.";
  if (name === "NotReadableError")
    return "Another app is using the camera. Close it, then press start again.";
  if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia)
    return "This browser can't open a camera on this page. Try a current Chrome, Safari or Firefox.";
  return null;
};
