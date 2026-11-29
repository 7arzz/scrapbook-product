import { useState, useEffect, useCallback, useRef } from "react";
import "./HandwrittenJournal.css";
import { journalData } from "../data/data";
import config from "../config";
import Doodle from "./Doodle";
import AudioPlayer from "./AudioPlayer";

const PageContent = ({ data, pageNumber, isActiveFace, restart }) => {
  const activeClass = isActiveFace ? "active-face" : "";

  if (data.template === "cover" || data.template === "end-cover") {
    const sideClass = data.isBack ? "journal-back back-cover" : "journal-front";
    return (
      <div className={`${sideClass} leather-texture ${data.className || ""} ${activeClass}`}>
        <div className="cover-frame">
          <div className="cover-ornament" aria-hidden="true">
            ✦ <span className="ornament-heart">♥</span> ✦
          </div>
          {data.title && <h2>{data.title}</h2>}
          {data.label && <div className="end-label">{data.label}</div>}
          <div className="cover-divider" aria-hidden="true" />
          {data.showRestart && (
            <button
              type="button"
              className="btn-restart-journal"
              onClick={(e) => {
                e.stopPropagation();
                restart();
              }}
            >
              {data.buttonText || "Restart Memoir"}
            </button>
          )}
          {data.lines?.map((line, idx) => {
            if (line.type === "br") return <br key={idx} />;
            if (line.type === "doodle") {
              return <Doodle key={idx} name={line.name} text={line.text} />;
            }
            if (line.type === "image") {
              return (
                <div
                  key={idx}
                  className={`photo-frame ${line.className || ""}`}
                >
                  <img src={line.src} alt="Decoration" />
                </div>
              );
            }
            return (
              <p key={idx} className={line.className}>
                {line.spans
                  ? line.spans.map((span, sIdx) => (
                      <span key={sIdx} className={span.className}>
                        {span.text}
                      </span>
                    ))
                  : line.text}
              </p>
            );
          })}
          {!data.isBack && (
            <div className="cover-ornament bottom" aria-hidden="true">
              <span className="ornament-heart">♥</span>
            </div>
          )}
          {!data.isBack && (
            <span className="cover-hint">Click or press → to open</span>
          )}
        </div>
      </div>
    );
  }

  if (data.template === "blank") {
    return (
      <div
        className={`${data.isBack ? "journal-back" : "journal-front"} ${activeClass}`}
      ></div>
    );
  }

  if (data.template === "final") {
    const sideClass = data.isBack ? "journal-back back-cover" : "journal-front";
    return (
      <div className={`${sideClass} leather-texture final-page ${activeClass}`}>
        <div className="cover-frame">
          <div className="note-content">
            <p className="handwritten">{data.text}</p>
            <div className="final-doodle">{data.doodle}</div>
          </div>
        </div>
      </div>
    );
  }

  // Default lined paper template
  return (
    <div
      className={`${data.template === "lined" ? "lined-paper" : ""} ${
        data.isBack ? "journal-back" : "journal-front"
      } ${activeClass}`}
    >
      {data.date && <div className="date-line">{data.date}</div>}
      <div className={`note-content ${data.pageClass || ""}`}>
        {data.lines?.map((line, idx) => {
          if (line.type === "br") return <br key={idx} />;
          if (line.type === "doodle") {
            return <Doodle key={idx} name={line.name} text={line.text} />;
          }
          if (line.type === "image") {
            return (
              <div key={idx} className={`photo-frame ${line.className || ""}`}>
                <img src={line.src} alt="Memory" />
              </div>
            );
          }
          return (
            <p key={idx} className={line.className}>
              {line.spans
                ? line.spans.map((span, sIdx) => (
                    <span key={sIdx} className={span.className}>
                      {span.text}
                    </span>
                  ))
                : line.text}
            </p>
          );
        })}
      </div>
      {pageNumber && (
        <span className="page-number">
          {String(pageNumber).padStart(2, "0")}
        </span>
      )}
    </div>
  );
};

const computeBookScale = () => {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const baseBookWidth =
    width < 500 ? config.settings.bookWidthMobile : config.settings.bookWidth;
  const baseBookHeight = baseBookWidth * config.settings.aspectRatio;

  const horizontalMargin = width < 500 ? 16 : 48;
  const verticalReserve = width < 500 ? 130 : 165;

  const requiredWidth = baseBookWidth * 2 + horizontalMargin * 2;
  const availableWidth = Math.max(200, width - horizontalMargin * 2);
  const availableHeight = Math.max(260, height - verticalReserve);

  const widthScale =
    width < requiredWidth ? availableWidth / (baseBookWidth * 2) : 1;
  const heightScale =
    availableHeight < baseBookHeight ? availableHeight / baseBookHeight : 1;

  return Math.min(1, widthScale, heightScale);
};

const HandwrittenJournal = () => {
  const [currentLocation, setCurrentLocation] = useState(1);
  const [isFastFlipping, setIsFastFlipping] = useState(false);
  const [scale, setScale] = useState(computeBookScale);
  const [themeKey, setThemeKey] = useState(config.defaultTheme || "blushAtelier");
  const touchStartX = useRef(null);
  const currentLocationRef = useRef(1);
  const flipTimersRef = useRef([]);

  const numOfPapers = journalData.length;
  const maxLocation = numOfPapers + 1;
  const themes = config.themes || {};
  const activeTheme = themes[themeKey] || config.theme;

  useEffect(() => {
    currentLocationRef.current = currentLocation;
  }, [currentLocation]);

  const clearFlipTimers = useCallback(() => {
    flipTimersRef.current.forEach((id) => clearTimeout(id));
    flipTimersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearFlipTimers();
  }, [clearFlipTimers]);

  useEffect(() => {
    const handleResize = () => setScale(computeBookScale());
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const animateToLocation = useCallback(
    (targetLocation) => {
      clearFlipTimers();
      const clamped = Math.max(1, Math.min(maxLocation, targetLocation));
      const start = currentLocationRef.current;

      if (clamped === start) {
        setIsFastFlipping(false);
        return;
      }

      const distance = Math.abs(clamped - start);
      if (distance === 1) {
        setIsFastFlipping(false);
        setCurrentLocation(clamped);
        return;
      }

      const direction = clamped > start ? 1 : -1;
      const stepDelayMs = 135;
      setIsFastFlipping(true);

      for (let i = 1; i <= distance; i += 1) {
        const nextLoc = start + direction * i;
        const timerId = setTimeout(() => {
          setCurrentLocation(nextLoc);
        }, (i - 1) * stepDelayMs);
        flipTimersRef.current.push(timerId);
      }

      const doneTimer = setTimeout(
        () => {
          setIsFastFlipping(false);
          flipTimersRef.current = [];
        },
        (distance - 1) * stepDelayMs + 480
      );
      flipTimersRef.current.push(doneTimer);
    },
    [clearFlipTimers, maxLocation]
  );

  const goNextPage = useCallback(() => {
    clearFlipTimers();
    setIsFastFlipping(false);
    setCurrentLocation((prev) => (prev < maxLocation ? prev + 1 : prev));
  }, [clearFlipTimers, maxLocation]);

  const goPrevPage = useCallback(() => {
    clearFlipTimers();
    setIsFastFlipping(false);
    setCurrentLocation((prev) => (prev > 1 ? prev - 1 : prev));
  }, [clearFlipTimers]);

  const restart = useCallback(() => {
    animateToLocation(1);
  }, [animateToLocation]);

  const handleBookClick = (e) => {
    if (isFastFlipping) return;

    if (e.target.closest(".btn-restart-journal")) {
      restart();
      return;
    }

    if (e.target.closest(".journal-back")) {
      goPrevPage();
    } else if (e.target.closest(".journal-front")) {
      goNextPage();
    }
  };

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(deltaX) > 45) {
      if (deltaX < 0) goNextPage();
      else goPrevPage();
    }
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "ArrowLeft") goPrevPage();
      if (e.key === "ArrowRight" || e.key === " ") {
        if (e.key === " ") e.preventDefault();
        goNextPage();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goNextPage, goPrevPage]);

  const getPageStyle = (index) => {
    const paperNum = index + 1;
    const isFlipped = currentLocation > paperNum;
    const zIndex = isFlipped ? paperNum : numOfPapers - index;
    const flipDuration = isFastFlipping
      ? 0.46
      : config.settings.flipSpeed || 0.72;

    return {
      zIndex,
      transform: isFlipped ? "rotateY(-180deg)" : "rotateY(0deg)",
      transition: `transform ${flipDuration}s cubic-bezier(0.645, 0.045, 0.355, 1), z-index 0s linear ${(flipDuration / 2).toFixed(2)}s`,
    };
  };

  const finalBookStyle = () => {
    const currentBookWidth =
      window.innerWidth < 500
        ? config.settings.bookWidthMobile
        : config.settings.bookWidth;
    const scaledHalf = (currentBookWidth * scale) / 2;
    let xPx = 0;

    if (currentLocation > 1 && currentLocation < maxLocation) {
      xPx = scaledHalf;
    } else if (currentLocation === maxLocation) {
      xPx = scaledHalf * 2;
    }

    const moveDuration = isFastFlipping
      ? 0.46
      : config.settings.flipSpeed || 0.72;

    return {
      width: `${currentBookWidth}px`,
      height: `${currentBookWidth * config.settings.aspectRatio}px`,
      transform: `translateX(${xPx}px) scale(${scale})`,
      transition: `transform ${moveDuration}s cubic-bezier(0.645, 0.045, 0.355, 1)`,
    };
  };

  const getSpreadLabel = () => {
    if (currentLocation === 1) return "Cover";
    if (currentLocation === maxLocation) return "The End";
    const leftPage = (currentLocation - 1) * 2 - 1;
    const rightPage = leftPage + 1;
    return `Pages ${leftPage} – ${rightPage}`;
  };

  const isOpen = currentLocation > 1 && currentLocation < maxLocation;
  const isEnd = currentLocation === maxLocation;

  return (
    <div
      className="journal-wrapper"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      style={{
        "--leather-bg": activeTheme.leatherColor,
        "--leather-dark": activeTheme.leatherDark || "#450b1f",
        "--leather-text": activeTheme.leatherTextColor,
        "--accent-color": activeTheme.accentColor || "#ffd166",
        "--accent-pop": activeTheme.accentPop || "#ff5c8a",
        "--paper-bg": activeTheme.paperColor,
        "--paper-edge": activeTheme.paperEdge || "#f3dce4",
        "--line-color": activeTheme.lineColor || "rgba(186, 78, 112, 0.13)",
        "--margin-line": activeTheme.marginLine || "rgba(229, 72, 118, 0.24)",
        "--pencil-ink": activeTheme.inkColor,
        "--desk-bg": activeTheme.deskBg,
        "--accent-glow": activeTheme.accentGlow,
        "--ribbon-color": activeTheme.ribbonColor || "#ff4d79",
        "--tape-color": activeTheme.tapeColor || "rgba(255, 198, 112, 0.72)",
      }}
    >
      {/* Subtle Ambient Floating Hearts */}
      <div className="ambient-hearts" aria-hidden="true">
        <span className="float-heart fh-1">♥</span>
        <span className="float-heart fh-2">♡</span>
        <span className="float-heart fh-3">✦</span>
        <span className="float-heart fh-4">♥</span>
        <span className="float-heart fh-5">♡</span>
        <span className="float-heart fh-6">✦</span>
      </div>

      {/* Top Floating Bar */}
      <header className="journal-topbar">
        <div className="topbar-right">
          {Object.keys(themes).length > 1 && (
            <div
              className="theme-switcher"
              role="group"
              aria-label="Book Theme"
            >
              {Object.entries(themes).map(([key, t]) => (
                <button
                  key={key}
                  type="button"
                  className={`theme-swatch ${themeKey === key ? "active" : ""}`}
                  style={{ backgroundColor: t.swatch }}
                  onClick={() => setThemeKey(key)}
                  title={t.name}
                  aria-label={`Switch to ${t.name} theme`}
                />
              ))}
            </div>
          )}
          <AudioPlayer />
        </div>
      </header>

      {/* 3D Book Stage */}
      <main className="journal-stage">
        <div
          className={`journal-book ${isOpen ? "is-open" : ""} ${isEnd ? "is-end" : ""}`}
          style={finalBookStyle()}
          onClick={handleBookClick}
        >
          <div className="bookmark-ribbon" aria-hidden="true" />
          {/* 3D Scrapbook Center Spine Rings (visible when book is open) */}
          <div
            className={`scrapbook-spine-3d ${isOpen ? "visible" : ""}`}
            aria-hidden="true"
          >
            <div className="spine-gutter-channel" />
            {Array.from({ length: 7 }, (_, i) => (
              <div key={i} className="spine-ring-unit">
                <span className="ring-hole left" />
                <span className="ring-hole right" />
                <span className="ring-wire top" />
                <span className="ring-wire bottom" />
                {i === 3 && <span className="ring-center-charm">♥</span>}
              </div>
            ))}
          </div>
          {journalData.map((paper, index) => {
            const frontPageNum = index === 0 ? null : index * 2;
            const backPageNum =
              index === numOfPapers - 1 ? null : index * 2 + 1;
            return (
              <div
                key={paper.id}
                className="journal-paper"
                style={getPageStyle(index)}
              >
                <PageContent
                  data={{ ...paper.front, isBack: false }}
                  pageNumber={frontPageNum}
                  isActiveFace={index === currentLocation - 1}
                  restart={restart}
                />
                <PageContent
                  data={{ ...paper.back, isBack: true }}
                  pageNumber={backPageNum}
                  isActiveFace={index === currentLocation - 2}
                  restart={restart}
                />
              </div>
            );
          })}
        </div>
      </main>

      {/* Bottom Floating Navigation Bar */}
      <nav className="journal-controls" aria-label="Page navigation">
        <button
          type="button"
          className="nav-btn"
          onClick={goPrevPage}
          disabled={currentLocation === 1}
          title="Previous page (←)"
          aria-label="Previous page"
        >
          <i className="fa-solid fa-chevron-left" aria-hidden="true" />
        </button>

        <div className="nav-center">
          <span className="nav-label">{getSpreadLabel()}</span>
          <div className="nav-dots">
            {Array.from({ length: maxLocation }, (_, i) => {
              const loc = i + 1;
              return (
                <button
                  key={loc}
                  type="button"
                  className={`nav-dot ${currentLocation === loc ? "active" : ""}`}
                  onClick={() => animateToLocation(loc)}
                  aria-label={`Go to spread ${loc}`}
                />
              );
            })}
          </div>
        </div>

        <button
          type="button"
          className="nav-btn"
          onClick={goNextPage}
          disabled={currentLocation === maxLocation}
          title="Next page (→)"
          aria-label="Next page"
        >
          <i className="fa-solid fa-chevron-right" aria-hidden="true" />
        </button>
      </nav>
    </div>
  );
};

export default HandwrittenJournal;
