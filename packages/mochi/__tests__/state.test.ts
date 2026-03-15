import { beforeEach, describe, expect, it, vi } from "vitest";

// We need a fresh Observer for each test, so we re-import dynamically
let ToastState: typeof import("../state").ToastState;
let toast: typeof import("../state").toast;

beforeEach(async () => {
  vi.resetModules();
  const mod = await import("../state");
  ToastState = mod.ToastState;
  toast = mod.toast;
});

describe("Observer", () => {
  describe("subscribe", () => {
    it("adds a subscriber and returns an unsubscribe function", () => {
      const subscriber = vi.fn();
      const unsubscribe = ToastState.subscribe(subscriber);

      expect(typeof unsubscribe).toBe("function");
      expect(ToastState.subscribers).toHaveLength(1);

      unsubscribe();
      expect(ToastState.subscribers).toHaveLength(0);
    });

    it("notifies subscribers when a toast is published", () => {
      const subscriber = vi.fn();
      ToastState.subscribe(subscriber);

      ToastState.create({ message: "Hello" });

      expect(subscriber).toHaveBeenCalledTimes(1);
      expect(subscriber).toHaveBeenCalledWith(
        expect.objectContaining({ title: "Hello" })
      );
    });
  });

  describe("create", () => {
    it("creates a toast with auto-incremented id", () => {
      const subscriber = vi.fn();
      ToastState.subscribe(subscriber);

      const id1 = ToastState.create({ message: "First" });
      const id2 = ToastState.create({ message: "Second" });

      expect(id1).not.toBe(id2);
      expect(ToastState.toasts).toHaveLength(2);
    });

    it("uses provided id instead of auto-incrementing", () => {
      const id = ToastState.create({ message: "Test", id: "custom-id" });
      expect(id).toBe("custom-id");
    });

    it("updates existing toast when id matches", () => {
      const subscriber = vi.fn();
      ToastState.subscribe(subscriber);

      ToastState.create({ message: "Original", id: "my-toast" });
      ToastState.create({ message: "Updated", id: "my-toast" });

      expect(ToastState.toasts).toHaveLength(1);
      expect(ToastState.toasts[0]).toMatchObject({ title: "Updated" });
      expect(subscriber).toHaveBeenCalledTimes(2);
    });

    it("sets dismissible to true by default", () => {
      const subscriber = vi.fn();
      ToastState.subscribe(subscriber);

      ToastState.create({ message: "Test" });

      expect(subscriber).toHaveBeenCalledWith(
        expect.objectContaining({ dismissible: true })
      );
    });

    it("respects explicit dismissible: false", () => {
      const subscriber = vi.fn();
      ToastState.subscribe(subscriber);

      ToastState.create({ message: "Test", dismissible: false });

      expect(subscriber).toHaveBeenCalledWith(
        expect.objectContaining({ dismissible: false })
      );
    });
  });

  describe("dismiss", () => {
    it("dismisses a specific toast by id", () => {
      const subscriber = vi.fn();
      ToastState.subscribe(subscriber);

      const id = ToastState.create({ message: "Test" });
      ToastState.dismiss(id);

      // dismiss uses rAF, so we need to wait
      return new Promise<void>((resolve) => {
        requestAnimationFrame(() => {
          expect(subscriber).toHaveBeenCalledWith(
            expect.objectContaining({ id, dismiss: true })
          );
          resolve();
        });
      });
    });

    it("dismisses all toasts when no id is provided", () => {
      const subscriber = vi.fn();
      ToastState.subscribe(subscriber);

      ToastState.create({ message: "First", id: "a" });
      ToastState.create({ message: "Second", id: "b" });

      ToastState.dismiss();

      // dismiss without id doesn't use rAF
      expect(subscriber).toHaveBeenCalledWith(
        expect.objectContaining({ id: "a", dismiss: true })
      );
      expect(subscriber).toHaveBeenCalledWith(
        expect.objectContaining({ id: "b", dismiss: true })
      );
    });

    it("tracks dismissed toasts and clears on re-create", () => {
      ToastState.create({ message: "Test", id: "reuse" });
      ToastState.dismiss("reuse");

      expect(ToastState.dismissedToasts.has("reuse")).toBe(true);

      ToastState.create({ message: "Recreated", id: "reuse" });
      expect(ToastState.dismissedToasts.has("reuse")).toBe(false);
    });
  });

  describe("typed toast methods", () => {
    it("creates a success toast", () => {
      const subscriber = vi.fn();
      ToastState.subscribe(subscriber);

      ToastState.success("Success!");

      expect(subscriber).toHaveBeenCalledWith(
        expect.objectContaining({ title: "Success!", type: "success" })
      );
    });

    it("creates an error toast", () => {
      const subscriber = vi.fn();
      ToastState.subscribe(subscriber);

      ToastState.error("Error!");

      expect(subscriber).toHaveBeenCalledWith(
        expect.objectContaining({ title: "Error!", type: "error" })
      );
    });

    it("creates an info toast", () => {
      const subscriber = vi.fn();
      ToastState.subscribe(subscriber);

      ToastState.info("Info!");

      expect(subscriber).toHaveBeenCalledWith(
        expect.objectContaining({ title: "Info!", type: "info" })
      );
    });

    it("creates a warning toast", () => {
      const subscriber = vi.fn();
      ToastState.subscribe(subscriber);

      ToastState.warning("Warning!");

      expect(subscriber).toHaveBeenCalledWith(
        expect.objectContaining({ title: "Warning!", type: "warning" })
      );
    });

    it("creates a loading toast", () => {
      const subscriber = vi.fn();
      ToastState.subscribe(subscriber);

      ToastState.loading("Loading...");

      expect(subscriber).toHaveBeenCalledWith(
        expect.objectContaining({ title: "Loading...", type: "loading" })
      );
    });

    it("creates a message toast with no type", () => {
      const subscriber = vi.fn();
      ToastState.subscribe(subscriber);

      ToastState.message("Just a message");

      expect(subscriber).toHaveBeenCalledWith(
        expect.objectContaining({ title: "Just a message" })
      );
      expect(subscriber.mock.calls[0][0].type).toBeUndefined();
    });
  });

  describe("getActiveToasts", () => {
    it("returns only non-dismissed toasts", () => {
      ToastState.create({ message: "Active", id: "a" });
      ToastState.create({ message: "Dismissed", id: "b" });
      ToastState.dismiss("b");

      const active = ToastState.getActiveToasts();
      expect(active).toHaveLength(1);
      expect(active[0]).toMatchObject({ id: "a" });
    });

    it("returns empty array when all toasts are dismissed", () => {
      ToastState.create({ message: "One", id: "x" });
      ToastState.dismiss("x");

      expect(ToastState.getActiveToasts()).toHaveLength(0);
    });
  });

  describe("promise", () => {
    it("creates a loading toast and resolves to success", async () => {
      const subscriber = vi.fn();
      ToastState.subscribe(subscriber);

      toast.promise(Promise.resolve("data"), {
        loading: "Loading...",
        success: "Done!",
      });

      // First call should be loading
      expect(subscriber).toHaveBeenCalledWith(
        expect.objectContaining({ type: "loading", title: "Loading..." })
      );

      // Wait for promise to resolve
      await vi.waitFor(() => {
        expect(subscriber).toHaveBeenCalledWith(
          expect.objectContaining({ type: "success", message: "Done!" })
        );
      });
    });

    it("creates a loading toast and resolves to error on rejection", async () => {
      const subscriber = vi.fn();
      ToastState.subscribe(subscriber);

      toast.promise(Promise.reject(new Error("fail")), {
        loading: "Loading...",
        error: "Failed!",
      });

      await vi.waitFor(() => {
        expect(subscriber).toHaveBeenCalledWith(
          expect.objectContaining({ type: "error", message: "Failed!" })
        );
      });
    });

    it("returns unwrap function", () => {
      const result = toast.promise(Promise.resolve("data"), {
        loading: "Loading...",
        success: "Done!",
      });

      expect(result).toHaveProperty("unwrap");
      expect(typeof result?.unwrap).toBe("function");
    });

    it("does nothing when no data is provided", () => {
      const subscriber = vi.fn();
      ToastState.subscribe(subscriber);

      const result = toast.promise(Promise.resolve("data"));
      expect(result).toBeUndefined();
      expect(subscriber).not.toHaveBeenCalled();
    });
  });

  describe("custom", () => {
    it("creates a custom toast with jsx factory", () => {
      const subscriber = vi.fn();
      ToastState.subscribe(subscriber);

      const id = toast.custom((toastId) => null as any);

      expect(subscriber).toHaveBeenCalledTimes(1);
      expect(typeof id).toBe("number");
    });
  });
});

describe("toast function", () => {
  it("creates a toast via the function directly", () => {
    const subscriber = vi.fn();
    ToastState.subscribe(subscriber);

    const id = toast("Hello world");

    expect(typeof id).toBe("number");
    expect(subscriber).toHaveBeenCalledWith(
      expect.objectContaining({ title: "Hello world" })
    );
  });

  it("passes extra data to the toast", () => {
    const subscriber = vi.fn();
    ToastState.subscribe(subscriber);

    toast("Test", { duration: 5000 });

    expect(subscriber).toHaveBeenCalledWith(
      expect.objectContaining({ title: "Test", duration: 5000 })
    );
  });

  it("getHistory returns all toasts", () => {
    toast("One");
    toast("Two");

    expect(toast.getHistory()).toHaveLength(2);
  });

  it("getToasts returns only active toasts", () => {
    toast("Active", { id: "active" });
    toast("Dismissed", { id: "dismissed" });
    toast.dismiss("dismissed");

    const active = toast.getToasts();
    expect(active).toHaveLength(1);
    expect(active[0]).toMatchObject({ id: "active" });
  });
});
