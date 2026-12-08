import React, { useMemo, useState } from "react";
import { basketballLeagueOptions, basketballStandingsDivisions, getBasketballStandings } from "../basketballStandings.js";
import TeamMascot from "./TeamMascot.jsx";

const regions = [{ id: "DC", label: "D.C." }, { id: "PG", label: "Prince George’s County" }];

export default function BasketballStandingsTab({ games, openTeamRoute }) {
  const [division, setDivision] = useState(basketballStandingsDivisions[0]);
  const [region, setRegion] = useState(regions[0]);
  const [league, setLeague] = useState("all");
  const leagueOptions = basketballLeagueOptions[region.id];
  const leagueLabel = leagueOptions.find(option => option.id === league)?.label;
  const sectionTitle = [region.label, league === "all" ? null : leagueLabel, division].filter(Boolean).join(" · ");
  const rows = useMemo(() => getBasketballStandings(games, division, region.id, league),
    [games, division, region.id, league]);

  return (
    <div className="standingsPage basketballStandingsPage">
      <div className="footballStandingsHeading">
        <div>
          <span className="standingsEyebrow">2026–27 SEASON</span>
          <h2 className="standingsTitle">Basketball Standings</h2>
        </div>
      </div>
      <div className="standingsViewTabs basketballStandingsChoices" role="group" aria-label="Varsity division">
        {basketballStandingsDivisions.map(option => (
          <button key={option} type="button" aria-pressed={division === option}
            className={division === option ? "active" : ""} onClick={() => setDivision(option)}>
            {option}
          </button>
        ))}
      </div>
      <div className="standingsViewTabs basketballStandingsChoices" role="group" aria-label="Region">
        {regions.map(option => (
          <button key={option.id} type="button" aria-pressed={region.id === option.id}
            className={region.id === option.id ? "active" : ""} onClick={() => { setRegion(option); setLeague("all"); }}>
            {option.label}
          </button>
        ))}
      </div>
      <div className="basketballLeaguePicker">
        <span className="standingsGroupType" id="basketball-league-label">League / Division</span>
        <div className="standingsViewTabs basketballStandingsChoices" role="group" aria-labelledby="basketball-league-label">
          {leagueOptions.map(option => (
            <button key={option.id} type="button" aria-pressed={league === option.id}
              className={league === option.id ? "active" : ""} onClick={() => setLeague(option.id)}>
              {option.label}
            </button>
          ))}
        </div>
      </div>
      <section className="footballStandingsSection" aria-labelledby="basketball-standings-group">
        <div className="footballStandingsSectionTitle">
          <div>
            <h3 id="basketball-standings-group">{sectionTitle}</h3>
            <span className="standingsGroupType">Overall record</span>
          </div>
          <span>{rows.length} tracked teams</span>
        </div>
        <p className="basketballStandingsNote">
          Records use finals posted on LocalScoresHQ and update as scores are added.
          Missing results aren’t counted.
        </p>
        {rows.length ? (
          <table className="basketballStandingsTable" aria-labelledby="basketball-standings-group">
            <thead>
              <tr>
                <th scope="col">Team</th>
                <th scope="col" aria-label="Wins">W</th>
                <th scope="col" aria-label="Losses">L</th>
                <th scope="col" aria-label="Winning percentage">Win %</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(row => (
                <tr key={row.team}>
                  <th scope="row">
                    <button type="button" className="basketballStandingsTeam"
                      onClick={() => openTeamRoute?.({ teamName: row.routeName, division, ageGroup: "Varsity", sport: "Basketball" })}>
                      <span aria-hidden="true"><TeamMascot teamName={row.team}
                        sport="Basketball" className="score-team-mascot basketballStandingsMark" /></span>
                      <span>{row.team}</span>
                    </button>
                  </th>
                  <td>{row.wins}</td>
                  <td>{row.losses}</td>
                  <td>{row.winPct === null ? "–" : `${(row.winPct * 100).toFixed(1)}%`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <div className="standingsEmpty">No tracked teams have a schedule in this division yet.</div>}
      </section>
    </div>
  );
}
