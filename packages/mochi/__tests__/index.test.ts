import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { useMochi } from "../index";
import { ToastState, toast } from "../state";

describe("useMochi", () => {
  beforeEach(() => {
    // Clear all toasts and subscribers between tests
    ToastState.toasts = [];
    ToastState.subscribers = [];
    ToastState.dismissedToasts.clear();
  });

  it("adds a toast to the active toasts array", async () => {
    const { result } = renderHook(() => useMochi());

    expect(result.current.toasts).toHaveLength(0);

    act(() => {
      toast("Hello");
    });

    await waitFor(() => {
      expect(result.current.toasts).toHaveLength(1);
      expect(result.current.toasts[0].title).toBe("Hello");
    });
  });

  it("removes a toast on dismiss", async () => {
    const { result } = renderHook(() => useMochi());

    let toastId: string | number;
    act(() => {
      toastId = toast("To dismiss");
    });

    await waitFor(() => {
      expect(result.current.toasts).toHaveLength(1);
    });

    act(() => {
      toast.dismiss(toastId);
    });

    await waitFor(() => {
      expect(result.current.toasts).toHaveLength(0);
    });
  });

  it("updates an existing toast by id", async () => {
    const { result } = renderHook(() => useMochi());

    act(() => {
      toast("Original", { id: "update-me" });
    });

    await waitFor(() => {
      expect(result.current.toasts).toHaveLength(1);
    });

    act(() => {
      toast("Updated", { id: "update-me" });
    });

    await waitFor(() => {
      expect(result.current.toasts).toHaveLength(1);
      expect(result.current.toasts[0].title).toBe("Updated");
    });
  });
});
