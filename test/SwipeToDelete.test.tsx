// @vitest-environment jsdom
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import SwipeToDelete from "../src";

const WIDTH = 300;

beforeEach(() => {
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({ width: WIDTH } as DOMRect);
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

const setup = (props: Partial<React.ComponentProps<typeof SwipeToDelete>> = {}) => {
  const onDelete = vi.fn();
  const utils = render(
    <SwipeToDelete onDelete={onDelete} {...props}>
      <span>item</span>
    </SwipeToDelete>
  );
  // re-render once so the container width (read from the ref) is known
  utils.rerender(
    <SwipeToDelete onDelete={onDelete} {...props}>
      <span>item</span>
    </SwipeToDelete>
  );
  const root = utils.container.querySelector(".rstdi") as HTMLDivElement;
  const content = utils.container.querySelector(".content") as HTMLDivElement;
  const cssVar = (name: string) => root.style.getPropertyValue(name);
  const swipe = (from: number, to: number) => {
    fireEvent.mouseDown(content, { clientX: from });
    act(() => {
      window.dispatchEvent(new MouseEvent("mousemove", { clientX: to }));
    });
    act(() => {
      window.dispatchEvent(new MouseEvent("mouseup"));
    });
  };
  return { ...utils, onDelete, root, cssVar, swipe };
};

describe("SwipeToDelete", () => {
  it("can be imported as default and named export", async () => {
    const mod = await import("../src");
    expect(typeof mod.default).toBe("function");
    expect(mod.SwipeToDelete).toBe(mod.default);
  });

  it("LTR: swiping left opens the delete button on the right", () => {
    const { cssVar, swipe } = setup();
    swipe(200, 100);
    expect(cssVar("--rstdiTranslate")).toBe("-75px");
    expect(cssVar("--rstdiButtonLeft")).toBe(`${WIDTH - 75}px`);
  });

  it("LTR: swiping right does nothing", () => {
    const { cssVar, swipe } = setup();
    swipe(100, 200);
    expect(cssVar("--rstdiTranslate")).toBe("0px");
  });

  it("RTL: swiping right opens the delete button on the left", () => {
    const { cssVar, swipe } = setup({ rtl: true });
    swipe(100, 200);
    expect(cssVar("--rstdiTranslate")).toBe("75px");
    expect(cssVar("--rstdiButtonLeft")).toBe("0px");
  });

  it("RTL: swiping left does nothing", () => {
    const { cssVar, swipe } = setup({ rtl: true });
    swipe(200, 100);
    expect(cssVar("--rstdiTranslate")).toBe("0px");
  });

  it.each([false, true])("rtl=%s: swiping past the threshold deletes the item", (rtl: boolean) => {
    vi.useFakeTimers();
    const { cssVar, swipe, onDelete } = setup({ rtl });
    if (rtl) swipe(10, 290);
    else swipe(290, 10);
    expect(cssVar("--rstdiTranslate")).toBe(`${rtl ? WIDTH : -WIDTH}px`);
    act(() => {
      vi.runAllTimers();
    });
    expect(onDelete).toHaveBeenCalledTimes(1);
  });

  it("showDeleteAction=false: a short swipe closes back", () => {
    const { cssVar, swipe } = setup({ showDeleteAction: false });
    swipe(200, 100);
    expect(cssVar("--rstdiTranslate")).toBe("0px");
  });

  it("disabled: swiping does nothing", () => {
    const { cssVar, swipe } = setup({ disabled: true });
    swipe(200, 100);
    expect(cssVar("--rstdiTranslate")).toBe("0px");
  });
});
