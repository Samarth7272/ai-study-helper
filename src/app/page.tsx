"use client";

import ResultTabs from "@/components/ResultTabs";
import UploadForm from "@/components/UploadForm";
import { useState } from "react";


export default function Home() {
  const [results, setResults] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);

  return (
    <section>
      <UploadForm setResults={setResults} setLoading={setLoading} />

      <div className="mt-8">
        {loading && (
          <p className="text-gray-600">
            Generating... (may take a few seconds)
          </p>
        )}
        {results && <ResultTabs results={results} />}
      </div>
    </section>
  );
}
