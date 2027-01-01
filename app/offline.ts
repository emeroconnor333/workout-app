export async function setupOffline(report: (message: string) => void) {
  const embedded = window.self !== window.top;
  const unavailable = embedded
    ? "Offline use is unavailable in this preview. Open the app in its own browser tab to try again."
    : "Offline setup failed. Open this site directly over HTTPS in a browser that allows site data, then reload.";
  try {
    if (!("serviceWorker" in navigator)) return report(unavailable);
    const registration = await navigator.serviceWorker.register("/sw.js", {
      updateViaCache: "none",
    });
    const installing = registration.installing;
    if (installing && !registration.active) {
      const check = () => {
        if (installing.state === "redundant")
          report(
            "Offline files couldn’t be saved. Check your connection and available device storage, then reload.",
          );
      };
      installing.addEventListener("statechange", check);
      check();
    }
  } catch (error) {
    console.warn("Service worker registration failed", error);
    report(
      navigator.onLine
        ? unavailable
        : "Offline setup needs a connection. Reopen the app when online.",
    );
  }
}
