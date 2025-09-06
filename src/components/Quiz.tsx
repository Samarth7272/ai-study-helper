"use client";

import { useState } from "react";

type Question = { question: string; options: string[]; answerIndex: number };

export default function QuizView({ questions }: { questions: Question[] }) {
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  if (!questions.length) return <p>No quiz generated.</p>;

  const q = questions[current];

  const submit = () => {
    if (selected === q.answerIndex) setScore((s) => s + 1);
    if (current + 1 < questions.length) {
      setCurrent((i) => i + 1);
      setSelected(null);
    } else {
      setFinished(true);
    }
  };

  if (finished) {
    return (
      <div className="text-center">
        <p className="text-xl font-semibold">Quiz Finished!</p>
        <p className="mt-2">
          Score: {score} / {questions.length}
        </p>
      </div>
    );
  }

  return (
    <div>
      <p className="font-medium mb-4">{q.question}</p>
      <ul className="space-y-2">
        {q.options.map((opt, i) => (
          <li key={i}>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                checked={selected === i}
                onChange={() => setSelected(i)}
              />
              {opt}
            </label>
          </li>
        ))}
      </ul>
      <button
        disabled={selected === null}
        onClick={submit}
        className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded disabled:opacity-50"
      >
        {current + 1 === questions.length ? "Finish" : "Next"}
      </button>
    </div>
  );
}
