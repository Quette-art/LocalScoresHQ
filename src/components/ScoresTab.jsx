import { ImageUp } from "lucide-react";
import ScoreboardShareDialog from "./ScoreboardShareDialog.jsx";
import { resultValue } from "../dashboardUtils.js";
import React, { useEffect, useMemo, useState } from "react";
import {
  doc,
  setDoc,
  collection,
  addDoc,
} from "firebase/firestore";
import { db } from "../firebase";
import { sendAdminGamePush } from "../notifications";
import { gameMatchesRegion } from "../data/teamRegions";
import TeamMascot from "./TeamMascot";
import { selectScoreboardDate } from "../scoreboardDate.js";
import "./ScoresTab.css";

function TeamAutocomplete({
  placeholder,
  value,
  onChange,
  allTeams,
  style,
}) {
  const [showSuggestions, setShowSuggestions] = useState(false);

  const suggestions = useMemo(() => {
    if (!value.trim()) return [];

    return allTeams
      .filter(
        (team) =>
          team.toLowerCase().includes(value.toLowerCase()) &&
          team.toLowerCase() !== value.toLowerCase()
      )
      .slice(0, 6);
  }, [value, allTeams]);

  return (
    <div style={{ position: "relative" }}>
      <input
        placeholder={placeholder}
        value={value}
        onChange={(event) => {
          onChange(event.target.value);
          setShowSuggestions(true);
        }}
        onBlur={() =>
          setTimeout(() => setShowSuggestions(false), 150)
        }
        onFocus={() => setShowSuggestions(true)}
        style={style}
      />

      {showSuggestions && suggestions.length > 0 && (
        <div
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            right: 0,
            background: "#ffffff",
            border: "1px solid #E5E7EB",
            borderRadius: "10px",
            zIndex: 9999,
            overflow: "hidden",
            marginTop: "4px",
          }}
        >
          {suggestions.map((team) => (
            <button
              key={team}
              type="button"
              onMouseDown={() => {
                onChange(team);
                setShowSuggestions(false);
              }}
              style={{
                width: "100%",
                padding: "10px 14px",
                background: "transparent",
                border: "none",
                borderBottom: "1px solid #E5E7EB",
                color: "#0f172a",
                fontSize: "14px",
                fontWeight: 600,
                textAlign: "left",
                cursor: "pointer",
                fontFamily: "inherit",
              }}
              onMouseEnter={(event) => {
                event.target.style.background = "#1e293b";
              }}
              onMouseLeave={(event) => {
                event.target.style.background = "transparent";
              }}
            >
              {team}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ScoresTab({
  games = [],
  selectedSport,
  openTeamRoute,
  openGameDetails,
  isAdmin,
}) {
  const [shareSelection, setShareSelection] = useState("");
  const [requestedDate, setRequestedDate] = useState("");
  const [divisionFilter, setDivisionFilter] = useState("ALL");
  const [regionFilter, setRegionFilter] = useState("ALL");
  const [clock, setClock] = useState(() => Date.now());

  useEffect(() => {
    const updateClock = () => setClock(Date.now());
    const timer = window.setInterval(updateClock, 60_000);
    document.addEventListener("visibilitychange", updateClock);
    window.addEventListener("focus", updateClock);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", updateClock);
      window.removeEventListener("focus", updateClock);
    };
  }, []);

  useEffect(() => {
    setRequestedDate("");
    setDivisionFilter("ALL");
    setShareSelection("");
  }, [selectedSport, regionFilter]);
  const [selectedGame, setSelectedGame] = useState(null);
  const [team1Score, setTeam1Score] = useState("");
  const [team2Score, setTeam2Score] = useState("");
  const [showAddGame, setShowAddGame] = useState(false);
  const [editGame, setEditGame] = useState(null);
  const [saving, setSaving] = useState(false);

  const [newGame, setNewGame] = useState({
    team1: "",
    team2: "",
    score1: "",
    score2: "",
    date: "",
    time: "",
    location: "",
    division: "",
    sport: selectedSport || "Soccer",
  });

  const favoriteTeams = useMemo(() => {
    return (
      JSON.parse(localStorage.getItem("favoriteTeams")) || []
    );
  }, []);

  const sportGames = useMemo(() => {
    return games.filter(
      (game) => game.sport === selectedSport && game.date && (
        selectedSport !== "Basketball" ||
        (!/\b(?:JV|Junior Varsity)\b/i.test(`${game.division || ""} ${game.ageGroup || ""}`) &&
          game.team1 && game.team2 &&
          game.team1 !== "Opponent TBD" && game.team2 !== "Opponent TBD")
      )
    );
  }, [games, selectedSport]);

  const regionGames = useMemo(() => {
    if (selectedSport !== "Football") return sportGames;

    return sportGames.filter((game) =>
      gameMatchesRegion(game, regionFilter)
    );
  }, [sportGames, selectedSport, regionFilter]);

  const allTeamNames = useMemo(() => {
    const names = new Set();

    regionGames.forEach((game) => {
      if (game.team1) names.add(game.team1);
      if (game.team2) names.add(game.team2);
    });

    return [...names].sort();
  }, [regionGames]);

  const allDivisions = useMemo(() => {
    return [
      ...new Set(
        regionGames.map(
          (game) => game.division || "Unknown"
        )
      ),
    ].sort();
  }, [regionGames]);

  const divisionGames = useMemo(() => {
    if (selectedSport !== "Basketball" || divisionFilter === "ALL") return regionGames;
    return regionGames.filter((game) => game.division === divisionFilter);
  }, [regionGames, selectedSport, divisionFilter]);

  const uniqueDates = useMemo(() => {
    return [
      ...new Set(divisionGames.map((game) => game.date)),
    ].sort();
  }, [divisionGames]);

  const defaultDate = useMemo(
    () => selectScoreboardDate(uniqueDates, new Date(clock)),
    [uniqueDates, clock]
  );

  const selectedDate = uniqueDates.includes(requestedDate) ? requestedDate : defaultDate;

  useEffect(() => {
    setNewGame((previousGame) => ({
      ...previousGame,
      date: selectedDate,
      sport: selectedSport,
    }));
  }, [selectedDate, selectedSport]);

  const filteredGames = useMemo(() => {
    const gamesForDate = divisionGames.filter((game) => game.date === selectedDate);

    return gamesForDate.sort(
      (gameA, gameB) => {
        const gameAFavoriteCount =
          (favoriteTeams.includes(
            `${gameA.team1}-${gameA.division}`
          )
            ? 1
            : 0) +
          (favoriteTeams.includes(
            `${gameA.team2}-${gameA.division}`
          )
            ? 1
            : 0);

        const gameBFavoriteCount =
          (favoriteTeams.includes(
            `${gameB.team1}-${gameB.division}`
          )
            ? 1
            : 0) +
          (favoriteTeams.includes(
            `${gameB.team2}-${gameB.division}`
          )
            ? 1
            : 0);

        if (
          gameBFavoriteCount !==
          gameAFavoriteCount
        ) {
          return (
            gameBFavoriteCount -
            gameAFavoriteCount
          );
        }

        return (
          new Date(
            `${gameA.date} ${gameA.time}`
          ) -
          new Date(
            `${gameB.date} ${gameB.time}`
          )
        );
      }
    );
  }, [
    divisionGames,
    selectedDate,
    favoriteTeams,
  ]);

  const getAgeGroup = (game) => {
    if (game.ageGroup) return game.ageGroup;

    if (game.division) {
      return game.division.split(" / ")[0];
    }

    return "Unknown";
  };

  const openTeamProfile = (game, teamName) => {
    if (!openTeamRoute) return;

    openTeamRoute({
      teamName,
      division: game.division || "Unknown",
      ageGroup: getAgeGroup(game),
      sport: game.sport || selectedSport,
    });
  };

  const openScoreModal = (game) => {
    setSelectedGame(game);
    setTeam1Score(game.score1 ?? "");
    setTeam2Score(game.score2 ?? "");
  };

  const closeScoreModal = () => {
    setSelectedGame(null);
    setTeam1Score("");
    setTeam2Score("");
  };

  const saveScore = async () => {
    if (!selectedGame) return;

    if (
      team1Score === "" ||
      team2Score === ""
    ) {
      alert("Please enter both scores.");
      return;
    }

    try {
      const updatedGame = {
        ...selectedGame,
        score1: Number(team1Score),
        score2: Number(team2Score),
      };

      await setDoc(
        doc(db, "scores", selectedGame.id),
        {
          ...updatedGame,
          gameId: selectedGame.id,
        },
        { merge: true }
      );

      void sendAdminGamePush("score", updatedGame);

      closeScoreModal();
      alert("Score Saved");
    } catch (error) {
      console.error(error);
      alert("Failed to save score");
    }
  };

  const saveNewGame = async () => {
    if (
      !newGame.team1 ||
      !newGame.team2 ||
      !newGame.date ||
      !newGame.division
    ) {
      alert(
        "Please fill in Team 1, Team 2, Date and Division at minimum."
      );
      return;
    }

    setSaving(true);

    try {
      const addedGame = {
        team1: newGame.team1.trim(),
        team2: newGame.team2.trim(),
        score1:
          newGame.score1 !== ""
            ? Number(newGame.score1)
            : null,
        score2:
          newGame.score2 !== ""
            ? Number(newGame.score2)
            : null,
        date: newGame.date,
        time: newGame.time || "TBD",
        location:
          newGame.location.trim() || "TBD",
        division: newGame.division.trim(),
        sport:
          newGame.sport || selectedSport,
        ageGroup:
          newGame.division.split(" / ")[0] ||
          "Unknown",
      };

      const gameRef = await addDoc(collection(db, "games"), {
        ...addedGame,
        createdAt: new Date().toISOString(),
      });

      void sendAdminGamePush("added", {
        id: gameRef.id,
        ...addedGame,
      });

      setShowAddGame(false);

      setNewGame({
        team1: "",
        team2: "",
        score1: "",
        score2: "",
        date: selectedDate,
        time: "",
        location: "",
        division: "",
        sport: selectedSport,
      });

      alert("Game added!");
    } catch (error) {
      console.error(error);
      alert("Failed to add game");
    }

    setSaving(false);
  };

  const openEditGame = (game) => {
    setEditGame({
      id: game.id,
      team1: game.team1 || "",
      team2: game.team2 || "",
      score1: game.score1 ?? "",
      score2: game.score2 ?? "",
      date: game.date || "",
      time: game.time || "",
      location: game.location || "",
      division: game.division || "",
      sport: game.sport || selectedSport,
    });
  };

  const saveEditGame = async () => {
    if (
      !editGame.team1 ||
      !editGame.team2 ||
      !editGame.date ||
      !editGame.division
    ) {
      alert(
        "Please fill in Team 1, Team 2, Date and Division at minimum."
      );
      return;
    }

    setSaving(true);

    try {
      const beforeGame = games.find((game) => game.id === editGame.id) || null;
      const updatedGame = {
        id: editGame.id,
        team1: editGame.team1.trim(),
        team2: editGame.team2.trim(),
        score1:
          editGame.score1 !== ""
            ? Number(editGame.score1)
            : null,
        score2:
          editGame.score2 !== ""
            ? Number(editGame.score2)
            : null,
        date: editGame.date,
        time: editGame.time || "TBD",
        location:
          editGame.location.trim() || "TBD",
        division: editGame.division.trim(),
        sport:
          editGame.sport || selectedSport,
        ageGroup:
          editGame.division.split(" / ")[0] ||
          "Unknown",
      };

      await setDoc(
        doc(db, "games", editGame.id),
        {
          ...updatedGame,
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );

      void sendAdminGamePush("edited", updatedGame, beforeGame);

      setEditGame(null);
      alert("Game updated!");
    } catch (error) {
      console.error(error);
      alert("Failed to update game");
    }

    setSaving(false);
  };

  const updateGameStatus = async (
    game,
    status
  ) => {
    const label =
      status === "cancelled"
        ? "CANCELLED"
        : "POSTPONED";

    if (
      !window.confirm(
        `Mark this game as ${label}?`
      )
    ) {
      return;
    }

    try {
      await setDoc(
        doc(db, "gameStatus", game.id),
        {
          status,
          gameId: game.id,
        },
        { merge: true }
      );

      void sendAdminGamePush("status", {
        ...game,
        status,
      });

      alert(`Game marked as ${label}`);
    } catch (error) {
      console.error(error);
      alert("Failed to update status");
    }
  };

  const deleteGame = async (game) => {
    if (
      !window.confirm(
        "Delete this game permanently? This cannot be undone."
      )
    ) {
      return;
    }

    try {
      const { deleteDoc } = await import(
        "firebase/firestore"
      );

      await deleteDoc(
        doc(db, "games", game.id)
      );

      void sendAdminGamePush("removed", game);

      alert("Game deleted");
    } catch (error) {
      console.error(error);

      alert(
        "Failed to delete game. Note: only Firebase-added games can be deleted."
      );
    }
  };

  if (
    ![
      "Soccer",
      "Football",
      "Basketball",
    ].includes(selectedSport)
  ) {
    return (
      <div className="scores-tab">
        <div className="comingSoonPage">
          <h1>
            {selectedSport.toUpperCase()}
          </h1>
          <p>Coming Soon</p>
        </div>
      </div>
    );
  }

  return (
    <div className="scores-tab">
      <div className="scores-header">
        <h2>
          {selectedSport.toUpperCase()}
        </h2>
      </div>

      {selectedSport === "Football" && (
        <div
          className="scores-region-filter"
          role="group"
          aria-label="Filter football games by area"
        >
          {[
            { value: "ALL", label: "All Games" },
            { value: "DC", label: "D.C." },
            { value: "MD", label: "Maryland" },
          ].map((region) => {
            const active = regionFilter === region.value;

            return (
              <button
                key={region.value}
                type="button"
                className={`scores-region-btn ${active ? "active" : ""}`}
                aria-pressed={active}
                onClick={() => {
                  setRegionFilter(region.value);
                  setDivisionFilter("ALL");
                }}
              >
                {region.label}
              </button>
            );
          })}
        </div>
      )}

      {selectedSport === "Basketball" && filteredGames.length > 0 && (
        <div className="daily-share-bar">
          <span className="daily-share-bar-label">
            Scores for {new Date(selectedDate + "T12:00:00Z").toLocaleDateString("en-US", {
              month: "short", day: "numeric", timeZone: "UTC",
            })}
          </span>
          <button
            type="button"
            className="daily-share-trigger"
            aria-haspopup="dialog"
            onClick={() => setShareSelection(selectedDate + "|" + divisionFilter)}
          >
            <ImageUp size={17} aria-hidden="true" /> Daily Wrap
          </button>
          {shareSelection === selectedDate + "|" + divisionFilter && (
            <ScoreboardShareDialog
              date={selectedDate}
              games={filteredGames}
              onClose={() => setShareSelection("")}
            />
          )}
        </div>
      )}

      {selectedSport === "Basketball" && (
        <div className="scores-region-filter scores-basketball-filter" role="group" aria-label="Filter basketball by division">
          {["ALL", "Boys Varsity", "Girls Varsity"].map((division) => (
            <button
              key={division}
              type="button"
              className={`scores-region-btn ${divisionFilter === division ? "active" : ""}`}
              aria-pressed={divisionFilter === division}
              onClick={() => setDivisionFilter(division)}
            >
              {division === "ALL" ? "All Games" : division}
            </button>
          ))}
        </div>
      )}

      <div className="date-scroll">
        {uniqueDates.map((date) => (
          <button
            key={date}
            className={`date-btn ${
              selectedDate === date
                ? "active"
                : ""
            }`}
            onClick={() => setRequestedDate(date)}
          >
            {new Date(
              date + "T00:00:00"
            ).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
            })}
          </button>
        ))}
      </div>


      {isAdmin && (
        <div
          style={{
            padding: "0 16px 12px",
          }}
        >
          <button
            onClick={() =>
              setShowAddGame(
                !showAddGame
              )
            }
            style={{
              width: "100%",
              padding: "12px",
              borderRadius: "10px",
              border:
                "1px dashed #1d64d8",
              background: "transparent",
              color: "#1d64d8",
              fontWeight: 800,
              fontSize: "14px",
              cursor: "pointer",
            }}
          >
            {showAddGame
              ? "✕ Cancel"
              : "+ Add Game"}
          </button>

          {showAddGame && (
            <div
              style={{
                marginTop: "12px",
                background: "#ffffff",
                border:
                  "1px solid #E5E7EB",
                borderRadius: "14px",
                padding: "16px",
                display: "flex",
                flexDirection: "column",
                gap: "10px",
              }}
            >
              <p
                style={{
                  margin: 0,
                  color: "#94a3b8",
                  fontSize: "12px",
                  fontWeight: 700,
                  textTransform:
                    "uppercase",
                  letterSpacing: "0.5px",
                }}
              >
                New Game
              </p>

              <TeamAutocomplete
                placeholder="Team 1 *"
                value={newGame.team1}
                onChange={(value) =>
                  setNewGame({
                    ...newGame,
                    team1: value,
                  })
                }
                allTeams={allTeamNames}
                style={inputStyle}
              />

              <TeamAutocomplete
                placeholder="Team 2 *"
                value={newGame.team2}
                onChange={(value) =>
                  setNewGame({
                    ...newGame,
                    team2: value,
                  })
                }
                allTeams={allTeamNames}
                style={inputStyle}
              />

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    "1fr 1fr",
                  gap: "10px",
                }}
              >
                <input
                  placeholder="Score 1"
                  type="number"
                  value={newGame.score1}
                  onChange={(event) =>
                    setNewGame({
                      ...newGame,
                      score1:
                        event.target.value,
                    })
                  }
                  style={inputStyle}
                />

                <input
                  placeholder="Score 2"
                  type="number"
                  value={newGame.score2}
                  onChange={(event) =>
                    setNewGame({
                      ...newGame,
                      score2:
                        event.target.value,
                    })
                  }
                  style={inputStyle}
                />
              </div>

              <input
                placeholder="Date (YYYY-MM-DD) *"
                value={newGame.date}
                onChange={(event) =>
                  setNewGame({
                    ...newGame,
                    date: event.target.value,
                  })
                }
                style={inputStyle}
              />

              <input
                placeholder="Time (e.g. 10:00 AM - 11:00 AM)"
                value={newGame.time}
                onChange={(event) =>
                  setNewGame({
                    ...newGame,
                    time: event.target.value,
                  })
                }
                style={inputStyle}
              />

              <input
                placeholder="Location"
                value={newGame.location}
                onChange={(event) =>
                  setNewGame({
                    ...newGame,
                    location:
                      event.target.value,
                  })
                }
                style={inputStyle}
              />

              <TeamAutocomplete
                placeholder="Division *"
                value={newGame.division}
                onChange={(value) =>
                  setNewGame({
                    ...newGame,
                    division: value,
                  })
                }
                allTeams={allDivisions}
                style={inputStyle}
              />

              <button
                onClick={saveNewGame}
                disabled={saving}
                style={{
                  width: "100%",
                  padding: "13px",
                  borderRadius: "10px",
                  border: "none",
                  background:
                    "linear-gradient(135deg, #0891b2, #1d64d8)",
                  color: "#F5F7FA",
                  fontWeight: 800,
                  fontSize: "15px",
                  cursor: saving
                    ? "not-allowed"
                    : "pointer",
                  opacity: saving
                    ? 0.7
                    : 1,
                }}
              >
                {saving
                  ? "Saving..."
                  : "Save Game"}
              </button>
            </div>
          )}
        </div>
      )}

      <div className="games-list">
        {filteredGames.length === 0 ? (
          <p role="status">No games scheduled.</p>
        ) : (
          filteredGames.map((game) => {
            const isFinal =
              game.score1 != null &&
              game.score2 != null;

            const team1Won =
              isFinal &&
              resultValue(game.score1) >
                resultValue(game.score2);

            const team2Won =
              isFinal &&
              resultValue(game.score2) >
                resultValue(game.score1);

            const team1Favorite =
              favoriteTeams.includes(
                `${game.team1}-${game.division}`
              );

            const team2Favorite =
              favoriteTeams.includes(
                `${game.team2}-${game.division}`
              );

            return (
              <div
                key={game.id}
                className="game-card"
                onClick={() =>
                  openGameDetails &&
                  openGameDetails(game)
                }
              >
                                <div className="game-info">
                  <span>{game.time}</span>
                  <span>{game.location}</span>
                </div>

                <div className="matchup desktop-matchup">
                  <button
                    className={`team-name ${
                      team1Won ? "winner" : ""
                    }`}
                    onClick={(event) => {
                      event.stopPropagation();
                      openTeamProfile(
                        game,
                        game.team1
                      );
                    }}
                  >
                    <TeamMascot
  teamName={game.team1}
  sport={game.sport || selectedSport}
  className="score-team-mascot"
/>
<span>{team1Favorite ? "⭐ " : ""}{game.team1}</span>
                  </button>

                  <span className="score">
                    {isFinal
                      ? game.score1
                      : "-"}
                  </span>

                  <span className="vs">vs</span>

                  <span className="score">
                    {isFinal
                      ? game.score2
                      : "-"}
                  </span>

                  <button
                    className={`team-name ${
                      team2Won ? "winner" : ""
                    }`}
                    onClick={(event) => {
                      event.stopPropagation();
                      openTeamProfile(
                        game,
                        game.team2
                      );
                    }}
                  >
                    <TeamMascot
  teamName={game.team2}
  sport={game.sport || selectedSport}
  className="score-team-mascot"
/>
<span>{team2Favorite ? "⭐ " : ""}{game.team2}</span>
                  </button>

                  <span
                    className={`game-status ${
                      game.status === "cancelled"
                        ? "cancelled"
                        : game.status ===
                            "postponed"
                          ? "postponed"
                          : isFinal
                            ? "final"
                            : "upcoming"
                    }`}
                  >
                    {game.status === "cancelled"
                      ? "CANCELLED"
                      : game.status ===
                          "postponed"
                        ? "POSTPONED"
                        : isFinal
                          ? (game.forfeit ? "FORFEIT" : "FINAL")
                          : "UPCOMING"}
                  </span>
                </div>

                <div className="mobile-matchup">
                  <button
                    className={`mobile-team ${
                      team1Won ? "winner" : ""
                    }`}
                    onClick={(event) => {
                      event.stopPropagation();
                      openTeamProfile(
                        game,
                        game.team1
                      );
                    }}
                  >
                    <TeamMascot
  teamName={game.team1}
  sport={game.sport || selectedSport}
  className="score-team-mascot"
/>
<span>{team1Favorite ? "⭐ " : ""}{game.team1}</span>
                  </button>

                  <span className="mobile-score">
                    {isFinal
                      ? game.score1
                      : "-"}
                  </span>

                  <button
                    className={`mobile-team ${
                      team2Won ? "winner" : ""
                    }`}
                    onClick={(event) => {
                      event.stopPropagation();
                      openTeamProfile(
                        game,
                        game.team2
                      );
                    }}
                  >
                    <TeamMascot
  teamName={game.team2}
  sport={game.sport || selectedSport}
  className="score-team-mascot"
/>
<span>{team2Favorite ? "⭐ " : ""}{game.team2}</span>
                  </button>

                  <span className="mobile-score">
                    {isFinal
                      ? game.score2
                      : "-"}
                  </span>

                  <span
                    className={`mobile-status ${
                      game.status === "cancelled"
                        ? "cancelled"
                        : game.status ===
                            "postponed"
                          ? "postponed"
                          : isFinal
                            ? "final"
                            : "upcoming"
                    }`}
                  >
                    {game.status === "cancelled"
                      ? "CANCELLED"
                      : game.status ===
                          "postponed"
                        ? "POSTPONED"
                        : isFinal
                          ? (game.forfeit ? "FORFEIT" : "FINAL")
                          : "UPCOMING"}
                  </span>
                </div>

                <div className="game-division">
                  {new Date(
                    game.date + "T00:00:00"
                  ).toLocaleDateString(
                    "en-US",
                    {
                      month: "short",
                      day: "numeric",
                    }
                  )}{" "}
                  • {game.division}

                  {game.division
                    ?.toLowerCase()
                    .includes("playoff") && (
                    <span
                      style={{
                        marginLeft: "8px",
                        background:
                          "linear-gradient(135deg, #b45309, #f59e0b)",
                        color: "#000",
                        fontSize: "10px",
                        fontWeight: 900,
                        padding: "2px 7px",
                        borderRadius: "20px",
                        letterSpacing:
                          "0.5px",
                        textTransform:
                          "uppercase",
                      }}
                    >
                      🏆 Playoffs
                    </span>
                  )}

                  {game.subjectToChange && (
                    <span
                      style={{
                        marginLeft: "8px",
                        background: "#fef3c7",
                        color: "#92400e",
                        fontSize: "10px",
                        fontWeight: 800,
                        padding: "2px 7px",
                        borderRadius: "20px",
                        letterSpacing:
                          "0.3px",
                        textTransform:
                          "uppercase",
                      }}
                    >
                      Subject to change
                    </span>
                  )}
                </div>

                {isAdmin && (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "8px",
                      marginTop: "12px",
                    }}
                  >
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns:
                          "1fr 1fr",
                        gap: "8px",
                      }}
                    >
                      <button
                        className="report-score-btn"
                        style={{ margin: 0 }}
                        onClick={(event) => {
                          event.stopPropagation();
                          openScoreModal(game);
                        }}
                      >
                        {isFinal
                          ? "Edit Score"
                          : "Report Score"}
                      </button>

                      <button
                        className="report-score-btn"
                        style={{
                          margin: 0,
                          background:
                            "#1e3a5f",
                        }}
                        onClick={(event) => {
                          event.stopPropagation();
                          openEditGame(game);
                        }}
                      >
                        ✏️ Edit Game
                      </button>
                    </div>

                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns:
                          "1fr 1fr 1fr",
                        gap: "8px",
                      }}
                    >
                      <button
                        className="report-score-btn"
                        style={{
                          margin: 0,
                          background:
                            "#7f1d1d",
                          fontSize: "12px",
                        }}
                        onClick={(event) => {
                          event.stopPropagation();

                          updateGameStatus(
                            game,
                            "cancelled"
                          );
                        }}
                      >
                        🚫 Cancel
                      </button>

                      <button
                        className="report-score-btn"
                        style={{
                          margin: 0,
                          background:
                            "#78350f",
                          fontSize: "12px",
                        }}
                        onClick={(event) => {
                          event.stopPropagation();

                          updateGameStatus(
                            game,
                            "postponed"
                          );
                        }}
                      >
                        ⏸️ Postpone
                      </button>

                      <button
                        className="report-score-btn"
                        style={{
                          margin: 0,background:
                            "#14532d",
                          fontSize: "12px",
                        }}
                        onClick={(event) => {
                          event.stopPropagation();
                          deleteGame(game);
                        }}
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {selectedGame && (
        <div className="scoreModalOverlay">
          <div className="scoreModal">
            <h2>
              {selectedGame.score1 != null
                ? "Edit Score"
                : "Report Score"}
            </h2>

            <p>
              {selectedGame.team1} vs{" "}
              {selectedGame.team2}
            </p>

            <div className="scoreInputs">
              <input
                type="number"
                placeholder={selectedGame.team1}
                value={team1Score}
                onChange={(event) =>
                  setTeam1Score(
                    event.target.value
                  )
                }
              />

              <input
                type="number"
                placeholder={selectedGame.team2}
                value={team2Score}
                onChange={(event) =>
                  setTeam2Score(
                    event.target.value
                  )
                }
              />
            </div>

            <div className="scoreModalButtons">
              <button
                className="cancelScoreBtn"
                onClick={closeScoreModal}
              >
                Cancel
              </button>

              <button
                className="saveScoreBtn"
                onClick={saveScore}
              >
                Save Score
              </button>
            </div>
          </div>
        </div>
      )}

      {editGame && (
        <div className="scoreModalOverlay">
          <div
            className="scoreModal"
            style={{
              maxHeight: "90vh",
              overflowY: "auto",
            }}
          >
            <h2>✏️ Edit Game</h2>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "10px",
                marginTop: "12px",
              }}
            >
              <TeamAutocomplete
                placeholder="Team 1 *"
                value={editGame.team1}
                onChange={(value) =>
                  setEditGame({
                    ...editGame,
                    team1: value,
                  })
                }
                allTeams={allTeamNames}
                style={inputStyle}
              />

              <TeamAutocomplete
                placeholder="Team 2 *"
                value={editGame.team2}
                onChange={(value) =>
                  setEditGame({
                    ...editGame,
                    team2: value,
                  })
                }
                allTeams={allTeamNames}
                style={inputStyle}
              />

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    "1fr 1fr",
                  gap: "10px",
                }}
              >
                <input
                  placeholder="Score 1"
                  type="number"
                  value={editGame.score1}
                  onChange={(event) =>
                    setEditGame({
                      ...editGame,
                      score1:
                        event.target.value,
                    })
                  }
                  style={inputStyle}
                />

                <input
                  placeholder="Score 2"
                  type="number"
                  value={editGame.score2}
                  onChange={(event) =>
                    setEditGame({
                      ...editGame,
                      score2:
                        event.target.value,
                    })
                  }
                  style={inputStyle}
                />
              </div>

              <input
                placeholder="Date (YYYY-MM-DD) *"
                value={editGame.date}
                onChange={(event) =>
                  setEditGame({
                    ...editGame,
                    date: event.target.value,
                  })
                }
                style={inputStyle}
              />

              <input
                placeholder="Time"
                value={editGame.time}
                onChange={(event) =>
                  setEditGame({
                    ...editGame,
                    time: event.target.value,
                  })
                }
                style={inputStyle}
              />

              <input
                placeholder="Location"
                value={editGame.location}
                onChange={(event) =>
                  setEditGame({
                    ...editGame,
                    location:
                      event.target.value,
                  })
                }
                style={inputStyle}
              />

              <TeamAutocomplete
                placeholder="Division *"
                value={editGame.division}
                onChange={(value) =>
                  setEditGame({
                    ...editGame,
                    division: value,
                  })
                }
                allTeams={allDivisions}
                style={inputStyle}
              />
            </div>

            <div
              className="scoreModalButtons"
              style={{ marginTop: "16px" }}
            >
              <button
                className="cancelScoreBtn"
                onClick={() =>
                  setEditGame(null)
                }
              >
                Cancel
              </button>

              <button
                className="saveScoreBtn"
                onClick={saveEditGame}
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const inputStyle = {
  width: "100%",
  padding: "12px 14px",
  borderRadius: "10px",
  border: "1px solid #E5E7EB",
  background: "#F5F7FA",
  color: "#0f172a",
  fontSize: "14px",
  fontWeight: 600,
  outline: "none",
  fontFamily: "inherit",
};
