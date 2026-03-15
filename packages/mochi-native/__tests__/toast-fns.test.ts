import { beforeEach, describe, expect, it, vi } from "vitest";

const mockAddToast = vi.fn().mockReturnValue(1);
const mockDismissToast = vi.fn().mockReturnValue(1);
const mockWiggleToast = vi.fn();

vi.mock("../toaster", () => ({
  getToastContext: () => ({
    addToast: mockAddToast,
    dismissToast: mockDismissToast,
    wiggleToast: mockWiggleToast,
  }),
}));

import { toast } from "../toast-fns";

describe("toast-fns", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("toast()", () => {
    it("calls addToast with title and info variant", () => {
      toast("Hello");
      expect(mockAddToast).toHaveBeenCalledWith({
        title: "Hello",
        variant: "info",
      });
    });

    it("passes through options", () => {
      toast("Hello", { duration: 5000 });
      expect(mockAddToast).toHaveBeenCalledWith({
        title: "Hello",
        variant: "info",
        duration: 5000,
      });
    });

    it("returns the id from addToast", () => {
      mockAddToast.mockReturnValueOnce(42);
      expect(toast("Hello")).toBe(42);
    });
  });

  describe("toast.success()", () => {
    it("calls addToast with success variant", () => {
      toast.success("Done");
      expect(mockAddToast).toHaveBeenCalledWith({
        title: "Done",
        variant: "success",
      });
    });
  });

  describe("toast.error()", () => {
    it("calls addToast with error variant", () => {
      toast.error("Failed");
      expect(mockAddToast).toHaveBeenCalledWith({
        title: "Failed",
        variant: "error",
      });
    });
  });

  describe("toast.warning()", () => {
    it("calls addToast with warning variant", () => {
      toast.warning("Careful");
      expect(mockAddToast).toHaveBeenCalledWith({
        title: "Careful",
        variant: "warning",
      });
    });
  });

  describe("toast.info()", () => {
    it("calls addToast with info variant", () => {
      toast.info("FYI");
      expect(mockAddToast).toHaveBeenCalledWith({
        title: "FYI",
        variant: "info",
      });
    });
  });

  describe("toast.loading()", () => {
    it("calls addToast with loading variant", () => {
      toast.loading("Loading...");
      expect(mockAddToast).toHaveBeenCalledWith({
        title: "Loading...",
        variant: "loading",
      });
    });
  });

  describe("toast.custom()", () => {
    it("calls addToast with jsx and empty title", () => {
      const jsx = "custom-element" as any;
      toast.custom(jsx);
      expect(mockAddToast).toHaveBeenCalledWith({
        title: "",
        variant: "info",
        jsx: "custom-element",
      });
    });
  });

  describe("toast.dismiss()", () => {
    it("calls dismissToast with an id", () => {
      toast.dismiss(5);
      expect(mockDismissToast).toHaveBeenCalledWith(5);
    });

    it("calls dismissToast without an id to dismiss all", () => {
      toast.dismiss();
      expect(mockDismissToast).toHaveBeenCalledWith(undefined);
    });
  });

  describe("toast.wiggle()", () => {
    it("calls wiggleToast with the id", () => {
      toast.wiggle(10);
      expect(mockWiggleToast).toHaveBeenCalledWith(10);
    });
  });

  describe("toast.promise()", () => {
    it("calls addToast with promise options", () => {
      const promise = Promise.resolve("ok");
      const successFn = (result: any) => `Success: ${result}`;
      const errorFn = (err: unknown) => `Error: ${err}`;

      toast.promise(promise, {
        loading: "Loading...",
        success: successFn,
        error: errorFn,
      });

      expect(mockAddToast).toHaveBeenCalledWith({
        loading: "Loading...",
        success: successFn,
        error: errorFn,
        title: "Loading...",
        variant: "info",
        styles: undefined,
        promiseOptions: {
          loading: "Loading...",
          success: successFn,
          error: errorFn,
          promise,
        },
      });
    });
  });
});
