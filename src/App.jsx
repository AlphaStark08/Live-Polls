import { useState, useEffect } from "react";

export default function App() {
  const [polls, setPolls] = useState([]);
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", ""]);
  const [search, setSearch] = useState("");
  const [username, setUsername] = useState(
    localStorage.getItem("username") || ""
  );
  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("darkMode") === "true"
  );

  useEffect(() => {
    const data = JSON.parse(localStorage.getItem("polls")) || [];
    setPolls(data);
  }, []);

  useEffect(() => {
    localStorage.setItem("darkMode", darkMode);
  }, [darkMode]);

  const saveData = (data) => {
    localStorage.setItem("polls", JSON.stringify(data));
    setPolls(data);
  };

  const createPoll = () => {
    if (!question || options.some((o) => !o)) return;

    const newPoll = {
      id: Date.now(),
      question,
      createdBy: username || "Anonymous",
      options: options.map((o, i) => ({
        id: i,
        text: o,
        votes: 0,
      })),
    };

    saveData([...polls, newPoll]);
    setQuestion("");
    setOptions(["", ""]);
  };

  const vote = (pollId, optionId) => {
    const updated = polls.map((poll) => {
      if (poll.id === pollId) {
        poll.options = poll.options.map((opt) =>
          opt.id === optionId
            ? { ...opt, votes: opt.votes + 1 }
            : opt
        );
      }
      return poll;
    });

    saveData(updated);
    alert("Vote submitted!");
  };

  const deletePoll = (pollId) => {
    if (!window.confirm("Delete this poll?")) return;
    saveData(polls.filter((p) => p.id !== pollId));
  };

  const addOption = () => setOptions([...options, ""]);

  const removeOption = (i) => {
    if (options.length <= 2) return;
    setOptions(options.filter((_, idx) => idx !== i));
  };

  const updateOption = (value, i) => {
    const newOptions = [...options];
    newOptions[i] = value;
    setOptions(newOptions);
  };

  const sharePoll = () => {
    navigator.clipboard.writeText(window.location.href);
    alert("Link copied!");
  };

  const filteredPolls = polls.filter((poll) =>
    poll.question.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div
      className="container"
      style={{
        background: darkMode
          ? "linear-gradient(135deg, #0f172a, #020617)"
          : "#f3f4f6",
        color: darkMode ? "white" : "black",
        minHeight: "100vh",
      }}
    >
      <h1 style={{ textAlign: "center" }}>Live Polls</h1>

      <button
        className="btn-primary"
        onClick={() => setDarkMode(!darkMode)}
        style={{ marginBottom: "10px" }}
      >
        {darkMode ? "☀ Light Mode" : "🌙 Dark Mode"}
      </button>

      <div className="card">
        <input
          placeholder="Enter your name"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
      </div>

      <div className="card">
        <input
          placeholder="Search polls..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {search && (
          <button
            className="btn-secondary"
            onClick={() => setSearch("")}
          >
            Clear
          </button>
        )}
      </div>

      <div className="card">
        <input
          placeholder="Enter question"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />

        {options.map((opt, i) => (
          <div key={i} style={{ display: "flex", gap: "5px" }}>
            <input
              placeholder={`Option ${i + 1}`}
              value={opt}
              onChange={(e) => updateOption(e.target.value, i)}
            />
            <button
              className="btn-danger"
              onClick={() => removeOption(i)}
            >
              ✕
            </button>
          </div>
        ))}

        <div style={{ marginTop: "10px" }}>
          <button className="btn-secondary" onClick={addOption}>
            + Option
          </button>
          <button
            className="btn-primary"
            onClick={createPoll}
            style={{ marginLeft: "10px" }}
          >
            Create Poll
          </button>
        </div>
      </div>

      {filteredPolls.length === 0 && (
        <p style={{ textAlign: "center", color: "#9ca3af" }}>
          No polls found...
        </p>
      )}

      {filteredPolls.map((poll) => {
        const totalVotes = poll.options.reduce(
          (a, b) => a + b.votes,
          0
        );
        const maxVotes = Math.max(...poll.options.map(o => o.votes));

        return (
          <div key={poll.id} className="card">
            <h3>{poll.question}</h3>
            <p style={{ fontSize: "12px", color: "#9ca3af" }}>
              Total Votes: {totalVotes}
            </p>
            <p>Created by: {poll.createdBy}</p>

            {poll.options.map((opt) => {
              const percent = totalVotes
                ? ((opt.votes / totalVotes) * 100).toFixed(1)
                : 0;

              return (
                <div key={opt.id}>
                  <button
                    className="option-btn"
                    onClick={() => vote(poll.id, opt.id)}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <span>{opt.text}</span>
                      {opt.votes === maxVotes && opt.votes > 0 && (
                        <span style={{ color: "#22c55e", fontSize: "12px" }}>
                          ⭐ Top
                        </span>
                      )}
                    </div>
                  </button>

                  <div className="progress">
                    <div
                      className="progress-fill"
                      style={{ width: `${percent}%` }}
                    ></div>
                  </div>

                  <p>
                    {opt.votes} votes ({percent}%)
                  </p>
                </div>
              );
            })}

            <button className="btn-secondary" onClick={sharePoll}>
              🔗 Share
            </button>

            <button
              className="btn-danger"
              onClick={() => deletePoll(poll.id)}
            >
              🗑 Delete
            </button>
          </div>
        );
      })}
    </div>
  );
}