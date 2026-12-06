import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Download, ImageUp, X } from "lucide-react";
import { makeShareScoreboard, makeScoreboardSlides, openScoreboardPhotoShare, scoreboardShareDate,
  SCOREBOARD_SLIDE_WIDTH, SCOREBOARD_SLIDE_HEIGHT } from "../scoreboardShare.js";
import "./ScoreboardShareDialog.css";

export default function ScoreboardShareDialog({ date, games, onClose }) {
  const dialog = useRef(null);
  const preview = useRef(null);
  const [finalsOnly, setFinalsOnly] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const [rendered, setRendered] = useState(null);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState("");
  const board = useMemo(() => makeShareScoreboard(games, date, { finalsOnly }), [games, date, finalsOnly]);
  const slides = useMemo(() => makeScoreboardSlides(board), [board]);
  const index = Math.min(activeSlide, Math.max(0, slides.length - 1));
  const slide = slides[index];
  const multiple = slides.length > 1;
  const suffix = multiple ? "-Slide-" + String(index + 1).padStart(2, "0") : "";
  const filename = "LocalScoresHQ-Basketball-" + date + (finalsOnly ? "-Finals" : "") + suffix + ".jpg";
  const current = rendered?.slide === slide ? rendered : null;

  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    return () => { if (el.open) el.close(); };
  }, []);

  useEffect(() => {
    if (!slide) return;
    if (preview.current) preview.current.scrollTop = 0;
    let active = true;
    let url;
    import("../scoreboardShareGraphic.js").then(({ createScoreboardJpeg }) =>
      createScoreboardJpeg(slide)
    ).then(blob => {
      if (!active) return;
      url = URL.createObjectURL(blob);
      setRendered({ slide, blob, url });
    }).catch(() => { if (active) setError(slide); });
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [slide]);

  function close() {
    dialog.current?.close();
    onClose();
  }

  function selectFilter(value) {
    setFinalsOnly(value);
    setActiveSlide(0);
    setNotice("");
  }

  function moveSlide(offset) {
    setActiveSlide(index + offset);
    setNotice("");
  }

  function downloadImage() {
    if (!current) return;
    const link = document.createElement("a");
    link.href = current.url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setNotice(multiple ? `Slide ${index + 1} download started.` : "Image download started.");
  }

  async function saveToPhotos() {
    if (!current) return;
    const fallback = "No Save Image option? Touch and hold the picture, or download the JPG and use Share → Save Image in Files.";
    setNotice("Choose Save Image in your iPhone’s share sheet to add it to Photos.");
    try {
      const file = new File([current.blob], filename, { type: "image/jpeg" });
      // Pass the already-rendered image during the original tap.
      if (await openScoreboardPhotoShare(file)) return;
    } catch (err) {
      if (err?.name === "AbortError") return;
    }
    setNotice(fallback);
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
            <h2 id="daily-share-title">Daily Wrap</h2>
            <p className="daily-share-date">{dateLabel}</p>
          </div>
          <button type="button" className="daily-share-close" aria-label="Close Daily Wrap" onClick={close} autoFocus>
            <X size={22} aria-hidden="true" />
          </button>
        </header>
        <div className="daily-share-filter" role="group" aria-label="Games in image">
          <button type="button" aria-pressed={!finalsOnly} onClick={() => selectFilter(false)}>
            All games <span>{board.total}</span>
          </button>
          <button type="button" aria-pressed={finalsOnly} onClick={() => selectFilter(true)}>
            Finals only <span>{board.finals}</span>
          </button>
        </div>
        {multiple && (
          <nav className="daily-share-pages" aria-label="Scoreboard slides">
            <button type="button" aria-label="Previous slide" onClick={() => moveSlide(-1)} disabled={!index}>
              <ChevronLeft size={20} aria-hidden="true" />
            </button>
            <span aria-live="polite">Slide {index + 1} of {slides.length}</span>
            <button type="button" aria-label="Next slide" onClick={() => moveSlide(1)} disabled={index === slides.length - 1}>
              <ChevronRight size={20} aria-hidden="true" />
            </button>
          </nav>
        )}
        <div ref={preview} className="daily-share-preview" aria-busy={Boolean(slide && !current && error !== slide)}>
          {current ? (
            <img src={current.url}
              alt={dateLabel + " basketball " + (finalsOnly ? "finals" : "scoreboard") +
                (multiple ? `, slide ${index + 1} of ${slides.length}` : "") +
                `, ${slide.shown} ${slide.shown === 1 ? "game" : "games"}`}
              width={SCOREBOARD_SLIDE_WIDTH} height={SCOREBOARD_SLIDE_HEIGHT} />
          ) : !board.shown ? (
            <p role="status">{finalsOnly ? "No final scores posted for this date yet." : "No varsity games to share for this date."}</p>
          ) : error === slide ? (
            <p role="alert">Couldn’t create the image. Close the preview and try again.</p>
          ) : (
            <p role="status">Creating scoreboard image…</p>
          )}
        </div>
        <footer className="daily-share-footer">
          <div className="daily-share-actions">
            <button type="button" className="daily-share-primary" onClick={saveToPhotos} disabled={!current}>
              <ImageUp size={19} aria-hidden="true" /> Save to Photos
            </button>
            <button type="button" onClick={downloadImage} disabled={!current}>
              <Download size={19} aria-hidden="true" /> Download JPG
            </button>
          </div>
          <p className="daily-share-help" aria-live="polite">{notice || (multiple ? "On iPhone, choose Save Image for each slide. Post the slides together as a carousel." : "On iPhone, choose Save Image in the share sheet. 4:5 portrait.")}</p>
        </footer>
      </div>
    </dialog>
  );
}
