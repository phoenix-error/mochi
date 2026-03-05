import { toast } from "mochi";

export type ToastType =
  | "success"
  | "error"
  | "warning"
  | "info"
  | "action"
  | "promise"
  | "loading"
  | "description"
  | "dismiss";

export interface ToastButton {
  label: string;
  type: ToastType;
}

export const HOMEPAGE_BUTTONS: ToastButton[] = [
  { label: "Success", type: "success" },
  { label: "Error", type: "error" },
  { label: "Warning", type: "warning" },
  { label: "Info", type: "info" },
  { label: "Action", type: "action" },
  { label: "Promise", type: "promise" },
  { label: "Description", type: "description" },
];

export const fireToast = (type: ToastType) => {
  switch (type) {
    case "success":
      toast.success("Changes saved successfully");
      break;
    case "error":
      toast.error("Something went wrong. Please try again.");
      break;
    case "warning":
      toast.warning("Storage almost full. Please upgrade your plan.");
      break;
    case "info":
      toast.info("New update available. Please refresh the page.");
      break;
    case "action":
      toast("File uploaded", {
        action: {
          label: "Share",
          onClick: () => toast.success("Link copied!"),
        },
      });
      break;
    case "promise":
      toast.promise(
        new Promise<string>((resolve) =>
          setTimeout(() => resolve("Done"), 2500)
        ),
        {
          loading: "Loading...",
          success: "Data fetched!",
          error: "Failed to fetch",
        }
      );
      break;
    case "loading":
      toast.loading("Loading data...");
      break;
    case "description":
      toast("Event created", {
        description: "Monday, January 3rd at 6:00 PM",
      });
      break;
    case "dismiss":
      toast.dismiss();
      break;
  }
};
