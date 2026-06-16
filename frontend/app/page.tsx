"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [analysis, setAnalysis] = useState("");
  const [workflow, setWorkflow] = useState<any>(null);
  const [sources, setSources] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const uploadFile = async () => {
    if (!file) {
      setError("Please select a PDF file.");
      return;
    }

    setLoading(true);
    setError("");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("https://lexpilot-backend.onrender.com/analyze", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Backend request failed");
      }

      const data = await response.json();

      setAnalysis(data.analysis || "");
      setWorkflow(data.agent_workflow || null);
      setSources(data.sources || []);
      setStats(data.document_stats || null);
    } catch (err) {
      console.error(err);
      setError("Failed to analyze document.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-6xl mx-auto bg-white rounded-2xl shadow-xl p-8">

        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-5xl font-bold text-blue-700">
            LexPilot AI
          </h1>

          <p className="text-gray-600 mt-3 text-lg">
            Multi-Agent Legal Due Diligence Platform
          </p>

          <div className="flex justify-center gap-3 mt-4 flex-wrap">
            <span className="bg-blue-100 px-3 py-1 rounded-full text-sm">
              Contract Review
            </span>

            <span className="bg-green-100 px-3 py-1 rounded-full text-sm">
              Risk Detection
            </span>

            <span className="bg-yellow-100 px-3 py-1 rounded-full text-sm">
              Legal Retrieval
            </span>

            <span className="bg-purple-100 px-3 py-1 rounded-full text-sm">
              Source Verification
            </span>
          </div>
        </div>

        {/* Upload */}
        <div className="border-2 border-dashed border-blue-300 rounded-xl p-8 text-center">
          <input
            type="file"
            accept=".pdf"
            onChange={(e) =>
              setFile(
                e.target.files && e.target.files.length > 0
                  ? e.target.files[0]
                  : null
              )
            }
          />

          {file && (
            <p className="mt-3 text-sm text-gray-600">
              Selected File: {file.name}
            </p>
          )}

          <button
            onClick={uploadFile}
            disabled={loading}
            className="mt-5 px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
          >
            {loading ? "Analyzing..." : "Analyze Contract"}
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mt-6 bg-red-100 text-red-700 p-4 rounded-lg">
            {error}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="mt-8 text-center">
            <div className="animate-pulse text-xl font-semibold text-blue-600">
              Analyzing document with LexPilot AI...
            </div>
          </div>
        )}

        {/* Stats */}
        {stats && (
          <div className="mt-8 bg-blue-50 p-6 rounded-xl">
            <h2 className="text-2xl font-bold mb-4">
              Document Statistics
            </h2>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white p-4 rounded-lg shadow">
                <p className="text-gray-500">Pages</p>
                <p className="text-3xl font-bold">{stats.pages}</p>
              </div>

              <div className="bg-white p-4 rounded-lg shadow">
                <p className="text-gray-500">Characters</p>
                <p className="text-3xl font-bold">
                  {stats.characters}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Workflow */}
        {workflow && (
          <div className="mt-8 bg-green-50 p-6 rounded-xl">
            <h2 className="text-2xl font-bold mb-4">
              Agent Workflow
            </h2>

            <div className="grid md:grid-cols-2 gap-3">
              <div className="bg-white p-3 rounded shadow">
                ✅ Planner Agent
              </div>

              <div className="bg-white p-3 rounded shadow">
                ✅ Retriever Agent
              </div>

              <div className="bg-white p-3 rounded shadow">
                ✅ Verifier Agent
              </div>

              <div className="bg-white p-3 rounded shadow">
                ✅ Gemini Analysis
              </div>
            </div>
          </div>
        )}

        {/* Sources */}
        {sources.length > 0 && (
          <div className="mt-8 bg-yellow-50 p-6 rounded-xl">
            <h2 className="text-2xl font-bold mb-4">
              Retrieved Legal Sources
            </h2>

            {sources.map((source, index) => (
              <div
                key={index}
                className="bg-white p-4 rounded-lg shadow mb-4"
              >
                <p>
                  <strong>Source:</strong> {source.source}
                </p>

                <p>
                  <strong>Section:</strong> {source.section}
                </p>

                <p className="mt-2 text-gray-700">
                  {source.content}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Analysis */}
        {analysis && (
          <div className="mt-8">
            <h2 className="text-3xl font-bold mb-4">
              Legal Analysis Report
            </h2>

            <div className="bg-gray-50 p-6 rounded-xl shadow prose max-w-none overflow-auto">
              <ReactMarkdown>
                {analysis}
              </ReactMarkdown>
            </div>
          </div>
        )}

      </div>
    </main>
  );
}