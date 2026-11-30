import { eventYear } from "./event-schema.js";
import TimelineEraHeadings from "./TimelineEraHeadings";
import TimelinePersonalEventRow from "./TimelinePersonalEventRow";
import TimelinePublicEventRow from "./TimelinePublicEventRow";

export default function TimelineGroupList({
  timeline,
  toggleStage,
  toggleFrame,
  eventOpen,
  personal,
  customization,
  sharing,
  ui,
}) {
  const grouped = timeline;
  const {
    isEventOpen,
    toggleEvent,
  } = eventOpen;
  const {
    source: personalEventsSource,
    startEditing: startEditingPersonalEvent,
    deleteEvent: deletePersonalEvent,
  } = personal;
  const {
    eventCustomizations,
    editingEventId,
    eventEditDraft,
    updateEventEditDraft,
    deleteAddedEvent,
    startEditingEvent,
    hideEvent,
    saveEditedEvent,
    cancelEditingEvent,
  } = customization;
  const {
    hashtag: HASHTAG,
    baseUrl: SHARE_URL,
  } = sharing;
  const {
    font,
    mono,
    miniBtn,
    gradeBadgeStyle,
    formatEventDate,
    ImportanceBadge,
  } = ui;

  const centuryHeaderStyle = {
    display: "flex",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
    width: "100%",
    boxSizing: "border-box",
    padding: "8px 12px",
    border: "1px solid #c8dfea",
    borderLeft: "3px solid #87b9d2",
    borderRadius: 2,
    background: "#edf7fc",
    color: "#34647d",
    cursor: "pointer",
    textAlign: "left",
    fontFamily: font,
  };

  const collectionHeaderStyle = {
    ...centuryHeaderStyle,
    border: "none",
    borderLeft: "6px solid #8a8f98",
    borderRadius: 8,
    background: "#f1f2f4",
    color: "#8a8f98",
    padding: "8px 14px",
    fontSize: 16,
  };

  return (
    <>
      {grouped.frames.map((frame) => (
        <section key={frame.key}
          data-period-frame={frame.key}
          style={{ marginBottom: 16 }}>
          <button
            type="button"
            onClick={() => toggleFrame(frame.key)}
            aria-expanded={!frame.closed}
            style={
              frame.key === "frame-early"
                ? collectionHeaderStyle
                : centuryHeaderStyle
            }
          >
            <strong style={{ fontSize: frame.key === "frame-early" ? 12 : 15 }}>{frame.label}</strong>
            <span style={{ fontFamily: mono, fontSize: 11.5 }}>
              {frame.from}–{Number.isFinite(frame.to) ? frame.to : ""}
            </span>
            <span style={{ flex: 1 }} />
            <span style={{ fontFamily: mono, fontSize: 11.5 }}>
              {frame.count}件
            </span>
            <span aria-hidden="true">{frame.closed ? "▶" : "▼"}</span>
          </button>
          {!frame.closed && (
            <div style={{
              marginTop: 8,
              marginLeft: 12,
              borderLeft: "1px solid #d7dce2",
              paddingLeft: 8,
            }}>
            {frame.count === 0 && (
              <p style={{ fontSize: 12, color: "#8a8f98" }}>
                該当するイベントはありません
              </p>
            )}
            {frame.groups.map((g) => {
              const stageClosed = g.closed;
              const isCentury =
                frame.key === "frame-early" &&
                g.key.startsWith("frame-early:pre-");
      return (
        <section key={g.key} style={{ marginBottom: 22 }}>
          {!g.direct && (
          <button
            onClick={() => toggleStage(g.key)}
            aria-expanded={!stageClosed}
            style={isCentury
              ? { ...centuryHeaderStyle, marginBottom: 8 }
              : {
              display: "flex", alignItems: "baseline", gap: 10, width: "100%", boxSizing: "border-box",
              borderTop: "none", borderRight: "none", borderBottom: "none",
              borderLeftWidth: 6, borderLeftStyle: "solid", borderLeftColor: g.stage.color,
              background: g.stage.bg, borderRadius: 8,
              padding: "8px 14px", marginBottom: 8,
              cursor: "pointer", textAlign: "left", fontFamily: font,
            }}
          >
            <h2 style={{
              fontSize: isCentury ? 15 : 14,
              fontWeight: isCentury ? 600 : 800,
              margin: 0,
              color: isCentury ? "#34647d" : g.stage.color,
            }}>
              {g.stage.label}
            </h2>
            <span style={{ fontFamily: mono, fontSize: 12, color: "#6b7280" }}>
              {g.rangeFrom != null
                ? `${g.rangeFrom}–${Number.isFinite(g.rangeTo) ? g.rangeTo : ""}`
                : `${eventYear(g.items[0])}–${eventYear(g.items[g.items.length - 1])}`}
            </span>
            <span style={{ flex: 1 }} />
            <span style={{ fontFamily: mono, fontSize: 11.5, color: "#8a8f98" }}>
              {g.items.length}件
            </span>
            <span style={{
              fontSize: 11,
              color: isCentury ? "#34647d" : g.stage.color,
            }} aria-hidden="true">
              {stageClosed ? "▶" : "▼"}
            </span>
          </button>
          )}
          {!stageClosed && (
          <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {g.items.map((ev, i) => {
              const eraHeadings = (
                <TimelineEraHeadings
                  event={ev}
                  previousEvent={
                    i > 0
                      ? g.items[i - 1]
                      : null
                  }
                  mono={mono}
                />
              );

              if (ev.primary === "me") {
                return (
                  <TimelinePersonalEventRow
                    key={ev.id}
                    event={ev}
                    eraHeadings={eraHeadings}
                    stage={g.stage}
                    font={font}
                    mono={mono}
                    gradeLabel={grouped.gradeLabel}
                    isEventOpen={isEventOpen}
                    toggleEvent={toggleEvent}
                    personalEventsSource={
                      personalEventsSource
                    }
                    startEditingPersonalEvent={
                      startEditingPersonalEvent
                    }
                    deletePersonalEvent={
                      deletePersonalEvent
                    }
                    miniBtn={miniBtn}
                    gradeBadgeStyle={
                      gradeBadgeStyle
                    }
                    formatEventDate={
                      formatEventDate
                    }
                  />
                );
              }

              return (
                <TimelinePublicEventRow
                  key={ev.id}
                  event={ev}
                  eraHeadings={eraHeadings}
                  stage={g.stage}
                  font={font}
                  mono={mono}
                  gradeLabel={grouped.gradeLabel}
                  isEventOpen={isEventOpen}
                  toggleEvent={toggleEvent}
                  eventCustomizations={
                    eventCustomizations
                  }
                  editingEventId={
                    editingEventId
                  }
                  eventEditDraft={
                    eventEditDraft
                  }
                  updateEventEditDraft={
                    updateEventEditDraft
                  }
                  deleteAddedEvent={
                    deleteAddedEvent
                  }
                  startEditingEvent={
                    startEditingEvent
                  }
                  hideEvent={hideEvent}
                  saveEditedEvent={
                    saveEditedEvent
                  }
                  cancelEditingEvent={
                    cancelEditingEvent
                  }
                  hashtag={HASHTAG}
                  shareBaseUrl={SHARE_URL}
                  miniBtn={miniBtn}
                  gradeBadgeStyle={
                    gradeBadgeStyle
                  }
                  formatEventDate={
                    formatEventDate
                  }
                  ImportanceBadge={
                    ImportanceBadge
                  }
                />
              );
            })}
          </ul>
          )}
        </section>
      );
            })}
            </div>
          )}
        </section>
      ))}
    </>
  );
}
