"use client";

import { useState } from "react";
import Flashcard from "./Flashcard";
import Quiz from "./Quiz";

export default function ResultTabs({ results }: { results: any }) {
  const [tab, setTab] = useState<"summary" | "Flashcard" | "quiz">("summary");

  return (
    <div className="bg-white p-6 rounded shadow">
      <div className="flex gap-4 mb-4">
        <button
          onClick={() => setTab("summary")}
          className={`px-3 py-1 rounded ${
            tab === "summary" ? "bg-gray-200" : ""
          }`}
        >
          Summary
        </button>
        <button
          onClick={() => setTab("Flashcard")}
          className={`px-3 py-1 rounded ${
            tab === "Flashcard" ? "bg-gray-200" : ""
          }`}
        >
          Flashcard
        </button>
        <button
          onClick={() => setTab("quiz")}
          className={`px-3 py-1 rounded ${tab === "quiz" ? "bg-gray-200" : ""}`}
        >
          Quiz
        </button>
      </div>

      <div>
        {tab === "summary" && (
          <div>
            <h3 className="font-semibold mb-2">Summary</h3>
            <div className="prose max-w-none">{results.summary}</div>
          </div>
        )}

        {tab === "Flashcard" && (
          <Flashcard cards={results.Flashcard || []} />
        )}

        {tab === "quiz" && <Quiz questions={results.quiz || []} />}
      </div>
    </div>
  );
}
