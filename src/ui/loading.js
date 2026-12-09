export function createLoadingUI(element) {
  if (!element) {
    throw new Error("The loading screen element was not found.");
  }

  const message = element.querySelector("[data-loading-message]");
  const progress = element.querySelector("progress");

  if (!message || !progress) {
    throw new Error("The loading screen is missing its message or progress bar.");
  }

  return {
    show() {
      element.hidden = false;
      element.dataset.state = "loading";
      progress.hidden = false;
      progress.value = 0;
      message.textContent = "Loading scene assets...";
    },
    update({ loaded, total }) {
      progress.max = total;
      progress.value = loaded;
      message.textContent = `Loading scene assets (${loaded}/${total})...`;
    },
    hide() {
      element.hidden = true;
    },
    showError(error) {
      element.hidden = false;
      element.dataset.state = "error";
      progress.hidden = true;
      message.textContent = `Unable to load the scene: ${
        error instanceof Error ? error.message : String(error)
      }`;
    },
  };
}
