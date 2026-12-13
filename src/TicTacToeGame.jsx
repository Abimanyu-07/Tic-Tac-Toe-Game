import { useState, useEffect } from "react";
import { getWinner, getBotMove } from "./gameLogic";
import "./TicTacToe.css";

/* ---------- Screens ---------- */

function Home({ onPlay }) {
  return (
    <div className="screen home">
      <div className="logo" aria-hidden="true">
        <span className="x">X</span><span className="o">O</span>
      </div>
      <h1>Tic Tac Toe</h1>
      <p className="sub">Three in a row wins. Pick a rival and start.</p>
      <button className="btn primary big" onClick={onPlay}>Play</button>
    </div>
  );
}

function ModeSelect({ onPick, onBack }) {
  const [level, setLevel] = useState("medium");
  return (
    <div className="screen">
      <h2>Who do you want to play?</h2>

      <button className="card" onClick={() => onPick("friend", null)}>
        <span className="card-title">Play with a friend</span>
        <span className="card-text">Two players, one screen. Take turns.</span>
      </button>

      <div className="card static">
        <span className="card-title">Play with the bot</span>
        <span className="card-text">You are X and move first. Choose how smart the bot is.</span>
        <div className="levels" role="radiogroup" aria-label="Bot difficulty">
          {[
            ["easy", "Easy"],
            ["medium", "Medium"],
            ["hard", "Unbeatable"],
          ].map(([val, label]) => (
            <button
              key={val}
              role="radio"
              aria-checked={level === val}
              className={"chip" + (level === val ? " on" : "")}
              onClick={() => setLevel(val)}
            >
              {label}
            </button>
          ))}
        </div>
        <button className="btn primary" onClick={() => onPick("bot", level)}>Start game</button>
      </div>

      <button className="btn ghost" onClick={onBack}>Back</button>
    </div>
  );
}

function Game({ mode, level, onExit }) {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [turn, setTurn] = useState("X");
  const [starter, setStarter] = useState("X");
  const [scores, setScores] = useState({ X: 0, O: 0, draw: 0 });

  const names = mode === "bot" ? { X: "You", O: "Bot" } : { X: "Player X", O: "Player O" };
  const result = getWinner(board);
  const isDraw = !result && board.every(Boolean);
  const over = !!result || isDraw;
  const botThinking = mode === "bot" && turn === "O" && !over;

  // Record the score once when a round ends
  useEffect(() => {
    if (result) setScores((s) => ({ ...s, [result.player]: s[result.player] + 1 }));
    else if (isDraw) setScores((s) => ({ ...s, draw: s.draw + 1 }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result?.player, isDraw]);

  // Bot plays after a short pause
  useEffect(() => {
    if (!botThinking) return;
    const t = setTimeout(() => {
      const move = getBotMove(board, level);
      setBoard((b) => {
        const n = b.slice();
        n[move] = "O";
        return n;
      });
      setTurn("X");
    }, 550);
    return () => clearTimeout(t);
  }, [botThinking, board, level]);

  function play(i) {
    if (board[i] || over || botThinking) return;
    const n = board.slice();
    n[i] = turn;
    setBoard(n);
    setTurn(turn === "X" ? "O" : "X");
  }

  function nextRound() {
    const next = starter === "X" ? "O" : "X";
    setStarter(next);
    setTurn(next);
    setBoard(Array(9).fill(null));
  }

  let status;
  if (result) {
    status = mode === "bot"
      ? (result.player === "X" ? "You win this round!" : "The bot wins this round.")
      : `${names[result.player]} wins this round!`;
  } else if (isDraw) status = "It's a draw.";
  else if (botThinking) status = "Bot is thinking…";
  else status = mode === "bot" ? "Your turn" : `${names[turn]}'s turn`;

  const levelLabel = level === "hard" ? "Unbeatable" : level ? level[0].toUpperCase() + level.slice(1) : "";

  return (
    <div className="screen game">
      <div className="topbar">
        <button className="btn ghost small" onClick={onExit}>Menu</button>
        <span className="tag">{mode === "bot" ? `vs Bot (${levelLabel})` : "vs Friend"}</span>
      </div>

      <div className="scores">
        <div className={"score" + (!over && turn === "X" ? " active" : "")}>
          <b className="x">X</b><span>{names.X}</span><em>{scores.X}</em>
        </div>
        <div className="score mid"><span>Draws</span><em>{scores.draw}</em></div>
        <div className={"score" + (!over && turn === "O" ? " active" : "")}>
          <b className="o">O</b><span>{names.O}</span><em>{scores.O}</em>
        </div>
      </div>

      <p className="status" role="status" aria-live="polite">{status}</p>

      <div className="board" role="grid" aria-label="Tic tac toe board">
        {board.map((cell, i) => {
          const win = result?.line.includes(i);
          return (
            <button
              key={i}
              className={"cell" + (win ? " win" : "")}
              onClick={() => play(i)}
              disabled={!!cell || over || botThinking}
              aria-label={`Cell ${i + 1}${cell ? ", " + cell : ", empty"}`}
            >
              {cell && <span className={"mark " + cell.toLowerCase()}>{cell}</span>}
            </button>
          );
        })}
      </div>

      <div className="actions">
        <button className={"btn " + (over ? "primary" : "ghost")} onClick={nextRound}>
          {over ? "Next round" : "Restart round"}
        </button>
      </div>
    </div>
  );
}

/* ---------- App ---------- */

export default function App() {
  const [screen, setScreen] = useState("home");
  const [config, setConfig] = useState({ mode: "friend", level: null });

  return (
    <div className="app">
      {screen === "home" && <Home onPlay={() => setScreen("mode")} />}
      {screen === "mode" && (
        <ModeSelect
          onBack={() => setScreen("home")}
          onPick={(mode, level) => {
            setConfig({ mode, level });
            setScreen("game");
          }}
        />
      )}
      {screen === "game" && (
        <Game
          key={config.mode + config.level}
          mode={config.mode}
          level={config.level}
          onExit={() => setScreen("mode")}
        />
      )}
    </div>
  );
}
