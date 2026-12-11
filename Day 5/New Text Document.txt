
import React, { useState, useEffect } from "react";
import "./styles.css";

const levels = {
  Easy: { max: 20, time: 60 },
  Medium: { max: 50, time: 45 },
  Hard: { max: 100, time: 30 }
};

function App() {
  const [level, setLevel] = useState("Easy");
  const [secret, setSecret] = useState(null);
  const [guess, setGuess] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [message, setMessage] = useState("Click Start Game to begin!");
  const [gameOver, setGameOver] = useState(false);
  const [isStarted, setIsStarted] = useState(false);
  const [popup, setPopup] = useState("");

  const [scoreboard, setScoreboard] = useState(() => {
    const saved = localStorage.getItem("numberGameScore");
    return saved
      ? JSON.parse(saved)
      : { games: 0, wins: 0, best: 0 };
  });

  // Save scoreboard
  useEffect(() => {
    localStorage.setItem(
      "numberGameScore",
      JSON.stringify(scoreboard)
    );
  }, [scoreboard]);

  // Timer starts only after clicking Start Game
  useEffect(() => {
    if (!isStarted || gameOver) return;

    if (timeLeft <= 0) {
      setGameOver(true);
      setMessage("Time is up!");
      setPopup("Game Over!");
      setScoreboard(prev => ({
        ...prev,
        games: prev.games + 1
      }));
      return;
    }

    const timer = setTimeout(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [isStarted, timeLeft, gameOver]);

  // Sound effect
  function playSound(type) {
    try {
      const audio = new AudioContext();
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();

      oscillator.connect(gain);
      gain.connect(audio.destination);

      if (type === "win") {
        oscillator.frequency.value = 700;
      } else if (type === "wrong") {
        oscillator.frequency.value = 200;
      } else {
        oscillator.frequency.value = 400;
      }

      gain.gain.value = 0.1;
      oscillator.start();
      oscillator.stop(audio.currentTime + 0.2);
    } catch (error) {
      console.log("Sound unavailable");
    }
  }

  // Start or restart game
  function startNewGame() {
    const max = levels[level].max;
    const newSecret = Math.floor(Math.random() * max) + 1;

    setSecret(newSecret);
    setGuess("");
    setAttempts(0);
    setTimeLeft(levels[level].time);
    setMessage("Guess the secret number!");
    setGameOver(false);
    setIsStarted(true);
    setPopup("");

    playSound("click");
  }

  // Change difficulty
  function changeLevel(newLevel) {
    setLevel(newLevel);
    setIsStarted(false);
    setGameOver(false);
    setSecret(null);
    setGuess("");
    setAttempts(0);
    setTimeLeft(levels[newLevel].time);
    setMessage("Click Start Game to begin!");
    setPopup("");
  }

  // Check guessed number
  function checkGuess() {
    if (!isStarted || gameOver) return;

    const number = Number(guess);
    const max = levels[level].max;

    if (
      guess.trim() === "" ||
      !Number.isInteger(number) ||
      number < 1 ||
      number > max
    ) {
      setMessage(`Enter a number between 1 and ${max}`);
      playSound("wrong");
      return;
    }

    const newAttempts = attempts + 1;
    setAttempts(newAttempts);

    if (number === secret) {
      setMessage("Congratulations! You guessed correctly!");
      setGameOver(true);
      setPopup("You Won!");
      playSound("win");

      const currentScore = Math.max(
        100 - newAttempts * 5 + timeLeft,
        0
      );

      setScoreboard(prev => ({
        games: prev.games + 1,
        wins: prev.wins + 1,
        best: Math.max(prev.best, currentScore)
      }));
    } else if (number < secret) {
      setMessage("Too Low! Try a bigger number.");
      playSound("wrong");
    } else {
      setMessage("Too High! Try a smaller number.");
      playSound("wrong");
    }

    setGuess("");
  }

  // Hint
  function getHint() {
    if (!isStarted || gameOver || secret === null) return;

    setMessage(
      secret % 2 === 0
        ? "Hint: The secret number is EVEN."
        : "Hint: The secret number is ODD."
    );
  }

  function closePopup() {
    setPopup("");
  }

  return (
    <div className="app">
      <div className="game-card">

        <h1>🎯 Number Guesser</h1>
        <p className="subtitle">
          Guess the secret number before time runs out!
        </p>

        <div className="level-section">
          <label>Choose Difficulty:</label>

          <select
            value={level}
            onChange={(e) => changeLevel(e.target.value)}
          >
            <option value="Easy">Easy (1 - 20)</option>
            <option value="Medium">Medium (1 - 50)</option>
            <option value="Hard">Hard (1 - 100)</option>
          </select>
        </div>

        <div className="timer-box">
          <span>⏳ Time Left</span>
          <h2>
            {String(Math.floor(timeLeft / 60)).padStart(2, "0")}:
            {String(timeLeft % 60).padStart(2, "0")}
          </h2>
        </div>

        <div className="stats">
          <div>
            <h3>{attempts}</h3>
            <p>Attempts</p>
          </div>

          <div>
            <h3>{levels[level].max}</h3>
            <p>Maximum</p>
          </div>
        </div>

        <div className="message">
          {message}
        </div>

        {!isStarted && (
          <button
            className="start-btn"
            onClick={startNewGame}
          >
            ▶ Start Game
          </button>
        )}

        {isStarted && !gameOver && (
          <>
            <input
              type="number"
              value={guess}
              onChange={(e) => setGuess(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") checkGuess();
              }}
              placeholder={`Enter number (1-${levels[level].max})`}
              min="1"
              max={levels[level].max}
            />

            <button
              className="check-btn"
              onClick={checkGuess}
            >
              Check Guess
            </button>

            <button
              className="hint-btn"
              onClick={getHint}
            >
              💡 Get Hint
            </button>
          </>
        )}

        {gameOver && (
          <button
            className="restart-btn"
            onClick={startNewGame}
          >
            🔄 Play Again
          </button>
        )}

        <div className="scoreboard">
          <h2>🏆 Scoreboard</h2>

          <div className="score-items">
            <div>
              <h3>{scoreboard.games}</h3>
              <p>Games</p>
            </div>

            <div>
              <h3>{scoreboard.wins}</h3>
              <p>Wins</p>
            </div>

            <div>
              <h3>{scoreboard.best}</h3>
              <p>Best Score</p>
            </div>
          </div>
        </div>

      </div>

      {popup && (
        <div className="popup-overlay">
          <div className="popup">
            <h2>{popup}</h2>
            <p>
              {popup === "You Won!"
                ? `You found the number in ${attempts} attempts!`
                : `The secret number was ${secret}.`}
            </p>

            <button onClick={closePopup}>
              OK
            </button>

            <button onClick={startNewGame}>
              Play Again
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

export default App;
