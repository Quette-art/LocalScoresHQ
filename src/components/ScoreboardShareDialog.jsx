import { useEffect, useMemo, useRef, useState } from "react";
import { Download, ImageUp, X } from "lucide-react";
import { makeShareScoreboard, scoreboardShareDate } from "../scoreboardShare.js";
import "./ScoreboardShareDialog.css";

export default function ScoreboardShareDialog({ date, games, onClose }) {
  const dialog = useRef(null);
  const [finalsOnly, setFinalsOnly] = useState(false);
  const [rendered, setRendered] = useState(null);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState("");
  const board = useMemo(() => makeShareScoreboard(games, date, { finalsOnly }), [games, date, finalsOnly]);
  const filename = "LocalScoresHQ-Basketball-" + date + (finalsOnly ? "-Finals" : "") + ".png";
  const current = rendered?.board === board ? rendered : null;

  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    return () => { if (el.open) el.close(); };
  }, []);

  useEffect(() => {
    if (!board.shown) return;
    let active = true;
    let url;
    import("../scoreboardShareGraphic.js").then(({ createScoreboardPng }) =>
      createScoreboardPng(board)
    ).then(blob => {
      if (!active) return;
      url = URL.createObjectURL(blob);
      setRendered({ board, blob, url });
    }).catch(() => { if (active) setError(board); });
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [board]);

  function close() {
    dialog.current?.close();
    onClose();
  }

  function saveImage() {
    if (!current) return;
    const link = document.createElement("a");
    link.href = current.url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setNotice("Image download started.");
  }

  async function shareImage() {
    if (!current) return;
    try {
      const data = { files: [new File([current.blob], filename, { type: "image/png" })] };
      // Reuse the ready PNG so the share sheet opens on the user's tap.
      if (navigator.share && navigator.canShare?.(data)) {
        await navigator.share(data);
        return;
      }
    } catch (err) {
      if (err?.name === "AbortError") return;
    }
    saveImage();
  }

  const dateLabel = scoreboardShareDate(date);

  return (
    <dialog
      ref={dialog}
      className="daily-share-dialog"
      aria-labelledby="daily-share-title"
      onCancel={event => { event.preventDefault(); close(); }}
      onClick={event => { if (event.target === event.currentTarget) close(); }}
    >
      <div className="daily-share-shell">
        <header className="daily-share-head">
          <div>
            <p className="daily-share-kicker">BASKETBALL</p>
            <h2 id="daily-share-title">Share scoreboard</h2>
            <p className="daily-share-date">{dateLabel}</p>
          </div>
          <button type="button" className="daily-share-close" aria-label="Close scoreboard preview" onClick={close} autoFocus>
            <X size={22} aria-hidden="true" />
          </button>
        </header>
        <div className="daily-share-filter" role="group" aria-label="Games in image">
          <button type="button" aria-pressed={!finalsOnly} onClick={() => { setFinalsOnly(false); setNotice(""); }}>
            All games <span>{board.total}</span>
          </button>
          <button type="button" aria-pressed={finalsOnly} onClick={() => { setFinalsOnly(true); setNotice(""); }}>
            Finals only <span>{board.finals}</span>
          </button>
        </div>
        <div className="daily-share-preview" aria-busy={Boolean(board.shown && !current && error !== board)}>
          {current ? (
            <img src={current.url}
              alt={dateLabel + " basketball " + (finalsOnly ? "finals" : "scoreboard") + ", " + board.shown + " games"}
              width={1080} />
          ) : !board.shown ? (
            <p role="status">{finalsOnly ? "No final scores posted for this date yet." : "No varsity games to share for this date."}</p>
          ) : error === board ? (
            <p role="alert">Couldn’t create the image. Close the preview and try again.</p>
          ) : (
            <p role="status">Creating scoreboard image…</p>
          )}
        </div>
        <footer className="daily-share-footer">
          <div className="daily-share-actions">
            <button type="button" className="daily-share-primary" onClick={shareImage} disabled={!current}>
              <ImageUp size={19} aria-hidden="true" /> Share image
            </button>
            <button type="button" onClick={saveImage} disabled={!current}>
              <Download size={19} aria-hidden="true" /> Save PNG
            </button>
          </div>
          <p className="daily-share-help" aria-live="polite">{notice || "Save the PNG to post it on Instagram."}</p>
        </footer>
      </div>
    </dialog>
  );
}
