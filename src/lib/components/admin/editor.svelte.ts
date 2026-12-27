import { beforeNavigate } from "$app/navigation";
import type { SubmitFunction } from "$app/forms";
import type { Status } from "#lib/types.ts";

/**
 * Tracks an editor's saves: sends the current value as JSON with the form,
 * reports problems, and warns before unsaved changes are lost.
 */
export function createEditor(current: () => { status: Status }, setStatus: (s: Status) => void) {
  let saved = $state(JSON.stringify(current()));
  let saving = $state(false);
  let message = $state("");
  let failed = $state(false);
  const dirty = $derived(JSON.stringify(current()) !== saved);

  beforeNavigate((navigation) => {
    if (!dirty || saving) return;
    // Closing the tab shows the browser's own warning.
    if (navigation.willUnload || !confirm("Leave without saving your changes?")) {
      navigation.cancel();
    }
  });

  const submit: SubmitFunction = ({ formData, submitter, action, cancel }) => {
    if (saving) return cancel();
    const deleting = action.searchParams.has("/delete");
    const status = (submitter?.getAttribute("value") as Status | null) || current().status;
    const sent = { ...current(), status };
    formData.set("data", JSON.stringify(sent));
    saving = true;
    message = "";
    return async ({ result, update }) => {
      failed = result.type === "failure" || result.type === "error";
      if (failed) {
        message =
          (result.type === "failure" && (result.data?.message as string)) ||
          "Your changes couldn't be saved. Try again.";
      } else if (!deleting) {
        // Anything typed while saving still counts as unsaved.
        setStatus(status);
        saved = JSON.stringify(sent);
        message = "Saved";
      }
      // An error is reported above: showing the error page would lose the changes.
      if (result.type !== "error") await update({ reset: false });
      saving = false;
    };
  };

  return {
    submit,
    get dirty() {
      return dirty;
    },
    get saving() {
      return saving;
    },
    get failed() {
      return failed;
    },
    /** What to tell the owner about the last save. */
    get message() {
      if (saving) return "Saving…";
      if (failed) return message;
      return dirty ? "Unsaved changes" : message;
    },
  };
}
