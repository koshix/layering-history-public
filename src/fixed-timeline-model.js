import { eventYear } from "./event-schema.js";
import { FIXED_PERIOD_FRAMES } from "./timeline-eras.js";


// 人生段階はイベントの有無とは独立して生成する。
function buildLifePeriodGroups(groups, life, adultPeriods) {
  const result = groups.filter(
    (group) => group.key.startsWith("pre-")
  );

  const events = groups.flatMap(
    (group) => group.items
  );

  const add = (stage, from, to, key, adultPeriod = null) => {
    if (from > to || !Number.isFinite(from)) return;

    result.push({
      key,
      stage,
      adultPeriod,
      rangeFrom: from,
      rangeTo: to,
      items: events.filter((event) => {
        const year = eventYear(event);
        return year >= from && year <= to;
      }),
    });
  };

  for (const stage of life.stages) {
    if (stage.key === "pre") continue;

    if (stage.key !== "adult") {
      add(stage, stage.from, stage.to, stage.key);
      continue;
    }

    let cursor = stage.from;

    for (const period of adultPeriods) {
      if (cursor < period.start) {
        add(
          stage, cursor, period.start - 1,
          `adult:${cursor}`
        );
      }

      add(
        { ...stage, label: period.label },
        period.start,
        period.end ?? Infinity,
        `adult-period:${period.start}:${period.end ?? "open"}`,
        period
      );

      cursor = period.end === null
        ? Infinity
        : period.end + 1;
    }

    if (Number.isFinite(cursor)) {
      add(stage, cursor, stage.to, `adult:${cursor}`);
    }
  }

  return result;
}

export function buildFixedTimelineVisibility({
  groups,
  birthConfigured,
  life,
  adultPeriods = [],
  currentYear = new Date().getFullYear(),
  closedStages,
  searchText = "",
}) {
  const searchActive = searchText.trim().length > 0;

  const periodGroups = birthConfigured
    ? buildLifePeriodGroups(groups, life, adultPeriods)
    : groups;


  const frames = FIXED_PERIOD_FRAMES.map((frame) => {
    const closed = closedStages.has(frame.key);
    const children = [];

    for (const group of periodGroups) {
      const items = group.items.filter((event) => {
        const year = eventYear(event);
        return year >= frame.from &&
          year <= frame.to &&
          (!birthConfigured || year <= currentYear);
      });

      const hasRange = group.rangeFrom != null;
      const from = hasRange
        ? Math.max(frame.from, group.rangeFrom)
        : items.length ? eventYear(items[0]) : Infinity;
      const to = hasRange
        ? Math.min(
            frame.to,
            group.rangeTo,
            birthConfigured ? currentYear : Infinity
          )
        : items.length ? eventYear(items.at(-1)) : -Infinity;

      if (!items.length && from > to) continue;

      const key = `${frame.key}:${group.key}`;
      const stage = {
        ...group.stage,
        label:
          birthConfigured &&
          frame.key !== "frame-early" &&
          group.key.startsWith("pre-")
            ? "出生前"
            : group.stage.label,
      };

      children.push({
        ...group,
        key,
        stage,
        rangeFrom: from,
        rangeTo: to,
        items,
        closed: closed || (
          !searchActive && closedStages.has(key)
        ),
      });
    }

    if (
      birthConfigured &&
      frame.key === "frame-21-first" &&
      currentYear < frame.to
    ) {
      const from = Math.max(frame.from, currentYear + 1);

      children.push({
        key: `${frame.key}:unreached`,
        stage: {
          key: "unreached",
          label: "未到期",
          color: "#8a8f98",
          bg: "#f1f2f4",
        },
        adultPeriod: null,
        rangeFrom: from,
        rangeTo: frame.to,
        items: groups.flatMap((group) =>
          group.items.filter((event) => {
            const year = eventYear(event);
            return year >= from && year <= frame.to;
          })
        ),
        closed: closed ||
          closedStages.has(`${frame.key}:unreached`),
      });
    }

    const direct =
      (!birthConfigured && frame.key !== "frame-early") ||
      frame.from > 2050;

    const childGroups = direct
      ? [{
          key: `${frame.key}:events`,
          stage: {
            key: "pre",
            label: frame.label,
            color: "#8a8f98",
            bg: "#f1f2f4",
          },
          rangeFrom: frame.from,
          rangeTo: frame.to,
          items: frame.from > 2050
            ? groups.flatMap((group) =>
                group.items.filter((event) => {
                  const year = eventYear(event);
                  return year >= frame.from && year <= frame.to;
                })
              )
            : children.flatMap((group) => group.items),
          direct: true,
          closed,
        }]
      : children;

    return {
      ...frame,
      closed,
      groups: childGroups,
      count: childGroups.reduce(
        (n, group) => n + group.items.length, 0
      ),
    };
  });

  const allGroups = frames.flatMap((frame) => frame.groups);
  const visibleItems = allGroups
    .filter((group) => !group.closed)
    .flatMap((group) => group.items);

  return {
    frames,
    groups: allGroups,
    visibleItems,
    filtered: allGroups.reduce(
      (n, group) => n + group.items.length, 0
    ),
    shown: visibleItems.filter(
      (event) => event.primary !== "me"
    ).length,
    myShown: visibleItems.filter(
      (event) => event.primary === "me"
    ).length,
    allStageKeys: [
      ...frames.map((frame) => frame.key),
      ...allGroups
        .filter((group) => !group.direct)
        .map((group) => group.key),
    ],
  };
}
