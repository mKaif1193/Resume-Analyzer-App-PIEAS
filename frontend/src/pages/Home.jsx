import { useState } from "react";
import useAnalyze from "../hooks/useAnalyzeResume.js";
import { baseURL } from "../hooks/axios.js";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function App() {
  const [degreeInput, setDegreeInput] = useState("");
  const [fieldInput, setFieldInput] = useState("");
  const [skillInput, setSkillInput] = useState("");
  const [criteria, setCriteria] = useState({
    education: { degree: [], field: [] },
    age: { min: 18, max: 40 },
    experienceYears: { fresher: 0, junior: 1, senior: 3, lead: 5 },
    skills: [],
  });

  const { results, loading, error, analyze } = useAnalyze();

  const addToArray = (path, value) => {
    setCriteria((prev) => {
      const copy = structuredClone(prev);
      const parts = path.split(".");
      let cur = copy;
      for (let i = 0; i < parts.length - 1; i++) cur = cur[parts[i]];
      const arrName = parts[parts.length - 1];
      if (!cur[arrName].includes(value)) cur[arrName].push(value);
      return copy;
    });
  };

  const removeFromArray = (path, value) => {
    setCriteria((prev) => {
      const copy = structuredClone(prev);
      const parts = path.split(".");
      let cur = copy;
      for (let i = 0; i < parts.length - 1; i++) cur = cur[parts[i]];
      const arrName = parts[parts.length - 1];
      cur[arrName] = cur[arrName].filter((x) => x !== value);
      return copy;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...criteria };

    try {
      await analyze(payload);
    } catch (err) {
      console.error("Analyze failed", err);
    }
  };

  const handleReset = () => {
    setCriteria({
      education: { degree: [], field: [] },
      age: { min: 18, max: 40 },
      experienceYears: { fresher: 0, junior: 1, senior: 3, lead: 5 },
      skills: [],
    });
    setDegreeInput("");
    setFieldInput("");
    setSkillInput("");
  };

  return (
    <div className="min-h-screen p-4">
      <div className="max-w-2xl mx-auto p-6 bg-white shadow rounded">
        <h2 className="text-xl font-bold mb-4 w-fit mx-auto">
          Enter Your Criteria for Profile Matching Analysis
        </h2>
        <form
          onSubmit={handleSubmit}
          onReset={handleReset}
          className="max-w-2xl mx-auto p-6 bg-white rounded"
        >
          <div className="mb-4">
            <h3 className="font-semibold">
              Education <span className="text-red-600">*</span>
            </h3>

            <div className="flex gap-4 mt-2">
              <input
                value={degreeInput}
                onChange={(e) => setDegreeInput(e.target.value)}
                placeholder="Add degree"
                className="flex-1 border rounded p-2"
              />
              <button
                type="button"
                onClick={() => {
                  if (degreeInput.trim()) {
                    addToArray("education.degree", degreeInput.trim());
                    setDegreeInput("");
                  }
                }}
                className="px-4 py-2 cursor-pointer bg-blue-500 hover:bg-blue-600 duration-200 text-white rounded"
              >
                Add
              </button>
            </div>
            <div className="flex gap-2 mt-2 flex-wrap">
              {criteria.education.degree.map((d, i) => (
                <span
                  key={i}
                  className="px-3 py-1 bg-blue-100 rounded flex items-center gap-2"
                >
                  {d}
                  <button
                    onClick={() => removeFromArray("education.degree", d)}
                    className="text-blue-500 cursor-pointer"
                  >
                    x
                  </button>
                </span>
              ))}
            </div>

            <div className="flex gap-4 mt-4">
              <input
                value={fieldInput}
                onChange={(e) => setFieldInput(e.target.value)}
                placeholder="Add field"
                className="flex-1 border rounded p-2"
              />
              <button
                type="button"
                onClick={() => {
                  if (fieldInput.trim()) {
                    addToArray("education.field", fieldInput.trim());
                    setFieldInput("");
                  }
                }}
                className="px-4 py-2 bg-blue-500 hover:bg-blue-600 duration-200 cursor-pointer text-white rounded"
              >
                Add
              </button>
            </div>
            <div className="flex gap-2 mt-2 flex-wrap">
              {criteria.education.field.map((f, i) => (
                <span
                  key={i}
                  className="px-3 py-1 bg-blue-100 rounded flex items-center gap-2"
                >
                  {f}
                  <button
                    onClick={() => removeFromArray("education.field", f)}
                    className="text-blue-500 cursor-pointer"
                  >
                    x
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="mb-4">
            <h3 className="font-semibold">
              Skills <span className="text-red-600">*</span>
            </h3>
            <div className="flex gap-4 mt-2">
              <input
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                placeholder="Add skill"
                className="flex-1 border rounded p-2"
              />
              <button
                type="button"
                onClick={() => {
                  if (skillInput.trim()) {
                    addToArray("skills", skillInput.trim());
                    setSkillInput("");
                  }
                }}
                className="px-4 py-2 bg-blue-500 hover:bg-blue-600 duration-200 cursor-pointer text-white rounded"
              >
                Add
              </button>
            </div>
            <div className="flex gap-2 mt-2 flex-wrap">
              {criteria.skills.map((s, i) => (
                <span
                  key={i}
                  className="px-3 py-1 bg-blue-100 rounded flex items-center gap-2"
                >
                  {s}
                  <button
                    onClick={() => removeFromArray("skills", s)}
                    className="text-blue-500 cursor-pointer"
                  >
                    x
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="mb-8">
            <h3 className="font-semibold">Age</h3>
            <div className="flex gap-4 mt-2">
              <input
                type="number"
                placeholder={`Default is ${criteria.age.min} year`}
                onChange={(e) =>
                  setCriteria((c) => ({
                    ...c,
                    age: { ...c.age, min: Number(e.target.value) },
                  }))
                }
                className="w-1/2 border rounded p-2"
              />
              <input
                type="number"
                placeholder={`Default is ${criteria.age.max} year`}
                onChange={(e) =>
                  setCriteria((c) => ({
                    ...c,
                    age: { ...c.age, max: Number(e.target.value) },
                  }))
                }
                className="w-1/2 border rounded p-2"
              />
            </div>
          </div>

          <div className="mb-8">
            <h3 className="font-semibold">Experience Years</h3>
            {Object.keys(criteria.experienceYears).map((level) => (
              <div key={level} className="flex items-center gap-2 my-2">
                <label className="w-24 capitalize">{level}</label>
                <input
                  type="number"
                  placeholder={`Default is ${criteria.experienceYears[level]} year`}
                  onChange={(e) =>
                    setCriteria((c) => ({
                      ...c,
                      experienceYears: {
                        ...c.experienceYears,
                        [level]: Number(e.target.value),
                      },
                    }))
                  }
                  className="flex-1 border rounded p-2"
                />
              </div>
            ))}
          </div>

          <div className="flex gap-4">
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 cursor-pointer duration-200 text-white rounded"
            >
              Analyze Resumes
            </button>
            <button
              type="reset"
              className="px-4 py-2 bg-gray-300 hover:bg-gray-400/60 rounded cursor-pointer duration-200"
            >
              Reset
            </button>
          </div>
        </form>

        <div className="mt-8">
          {loading && <p>Analyzing...</p>}
          {error && <pre className="text-red-600">{JSON.stringify(error)}</pre>}

          {results && results.length > 0 && (
            <div className="mt-4">
              <h3 className="text-lg font-bold mb-8 w-fit mx-auto">Results</h3>

              <div className="w-full h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={results}
                    margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="resume" />
                    <YAxis domain={[0, 100]} />
                    <Tooltip />
                    <Bar
                      dataKey="match_score"
                      fill="#3B82F6"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <ul className="mt-12">
                {results.map((r, i) => (
                  <li key={i} className="border p-2 rounded mb-2">
                    <a
                      href={`${baseURL}media/resumes/${r.resume}.pdf`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <div>
                        <strong>{r.resume}</strong>
                      </div>
                      <div>Match: {r.match_score}%</div>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
