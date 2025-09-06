"use client";

import { useState, ChangeEvent } from "react";

type Props = {
  setResults: (r: any) => void;
  setLoading: (v: boolean) => void;
};

export default function UploadForm({ setResults, setLoading }: Props) {
  const [text, setText] = useState("");

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (ext === "txt") {
      const txt = await file.text();
      setText(txt);
    } else {
      // for MVP, we'll attempt text extraction by reading as text — better parsers can be added later
      const maybe = await file.text();
      setText(maybe.slice(0, 20000));
    }
  };

  const submit = async () => {
    if (!text.trim()) return alert("Paste or upload some notes first");
    setLoading(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      setResults(data);
    } catch (err) {
      console.error(err);
      alert("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded shadow">
      <label className="block text-sm font-medium mb-2">
        Paste notes or upload a file
      </label>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={8}
        className="w-full p-3 border rounded resize-none"
        placeholder="Paste your notes here..."
      />

      <div className="flex items-center gap-4 mt-3">
        <input type="file" accept=".txt,.pdf,.docx" onChange={handleFile} />
        <button
          onClick={submit}
          className="ml-auto px-4 py-2 bg-indigo-600 text-white rounded"
        >
          Generate
        </button>
      </div>
    </div>
  );
}
