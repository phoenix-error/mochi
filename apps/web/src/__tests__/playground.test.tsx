import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Mock mochi toast — vi.hoisted ensures the variable is available when the
// hoisted vi.mock factory runs.
const { mockToast } = vi.hoisted(() => {
  const mockToast = Object.assign(vi.fn(), {
    success: vi.fn(),
    error: vi.fn(),
    warning: vi.fn(),
    info: vi.fn(),
    loading: vi.fn(),
    promise: vi.fn(),
    custom: vi.fn(),
    dismiss: vi.fn(),
  });
  return { mockToast };
});

vi.mock("mochi", () => ({ toast: mockToast }));

// Mock motion/react — render children without animation
vi.mock("motion/react", () => {
  const createMotionComponent = (tag: string) => {
    const Component = ({ children, ...props }: Record<string, unknown>) => {
      const {
        animate,
        initial,
        transition,
        exit,
        whileHover,
        whileTap,
        ...domProps
      } = props;
      const Element = tag as unknown as React.ElementType;
      return <Element {...domProps}>{children}</Element>;
    };
    Component.displayName = `motion.${tag}`;
    return Component;
  };

  return {
    motion: new Proxy(
      {},
      { get: (_target, prop: string) => createMotionComponent(prop) }
    ),
    AnimatePresence: ({ children }: { children: React.ReactNode }) => children,
  };
});

// Must import after mocks
import PlaygroundPage from "../app/(main)/playground/page";

/** Get the presets sidebar (<aside>) */
const getPresets = () => screen.getByRole("complementary");

/** Get the builder card (the section after <aside>) */
const getBuilder = () =>
  screen.getByText("Custom Builder").closest("[class*=rounded-3xl]")!;

/** Click a type button inside the builder by its exact lowercase label */
const clickTypeButton = async (
  user: ReturnType<typeof userEvent.setup>,
  typeName: string
) => {
  const builder = getBuilder();
  const buttons = within(builder).getAllByRole("button");
  const btn = buttons.find((b) => b.textContent?.trim() === typeName);
  if (!btn) {
    throw new Error(`Type button "${typeName}" not found in builder`);
  }
  await user.click(btn);
};

beforeEach(() => {
  vi.clearAllMocks();
});

afterEach(cleanup);

describe("Playground Page", () => {
  describe("rendering", () => {
    it("renders the page header", () => {
      render(<PlaygroundPage />);
      expect(screen.getByText("Try every flavor")).toBeInTheDocument();
      expect(screen.getByText("Custom Builder")).toBeInTheDocument();
    });

    it("renders all preset groups", () => {
      render(<PlaygroundPage />);
      const sidebar = getPresets();
      for (const group of ["Basic", "Status", "Async", "Interactive"]) {
        expect(within(sidebar).getByText(group)).toBeInTheDocument();
      }
    });

    it("renders all preset buttons", () => {
      render(<PlaygroundPage />);
      const sidebar = getPresets();
      const presets = [
        "Default",
        "Description",
        "Success",
        "Error",
        "Warning",
        "Info",
        "Loading",
        "Promise",
        "Action",
        "Cancel",
        "Custom JSX",
      ];
      for (const label of presets) {
        expect(within(sidebar).getByText(label)).toBeInTheDocument();
      }
    });

    it("renders dismiss all button", () => {
      render(<PlaygroundPage />);
      const sidebar = getPresets();
      expect(within(sidebar).getByText("Dismiss All")).toBeInTheDocument();
    });
  });

  describe("presets", () => {
    it("fires default toast", async () => {
      const user = userEvent.setup();
      render(<PlaygroundPage />);
      const sidebar = getPresets();
      await user.click(within(sidebar).getByText("Default"));
      expect(mockToast).toHaveBeenCalledWith("Event has been created");
    });

    it("fires toast with description", async () => {
      const user = userEvent.setup();
      render(<PlaygroundPage />);
      const sidebar = getPresets();
      await user.click(within(sidebar).getByText("Description"));
      expect(mockToast).toHaveBeenCalledWith("Event created", {
        description: "Monday, January 3rd at 6:00 PM",
      });
    });

    it("fires success toast", async () => {
      const user = userEvent.setup();
      render(<PlaygroundPage />);
      const sidebar = getPresets();
      await user.click(within(sidebar).getByText("Success"));
      expect(mockToast.success).toHaveBeenCalledWith(
        "Changes saved successfully"
      );
    });

    it("fires error toast", async () => {
      const user = userEvent.setup();
      render(<PlaygroundPage />);
      const sidebar = getPresets();
      await user.click(within(sidebar).getByText("Error"));
      expect(mockToast.error).toHaveBeenCalledWith(
        "Something went wrong. Please try again."
      );
    });

    it("fires warning toast", async () => {
      const user = userEvent.setup();
      render(<PlaygroundPage />);
      const sidebar = getPresets();
      await user.click(within(sidebar).getByText("Warning"));
      expect(mockToast.warning).toHaveBeenCalledWith(
        "Storage almost full. Please upgrade your plan."
      );
    });

    it("fires info toast", async () => {
      const user = userEvent.setup();
      render(<PlaygroundPage />);
      const sidebar = getPresets();
      await user.click(within(sidebar).getByText("Info"));
      expect(mockToast.info).toHaveBeenCalledWith(
        "New update available. Refresh to see changes."
      );
    });

    it("fires loading toast", async () => {
      const user = userEvent.setup();
      render(<PlaygroundPage />);
      const sidebar = getPresets();
      await user.click(within(sidebar).getByText("Loading"));
      expect(mockToast.loading).toHaveBeenCalledWith("Loading data...");
    });

    it("fires promise toast", async () => {
      const user = userEvent.setup();
      render(<PlaygroundPage />);
      const sidebar = getPresets();
      await user.click(within(sidebar).getByText("Promise"));
      expect(mockToast.promise).toHaveBeenCalledWith(expect.any(Promise), {
        loading: "Fetching data...",
        success: "Data loaded successfully!",
        error: "Failed to fetch data",
      });
    });

    it("fires action toast", async () => {
      const user = userEvent.setup();
      render(<PlaygroundPage />);
      const sidebar = getPresets();
      await user.click(within(sidebar).getByText("Action"));
      expect(mockToast).toHaveBeenCalledWith("File uploaded", {
        action: { label: "Undo", onClick: expect.any(Function) },
      });
    });

    it("fires cancel toast with action and cancel", async () => {
      const user = userEvent.setup();
      render(<PlaygroundPage />);
      const sidebar = getPresets();
      await user.click(within(sidebar).getByText("Cancel"));
      expect(mockToast).toHaveBeenCalledWith("Confirm deletion?", {
        action: { label: "Delete", onClick: expect.any(Function) },
        cancel: { label: "Cancel", onClick: expect.any(Function) },
      });
    });

    it("fires custom JSX toast", async () => {
      const user = userEvent.setup();
      render(<PlaygroundPage />);
      const sidebar = getPresets();
      await user.click(within(sidebar).getByText("Custom JSX"));
      expect(mockToast.custom).toHaveBeenCalledWith(expect.any(Function));
    });

    it("dismisses all toasts", async () => {
      const user = userEvent.setup();
      render(<PlaygroundPage />);
      const sidebar = getPresets();
      await user.click(within(sidebar).getByText("Dismiss All"));
      expect(mockToast.dismiss).toHaveBeenCalled();
    });
  });

  describe("builder — text inputs", () => {
    it("fires toast with custom message", () => {
      render(<PlaygroundPage />);

      const messageInput = screen.getByPlaceholderText("Toast message...");
      fireEvent.change(messageInput, {
        target: { value: "My custom message" },
      });
      fireEvent.click(screen.getByText("Fire Toast"));

      expect(mockToast).toHaveBeenCalledWith(
        "My custom message",
        expect.objectContaining({ duration: 4000, position: "top-right" })
      );
    });

    it("includes description when provided", () => {
      render(<PlaygroundPage />);

      const descInput = screen.getByPlaceholderText("Optional description...");
      fireEvent.change(descInput, { target: { value: "Some details" } });
      fireEvent.click(screen.getByText("Fire Toast"));

      expect(mockToast).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({ description: "Some details" })
      );
    });

    it("omits description when empty", () => {
      render(<PlaygroundPage />);
      fireEvent.click(screen.getByText("Fire Toast"));

      const call = mockToast.mock.calls[0];
      expect(call[1]).not.toHaveProperty("description");
    });

    it("includes action when label provided", () => {
      render(<PlaygroundPage />);

      const actionInput = screen.getByPlaceholderText("e.g. Undo");
      fireEvent.change(actionInput, { target: { value: "Retry" } });
      fireEvent.click(screen.getByText("Fire Toast"));

      expect(mockToast).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          action: { label: "Retry", onClick: expect.any(Function) },
        })
      );
    });

    it("omits action when label is empty", () => {
      render(<PlaygroundPage />);
      fireEvent.click(screen.getByText("Fire Toast"));

      const call = mockToast.mock.calls[0];
      expect(call[1]).not.toHaveProperty("action");
    });
  });

  describe("builder — type selector", () => {
    it("defaults to calling toast() for default type", async () => {
      render(<PlaygroundPage />);
      fireEvent.click(screen.getByText("Fire Toast"));
      expect(mockToast).toHaveBeenCalled();
      expect(mockToast.success).not.toHaveBeenCalled();
    });

    it("calls toast.success when success type selected", async () => {
      const user = userEvent.setup();
      render(<PlaygroundPage />);

      await clickTypeButton(user, "success");
      await user.click(screen.getByText("Fire Toast"));

      expect(mockToast.success).toHaveBeenCalledWith(
        "Hello from Mochi!",
        expect.objectContaining({ duration: 4000 })
      );
    });

    it("calls toast.error when error type selected", async () => {
      const user = userEvent.setup();
      render(<PlaygroundPage />);

      await clickTypeButton(user, "error");
      await user.click(screen.getByText("Fire Toast"));

      expect(mockToast.error).toHaveBeenCalledWith(
        "Hello from Mochi!",
        expect.objectContaining({ duration: 4000 })
      );
    });

    it("calls toast.warning when warning type selected", async () => {
      const user = userEvent.setup();
      render(<PlaygroundPage />);

      await clickTypeButton(user, "warning");
      await user.click(screen.getByText("Fire Toast"));

      expect(mockToast.warning).toHaveBeenCalled();
    });

    it("calls toast.info when info type selected", async () => {
      const user = userEvent.setup();
      render(<PlaygroundPage />);

      await clickTypeButton(user, "info");
      await user.click(screen.getByText("Fire Toast"));

      expect(mockToast.info).toHaveBeenCalled();
    });

    it("calls toast.loading when loading type selected", async () => {
      const user = userEvent.setup();
      render(<PlaygroundPage />);

      await clickTypeButton(user, "loading");
      await user.click(screen.getByText("Fire Toast"));

      expect(mockToast.loading).toHaveBeenCalled();
    });

    it("calls toast.promise when promise type selected", async () => {
      const user = userEvent.setup();
      render(<PlaygroundPage />);

      await clickTypeButton(user, "promise");
      await user.click(screen.getByText("Fire Toast"));

      expect(mockToast.promise).toHaveBeenCalledWith(
        expect.any(Promise),
        expect.objectContaining({
          loading: "Hello from Mochi!",
          duration: 4000,
        })
      );
    });
  });

  describe("builder — duration slider", () => {
    it("displays default duration of 4.0s", () => {
      render(<PlaygroundPage />);
      expect(screen.getByText("Duration — 4.0s")).toBeInTheDocument();
    });

    it("updates duration label when slider changes", () => {
      render(<PlaygroundPage />);
      const slider = screen.getByRole("slider");
      fireEvent.change(slider, { target: { value: "7000" } });
      expect(screen.getByText("Duration — 7.0s")).toBeInTheDocument();
    });

    it("passes updated duration to toast", () => {
      render(<PlaygroundPage />);
      const slider = screen.getByRole("slider");
      fireEvent.change(slider, { target: { value: "2000" } });
      fireEvent.click(screen.getByText("Fire Toast"));

      expect(mockToast).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({ duration: 2000 })
      );
    });
  });

  describe("builder — position picker", () => {
    it("defaults to top-right position", () => {
      render(<PlaygroundPage />);
      fireEvent.click(screen.getByText("Fire Toast"));
      expect(mockToast).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({ position: "top-right" })
      );
    });

    it("changes position when a different position is clicked", async () => {
      const user = userEvent.setup();
      render(<PlaygroundPage />);

      const bottomLeftBtn = screen.getByLabelText("Position: bottom left");
      await user.click(bottomLeftBtn);
      await user.click(screen.getByText("Fire Toast"));

      expect(mockToast).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({ position: "bottom-left" })
      );
    });

    it("renders all six position buttons", () => {
      render(<PlaygroundPage />);
      for (const pos of [
        "top left",
        "top center",
        "top right",
        "bottom left",
        "bottom center",
        "bottom right",
      ]) {
        expect(screen.getByLabelText(`Position: ${pos}`)).toBeInTheDocument();
      }
    });
  });

  describe("builder — toggles", () => {
    it("does not include richColors when off (default)", () => {
      render(<PlaygroundPage />);
      fireEvent.click(screen.getByText("Fire Toast"));

      const call = mockToast.mock.calls[0];
      expect(call[1]).not.toHaveProperty("richColors");
    });

    it("includes richColors: true when toggled on", async () => {
      const user = userEvent.setup();
      render(<PlaygroundPage />);

      await user.click(screen.getByText("Rich Colors"));
      await user.click(screen.getByText("Fire Toast"));

      expect(mockToast).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({ richColors: true })
      );
    });

    it("removes richColors after toggling off again", async () => {
      const user = userEvent.setup();
      render(<PlaygroundPage />);

      // Toggle on then off
      await user.click(screen.getByText("Rich Colors"));
      await user.click(screen.getByText("Rich Colors"));
      await user.click(screen.getByText("Fire Toast"));

      const call = mockToast.mock.calls[0];
      expect(call[1]).not.toHaveProperty("richColors");
    });

    it("does not include closeButton when off (default)", () => {
      render(<PlaygroundPage />);
      fireEvent.click(screen.getByText("Fire Toast"));

      const call = mockToast.mock.calls[0];
      expect(call[1]).not.toHaveProperty("closeButton");
    });

    it("includes closeButton: true when toggled on", async () => {
      const user = userEvent.setup();
      render(<PlaygroundPage />);

      await user.click(screen.getByText("Close Button"));
      await user.click(screen.getByText("Fire Toast"));

      expect(mockToast).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({ closeButton: true })
      );
    });

    it("removes closeButton after toggling off again", async () => {
      const user = userEvent.setup();
      render(<PlaygroundPage />);

      // Toggle on then off
      await user.click(screen.getByText("Close Button"));
      await user.click(screen.getByText("Close Button"));
      await user.click(screen.getByText("Fire Toast"));

      const call = mockToast.mock.calls[0];
      expect(call[1]).not.toHaveProperty("closeButton");
    });
  });

  describe("builder — combined options", () => {
    it("passes all configured options together", async () => {
      const user = userEvent.setup();
      render(<PlaygroundPage />);

      // Set message
      const messageInput = screen.getByPlaceholderText("Toast message...");
      fireEvent.change(messageInput, { target: { value: "Full test" } });

      // Set description
      const descInput = screen.getByPlaceholderText("Optional description...");
      fireEvent.change(descInput, { target: { value: "With all options" } });

      // Set action
      const actionInput = screen.getByPlaceholderText("e.g. Undo");
      fireEvent.change(actionInput, { target: { value: "Confirm" } });

      // Set duration
      const slider = screen.getByRole("slider");
      fireEvent.change(slider, { target: { value: "6000" } });

      // Select error type
      await clickTypeButton(user, "error");

      // Select bottom-center position
      await user.click(screen.getByLabelText("Position: bottom center"));

      // Enable both toggles
      await user.click(screen.getByText("Rich Colors"));
      await user.click(screen.getByText("Close Button"));

      // Fire
      await user.click(screen.getByText("Fire Toast"));

      expect(mockToast.error).toHaveBeenCalledWith("Full test", {
        position: "bottom-center",
        duration: 6000,
        description: "With all options",
        richColors: true,
        closeButton: true,
        action: { label: "Confirm", onClick: expect.any(Function) },
      });
    });
  });
});
