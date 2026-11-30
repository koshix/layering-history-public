import { useState } from "react";
import { defaultClosedPeriodFrames } from "./timeline-eras.js";

export function normalizeSavedSubFilters(value) {
  if (!Array.isArray(value)) {
    return [];
  }

  return [
    ...new Set(
      value.map((item) =>
        item === "war" || item === "revolution"
          ? "unrest"
          : item
      )
    ),
  ];
}

export function normalizeSavedClosedStages(value) {
  const closed = new Set(
    Array.isArray(value) ? value : []
  );

  const oldHistoricalKeys = [];
  for (let century = 16; century <= 19; century++) {
    oldHistoricalKeys.push(
      `pre-${century}-first`,
      `pre-${century}-second`
    );
  }

  const allOldHistoricalClosed =
    oldHistoricalKeys.every((key) => closed.has(key));

  for (let century = 16; century <= 18; century++) {
    const first = `pre-${century}-first`;
    const second = `pre-${century}-second`;

    if (closed.has(first) && closed.has(second)) {
      closed.add(`pre-${century}-century`);
    }

    closed.delete(first);
    closed.delete(second);
  }

  if (allOldHistoricalClosed) {
    for (let century = 11; century <= 15; century++) {
      closed.add(`pre-${century}-century`);
    }
  }

  return closed;
}

export default function useDisplaySettings({
  saved = {},
  mainCategories = [],
} = {}) {
  // 大分類フィルタ。true が入っているカテゴリーだけを非表示にする
  const [catOff, setCatOff] = useState(
    saved.catOff ?? {}
  );
  // 「作品」のうちSFタグを持つ項目だけに絞る補助フィルタ
  const [sfOnly, setSfOnly] = useState(
    saved.sfOnly ?? false
  );
  // 分類ボタンを主分類だけで判定するか、副分類も含めて判定するか。
  const [categoryMatchMode, setCategoryMatchMode] =
    useState(
      saved.categoryMatchMode === "related"
        ? "related"
        : "primary"
    );

  // subsを使った主分類横断フィルタ。
  // 空配列なら絞込みなし、複数選択時はOR。
  const [subFilters, setSubFilters] = useState(
    () => normalizeSavedSubFilters(saved.subFilters)
  );

  const catOn = (key) =>
    catOff[key] !== true;

  const toggleCat = (key) =>
    setCatOff((previous) => ({
      ...previous,
      [key]: !previous[key],
    }));

  const toggleSfOnly = () => {
    setSfOnly((previous) => !previous);
    setCatOff((previous) => ({
      ...previous,
      work: false,
    }));
  };

  const toggleSubFilter = (key) => {
    setSubFilters((previous) =>
      previous.includes(key)
        ? previous.filter((item) => item !== key)
        : [...previous, key]
    );
  };

  const setAllCats = (on) => {
    setCatOff(
      on
        ? {}
        : Object.fromEntries(
            mainCategories.map((key) => [
              key,
              true,
            ])
          )
    );
    if (on) {
      setSfOnly(false);
      setSubFilters([]);
    }
  };

  // 公開イベントの表示量。3=重要、2=標準、1=全部
  const [importanceMin, setImportanceMin] = useState(
    saved.importanceMin ?? 1
  );
  const setImportanceLevel = (level) => {
    setImportanceMin(Number(level));
  };

  // 畳んでいる期間(帯)のキー。
  // 旧版からの移行時は固定期間枠の標準状態を採用する。
  const [closedStages, setClosedStages] = useState(
    () => saved.fixedPeriodFramesInitialized === true
      ? normalizeSavedClosedStages(saved.closed)
      : new Set(defaultClosedPeriodFrames())
  );
  const toggleStage = (key) =>
    setClosedStages((previous) => {
      const next = new Set(previous);
      next.has(key)
        ? next.delete(key)
        : next.add(key);
      return next;
    });

  const expandAllStages = () => {
    setClosedStages(new Set());
  };

  const collapseStages = (keys) => {
    setClosedStages(new Set(keys));
  };

  // 生年や進学・就職年の入力欄。必要なときだけ開く。
  const [setupOpen, setSetupOpen] = useState(
    saved.setupOpen ?? false
  );
  const openSetup = () => {
    setSetupOpen(true);
  };

  const toggleSetup = () => {
    setSetupOpen((previous) => !previous);
  };

  const closeSetup = () => {
    setSetupOpen(false);
  };

  // 自分史の編集欄も、必要なときだけ開く。
  const [personalHistoryOpen, setPersonalHistoryOpen] =
    useState(saved.personalHistoryOpen ?? false);

  const openPersonalHistory = () => {
    setPersonalHistoryOpen(true);
  };

  const closePersonalHistory = () => {
    setPersonalHistoryOpen(false);
  };

  const togglePersonalHistory = () => {
    setPersonalHistoryOpen((previous) => !previous);
  };

  return {
    catOff,
    sfOnly,
    subFilters,
    categoryMatchMode,
    setCategoryMatchMode,
    catOn,
    toggleCat,
    toggleSfOnly,
    toggleSubFilter,
    setAllCats,
    importanceMin,
    setImportanceLevel,
    closedStages,
    toggleStage,
    expandAllStages,
    collapseStages,
    setupOpen,
    openSetup,
    toggleSetup,
    closeSetup,
    personalHistoryOpen,
    openPersonalHistory,
    closePersonalHistory,
    togglePersonalHistory,
  };
}
