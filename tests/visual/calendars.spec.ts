import { readFile } from "node:fs/promises";
import { expect, type Page, test } from "@playwright/test";

const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const headerDates = weekdays
  .map((day) => `<div class="calendar-date">${day}</div>`)
  .join("\n        ");

const largeDates = [
  `<div class="calendar-date"><span class="date-item">1</span></div>`,
  `<div class="calendar-date"><span class="date-item">2</span></div>`,
  `<div class="calendar-date"><span class="date-item">3</span></div>`,
  `<div class="calendar-date"><span class="date-item">4</span></div>`,
  `<div class="calendar-date"><span class="date-item">5</span></div>`,
  `<div class="calendar-date"><span class="date-item">6</span></div>`,
  `<div class="calendar-date"><span class="date-item">7</span></div>`,
  `<div class="calendar-date calendar-range range-start"><span class="date-item">8</span></div>`,
  `<div class="calendar-date calendar-range">
            <div class="calendar-events"><span id="lg-event" class="calendar-event">Event</span></div>
          </div>`,
  `<div class="calendar-date calendar-range range-end"><span class="date-item">10</span></div>`,
  `<div class="calendar-date"><span class="date-item">11</span></div>`,
  `<div class="calendar-date"><span class="date-item">12</span></div>`,
  `<div class="calendar-date"><span class="date-item">13</span></div>`,
  `<div class="calendar-date"><span class="date-item">14</span></div>`,
].join("\n        ");

const fixture = `
  <div id="fixture">
    <div id="calendar" class="calendar">
      <div id="calendar-nav" class="calendar-nav">
        <button id="prev-month" class="btn btn-link" type="button">Prev</button>
        <div class="calendar-title">November 2026</div>
        <button id="next-month" class="btn btn-link" type="button">Next</button>
      </div>
      <div id="calendar-header" class="calendar-header">
        ${headerDates}
      </div>
      <div id="calendar-body" class="calendar-body">
        <div class="calendar-date prev-month"><a id="day-prev" class="date-item" href="#calendars">31</a></div>
        <div class="calendar-date"><a id="day-plain" class="date-item" href="#calendars">1</a></div>
        <div class="calendar-date"><a id="day-today" class="date-item date-today" href="#calendars">2</a></div>
        <div class="calendar-date"><a id="day-active" class="date-item active" href="#calendars">3</a></div>
        <div class="calendar-date"><a id="day-badge" class="date-item badge" href="#calendars">4</a></div>
        <div class="calendar-date"><a id="day-disabled" class="date-item disabled" href="#calendars">5</a></div>
        <div class="calendar-date next-month"><a id="day-next" class="date-item" href="#calendars">1</a></div>
        <div id="range-start-box" class="calendar-date calendar-range range-start"><a id="day-start" class="date-item" href="#calendars">6</a></div>
        <div id="range-box" class="calendar-date calendar-range"><a id="day-range" class="date-item" href="#calendars">7</a></div>
        <div id="range-end-box" class="calendar-date calendar-range range-end"><a id="day-end" class="date-item" href="#calendars">8</a></div>
        <div class="calendar-date"><button id="day-button" class="date-item" type="button">9</button></div>
        <div class="calendar-date"><a id="day-empty" class="date-item" href="#calendars"></a></div>
      </div>
    </div>
    <div id="calendar-lg" class="calendar calendar-lg">
      <div id="lg-body" class="calendar-body">
        ${largeDates}
      </div>
    </div>
  </div>
`;

const fixtureCss = `
  #fixture { background: #fff; display: grid; gap: 12px; padding: 12px; width: 720px; }
  #calendar-title { font-size: 14px; }
`;

let spectraBase: string;

test.beforeAll(async () => {
  spectraBase = await readFile("dist/spectra.css", "utf8");
});

async function render(page: Page, css: string[], additionalCss = "") {
  await page.setContent(
    `<style>${css.join("\n")}\n${fixtureCss}\n${additionalCss}</style>${fixture}`,
  );
}

async function pseudoStyles(
  page: Page,
  selector: string,
  pseudo: "::before" | "::after",
  properties: string[],
) {
  return page.evaluate(
    ({ selector, pseudo, properties }) => {
      const element = document.querySelector(selector);
      if (!element) return { missing: "true" } as Record<string, string>;
      const style = getComputedStyle(element, pseudo);
      return Object.fromEntries(
        properties.map((property) => [property, style[property as never] as string]),
      ) as Record<string, string>;
    },
    { selector, pseudo, properties },
  );
}

test("keeps the calendar grid, ranges, states, and large size", async ({ page }) => {
  await render(page, [spectraBase]);

  await expect(page.locator("#calendar")).toHaveCSS("display", "block");
  await expect(page.locator("#calendar")).toHaveCSS("border-bottom-width", "1px");
  await expect(page.locator("#calendar")).toHaveCSS("border-bottom-color", "rgb(228, 228, 231)");
  await expect(page.locator("#calendar")).toHaveCSS("border-bottom-left-radius", "12px");
  await expect(page.locator("#calendar")).toHaveCSS("min-width", "280px");

  await expect(page.locator("#calendar-nav")).toHaveCSS("display", "flex");
  await expect(page.locator("#calendar-nav")).toHaveCSS("align-items", "center");
  await expect(page.locator("#calendar-nav")).toHaveCSS("padding", "8px");
  await expect(page.locator("#calendar-nav")).toHaveCSS("font-size", "16px");
  await expect(page.locator("#calendar-nav")).toHaveCSS("background-color", "rgb(250, 250, 250)");
  await expect(page.locator("#calendar-nav")).toHaveCSS("border-top-left-radius", "12px");

  await expect(page.locator("#calendar-header")).toHaveCSS("text-align", "center");
  await expect(page.locator("#calendar-header")).toHaveCSS("font-size", "12px");
  await expect(page.locator("#calendar-header")).toHaveCSS("color", "rgb(113, 113, 122)");
  await expect(page.locator("#calendar-header")).toHaveCSS("border-bottom-width", "1px");

  await expect(page.locator("#calendar-body")).toHaveCSS("flex-wrap", "wrap");
  await expect(page.locator("#calendar-body")).toHaveCSS("justify-content", "center");
  await expect(page.locator("#calendar-body")).toHaveCSS("padding", "8px 0px");
  await expect(page.locator("#calendar-body")).toHaveCSS("color", "rgb(9, 9, 11)");

  const columnRatio = await page.evaluate(() => {
    const header = document.querySelector("#calendar-header") as HTMLElement;
    const date = header.querySelector(".calendar-date") as HTMLElement;
    return date.getBoundingClientRect().width / header.getBoundingClientRect().width;
  });
  expect(columnRatio).toBeCloseTo(0.1428, 4);

  await expect(page.locator("#day-plain")).toHaveCSS("width", "32px");
  await expect(page.locator("#day-plain")).toHaveCSS("height", "32px");
  await expect(page.locator("#day-plain")).toHaveCSS("border-bottom-left-radius", "8px");
  await expect(page.locator("#day-plain")).toHaveCSS("border-bottom-width", "1px");
  await expect(page.locator("#day-plain")).toHaveCSS("border-bottom-color", "rgba(0, 0, 0, 0)");
  await expect(page.locator("#day-plain")).toHaveCSS("font-size", "12px");
  await expect(page.locator("#day-plain")).toHaveCSS("line-height", "28px");
  await expect(page.locator("#day-plain")).toHaveCSS("padding", "2px");
  await expect(page.locator("#day-plain")).toHaveCSS("text-align", "center");
  await expect(page.locator("#day-plain")).toHaveCSS("color", "rgb(9, 9, 11)");

  await expect(page.locator("#day-today")).toHaveCSS("border-bottom-color", "rgb(212, 212, 216)");
  await expect(page.locator("#day-today")).toHaveCSS("color", "rgb(24, 24, 27)");

  await expect(page.locator("#day-active")).toHaveCSS("background-color", "rgb(24, 24, 27)");
  await expect(page.locator("#day-active")).toHaveCSS("border-bottom-color", "rgb(9, 9, 11)");
  await expect(page.locator("#day-active")).toHaveCSS("color", "rgb(250, 250, 250)");

  await page.locator("#day-plain").hover();
  await expect(page.locator("#day-plain")).toHaveCSS("background-color", "rgb(244, 244, 245)");
  await expect(page.locator("#day-plain")).toHaveCSS("border-bottom-color", "rgb(228, 228, 231)");
  await expect(page.locator("#day-plain")).toHaveCSS("color", "rgb(24, 24, 27)");
  await page.locator("#day-plain").focus();
  await expect(page.locator("#day-plain")).toHaveCSS(
    "box-shadow",
    "rgba(24, 24, 27, 0.15) 0px 0px 0px 3px",
  );

  await expect(page.locator("#day-disabled")).toHaveCSS("opacity", "0.25");
  await expect(page.locator("#day-disabled")).toHaveCSS("cursor", "default");
  await expect(page.locator("#day-disabled")).toHaveCSS("pointer-events", "none");
  await expect(page.locator("#day-prev")).toHaveCSS("opacity", "0.25");
  await expect(page.locator("#day-next")).toHaveCSS("opacity", "0.25");
  await expect(page.locator("#day-empty")).toHaveCSS("opacity", "1");

  const badge = await pseudoStyles(page, "#day-badge", "::after", [
    "position",
    "top",
    "right",
    "transform",
  ]);
  expect(badge.position).toBe("absolute");
  expect(badge.top).toBe("3px");
  expect(badge.right).toBe("3px");

  const range = await pseudoStyles(page, "#range-box", "::before", [
    "backgroundColor",
    "content",
    "height",
    "left",
    "right",
    "transform",
  ]);
  expect(range.backgroundColor).toBe("rgb(244, 244, 245)");
  expect(range.height).toBe("32px");
  expect(range.left).toBe("0px");
  expect(range.right).toBe("0px");
  expect(range.transform).toBe("matrix(1, 0, 0, 1, 0, -16)");

  const rangeStart = await pseudoStyles(page, "#range-start-box", "::before", ["left", "right"]);
  const rangeEnd = await pseudoStyles(page, "#range-end-box", "::before", ["left", "right"]);
  const rangeGeometry = await page.evaluate(() => {
    const start = document.querySelector("#range-start-box") as HTMLElement;
    const end = document.querySelector("#range-end-box") as HTMLElement;
    return {
      endWidth: end.getBoundingClientRect().width,
      startWidth: start.getBoundingClientRect().width,
    };
  });
  expect(Number.parseFloat(rangeStart.left)).toBeCloseTo(rangeGeometry.startWidth / 2, 0);
  expect(rangeStart.right).toBe("0px");
  expect(rangeEnd.left).toBe("0px");
  expect(Number.parseFloat(rangeEnd.right)).toBeCloseTo(rangeGeometry.endWidth / 2, 0);

  await expect(page.locator("#day-start")).toHaveCSS("background-color", "rgb(24, 24, 27)");
  await expect(page.locator("#day-start")).toHaveCSS("color", "rgb(250, 250, 250)");
  await expect(page.locator("#day-range")).toHaveCSS("color", "rgb(24, 24, 27)");

  await expect(page.locator("#calendar-lg")).toHaveCSS("display", "block");
  await expect(page.locator("#lg-body")).toHaveCSS("padding", "0px");
  await expect(page.locator("#lg-event")).toHaveCSS("display", "block");
  await expect(page.locator("#lg-event")).toHaveCSS("padding", "3px 4px");
  await expect(page.locator("#lg-event")).toHaveCSS("margin-top", "2px");
  await expect(page.locator("#lg-event")).toHaveCSS("font-size", "12px");
  await expect(page.locator("#lg-event")).toHaveCSS("border-bottom-left-radius", "6px");
  await expect(page.locator("#lg-event")).toHaveCSS("text-overflow", "ellipsis");
  await expect(page.locator("#lg-event")).toHaveCSS("white-space", "nowrap");

  const largeLayout = await page.evaluate(() => {
    const dates = [...document.querySelectorAll("#lg-body > .calendar-date")];
    const seventh = dates[6] as HTMLElement;
    const lastRow = dates[13] as HTMLElement;
    const first = dates[0] as HTMLElement;
    const events = document.querySelector("#lg-body .calendar-events") as HTMLElement;
    return {
      firstHeight: first.getBoundingClientRect().height,
      firstBottomBorder: getComputedStyle(first).borderBottomWidth,
      firstRightBorder: getComputedStyle(first).borderRightWidth,
      eventsPadding: getComputedStyle(events).padding,
      eventsStyle: getComputedStyle(events).overflowY,
      lastRowBottomBorder: getComputedStyle(lastRow).borderBottomWidth,
      seventhRightBorder: getComputedStyle(seventh).borderRightWidth,
    };
  });
  expect(largeLayout.firstHeight).toBe(104);
  expect(largeLayout.firstBottomBorder).toBe("1px");
  expect(largeLayout.firstRightBorder).toBe("1px");
  expect(largeLayout.seventhRightBorder).toBe("0px");
  expect(largeLayout.lastRowBottomBorder).toBe("0px");
  expect(largeLayout.eventsPadding).toBe("4px");
  expect(largeLayout.eventsStyle).toBe("auto");

  const largeRange = await page.evaluate(() => {
    const start = document.querySelector("#lg-body .range-start") as HTMLElement;
    const end = document.querySelector("#lg-body .range-end") as HTMLElement;
    const startBefore = getComputedStyle(start, "::before");
    const endBefore = getComputedStyle(end, "::before");
    return {
      endLeft: Number.parseFloat(endBefore.left),
      startBoxWidth: start.getBoundingClientRect().width,
      startHeight: Number.parseFloat(startBefore.top),
      startLeft: Number.parseFloat(startBefore.left),
      startWidth: Number.parseFloat(startBefore.width),
    };
  });
  expect(largeRange.startHeight).toBe(20);
  expect(largeRange.startWidth).toBe(20);
  // `left: auto` resolves against the padding box, so allow the 1px width borders.
  expect(Math.abs(largeRange.startLeft - (largeRange.startBoxWidth - 20))).toBeLessThanOrEqual(2);
  expect(Math.abs(largeRange.endLeft)).toBeLessThanOrEqual(2);
});

test("binds calendar colors, spacing, and sizes to global and nested tokens", async ({ page }) => {
  await render(
    page,
    [spectraBase],
    `
      :root {
        --spectra-border-radius: 7px;
        --spectra-border-width: 2px;
        --spectra-color-background-subtle: rgb(1 2 3);
        --spectra-color-border: rgb(4 5 6);
        --spectra-color-border-dark: rgb(19 20 21);
        --spectra-color-primary-dark: rgb(7 8 9);
        --spectra-color-primary-darker: rgb(10 11 12);
        --spectra-color-secondary: rgb(13 14 15);
        --spectra-color-text: rgb(16 17 18);
        --spectra-color-text-muted: rgb(22 23 24);
        --spectra-font-size-sm: 11px;
        --spectra-space-1: 6px;
        --spectra-space-2: 5px;
      }
      .theme-a {
        --spectra-border-radius: 13px;
        --spectra-border-radius-lg: 15px;
        --spectra-border-width: 3px;
        --spectra-color-background-subtle: rgb(31 32 33);
        --spectra-color-border: rgb(34 35 36);
        --spectra-color-border-dark: rgb(49 50 51);
        --spectra-color-primary-dark: rgb(37 38 39);
        --spectra-color-primary-darker: rgb(40 41 42);
        --spectra-color-secondary: rgb(43 44 45);
        --spectra-color-text: rgb(46 47 48);
        --spectra-color-text-muted: rgb(52 53 54);
        --spectra-font-size-sm: 15px;
        --spectra-space-1: 16px;
        --spectra-space-2: 15px;
      }
    `,
  );

  await expect(page.locator("#calendar")).toHaveCSS("border-bottom-width", "2px");
  await expect(page.locator("#calendar")).toHaveCSS("border-bottom-color", "rgb(4, 5, 6)");
  await expect(page.locator("#calendar")).toHaveCSS("border-bottom-left-radius", "11px");
  await expect(page.locator("#calendar-nav")).toHaveCSS("padding", "5px");
  await expect(page.locator("#calendar-nav")).toHaveCSS("background-color", "rgb(1, 2, 3)");
  await expect(page.locator("#calendar-header")).toHaveCSS("color", "rgb(22, 23, 24)");
  await expect(page.locator("#calendar-header")).toHaveCSS("font-size", "11px");
  await expect(page.locator("#calendar-body")).toHaveCSS("color", "rgb(16, 17, 18)");
  await expect(page.locator("#day-plain")).toHaveCSS("font-size", "11px");
  await expect(page.locator("#day-plain")).toHaveCSS("color", "rgb(16, 17, 18)");
  await expect(page.locator("#day-plain")).toHaveCSS("border-bottom-width", "2px");
  await expect(page.locator("#day-today")).toHaveCSS("border-bottom-color", "rgb(19, 20, 21)");
  await expect(page.locator("#day-active")).toHaveCSS("background-color", "rgb(7, 8, 9)");
  await expect(page.locator("#day-active")).toHaveCSS("border-bottom-color", "rgb(10, 11, 12)");

  const range = await pseudoStyles(page, "#range-box", "::before", ["backgroundColor"]);
  expect(range.backgroundColor).toBe("rgb(13, 14, 15)");

  const datePadding = await page.evaluate(
    () => getComputedStyle(document.querySelector("#day-plain")?.parentElement as Element).padding,
  );
  expect(datePadding).toBe("6px");

  await page.locator("#fixture").evaluate((element) => {
    element.insertAdjacentHTML(
      "beforeend",
      `<div class="theme-a">
        <div id="a-calendar" class="calendar">
          <div id="a-nav" class="calendar-nav">
            <div id="a-header" class="calendar-header"><div class="calendar-date">Sun</div></div>
          </div>
          <div id="a-body" class="calendar-body">
            <div class="calendar-date"><a id="a-day" class="date-item active" href="#calendars">1</a></div>
            <div id="a-range-box" class="calendar-date calendar-range"><a id="a-range" class="date-item" href="#calendars">2</a></div>
          </div>
        </div>
      </div>`,
    );
  });

  await expect(page.locator("#a-calendar")).toHaveCSS("border-bottom-width", "3px");
  await expect(page.locator("#a-calendar")).toHaveCSS("border-bottom-color", "rgb(34, 35, 36)");
  await expect(page.locator("#a-calendar")).toHaveCSS("border-bottom-left-radius", "15px");
  await expect(page.locator("#a-nav")).toHaveCSS("padding", "15px");
  await expect(page.locator("#a-nav")).toHaveCSS("background-color", "rgb(31, 32, 33)");
  await expect(page.locator("#a-header")).toHaveCSS("color", "rgb(52, 53, 54)");
  await expect(page.locator("#a-header")).toHaveCSS("font-size", "15px");
  await expect(page.locator("#a-body")).toHaveCSS("color", "rgb(46, 47, 48)");
  await expect(page.locator("#a-day")).toHaveCSS("background-color", "rgb(37, 38, 39)");
  await expect(page.locator("#a-day")).toHaveCSS("border-bottom-color", "rgb(40, 41, 42)");

  const themedRange = await pseudoStyles(page, "#a-range-box", "::before", ["backgroundColor"]);
  expect(themedRange.backgroundColor).toBe("rgb(43, 44, 45)");
});

test("preserves a later external override", async ({ page }) => {
  await render(
    page,
    [spectraBase],
    `
      .calendar { border-radius: 9px; min-width: 300px; }
      .calendar .calendar-date { padding: 6px; }
      .calendar .calendar-date .date-item { border-radius: 4px; }
      .calendar.calendar-lg .calendar-body .calendar-date { height: 120px; }
      .calendar .calendar-range::before { background: rgb(1 2 3); }
    `,
  );

  await expect(page.locator("#calendar")).toHaveCSS("border-bottom-left-radius", "9px");
  await expect(page.locator("#calendar")).toHaveCSS("min-width", "300px");
  await expect(page.locator("#day-plain")).toHaveCSS("border-bottom-left-radius", "4px");

  const padding = await page.evaluate(
    () => getComputedStyle(document.querySelector("#day-plain")?.parentElement as Element).padding,
  );
  expect(padding).toBe("6px");

  const largeHeight = await page.evaluate(
    () =>
      (document.querySelector("#lg-body > .calendar-date") as HTMLElement).getBoundingClientRect()
        .height,
  );
  expect(largeHeight).toBe(120);

  const range = await pseudoStyles(page, "#range-box", "::before", ["backgroundColor"]);
  expect(range.backgroundColor).toBe("rgb(1, 2, 3)");
});
