"use client";

import { useState } from "react";

type Card = { q: string; a: string };

export default function Flashcards({ cards }: { cards: Card[] }) {
  const [index, setIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  if (!cards.length) return <p>No flashcards generated.</p>;

  const card = cards[index];

  return (
    <div className="flex flex-col items-center">
      <div
        onClick={() => setShowAnswer(!showAnswer)}
        className="w-80 h-48 flex items-center justify-center bg-indigo-50 rounded-lg shadow cursor-pointer"
      >
        <p className="text-center text-lg p-4">
          {showAnswer ? card.a : card.q}
        </p>
      </div>

      <div className="mt-4 flex gap-4">
        <button
          onClick={() => {
            setIndex((i) => (i > 0 ? i - 1 : cards.length - 1));
            setShowAnswer(false);
          }}
          className="px-3 py-1 bg-gray-200 rounded"
        >
          Prev
        </button>
        <button
          onClick={() => {
            setIndex((i) => (i + 1) % cards.length);
            setShowAnswer(false);
          }}
          className="px-3 py-1 bg-gray-200 rounded"
        >
          Next
        </button>
      </div>
    </div>
  );
}
