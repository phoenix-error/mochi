import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useIsDocumentHidden } from "../hooks";

describe("useIsDocumentHidden", () => {
  it("defaults to false when document.hidden is undefined", () => {
    const original = document.hidden;
    Object.defineProperty(document, "hidden", {
      value: undefined,
      writable: true,
      configurable: true,
    });

    try {
      const { result } = renderHook(() => useIsDocumentHidden());
      expect(result.current).toBe(false);
    } finally {
      Object.defineProperty(document, "hidden", {
        value: original,
        writable: true,
        configurable: true,
      });
    }
  });

  it("returns the initial document.hidden value", () => {
    const { result } = renderHook(() => useIsDocumentHidden());
    expect(result.current).toBe(document.hidden);
  });

  it("updates when visibilitychange fires", () => {
    const { result } = renderHook(() => useIsDocumentHidden());

    act(() => {
      Object.defineProperty(document, "hidden", {
        value: true,
        writable: true,
        configurable: true,
      });
      document.dispatchEvent(new Event("visibilitychange"));
    });

    expect(result.current).toBe(true);

    act(() => {
      Object.defineProperty(document, "hidden", {
        value: false,
        writable: true,
        configurable: true,
      });
      document.dispatchEvent(new Event("visibilitychange"));
    });

    expect(result.current).toBe(false);
  });

  it("cleans up event listener on unmount", () => {
    const addSpy = vi.spyOn(document, "addEventListener");
    const removeSpy = vi.spyOn(document, "removeEventListener");

    const { unmount } = renderHook(() => useIsDocumentHidden());

    expect(addSpy).toHaveBeenCalledWith(
      "visibilitychange",
      expect.any(Function)
    );

    unmount();

    expect(removeSpy).toHaveBeenCalledWith(
      "visibilitychange",
      expect.any(Function)
    );

    addSpy.mockRestore();
    removeSpy.mockRestore();
  });
});
