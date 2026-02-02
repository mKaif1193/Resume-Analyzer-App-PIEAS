import { useState } from "react";
import AxiosInstance from "../hooks/axios.js";

export default function useAnalyze() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const analyze = async (criteria) => {
    setLoading(true);
    setError(null);
    setResults([]);
    try {
      const res = await AxiosInstance.post("api/resumes/", criteria);

      let cleanedResults = res.data.results.map((r) => {
        const name = r.resume;
        const cleanName =
          name.lastIndexOf(".") !== -1
            ? name.substring(0, name.lastIndexOf("."))
            : name;

        return {
          ...r,
          resume: cleanName,
        };
      });

      setResults(cleanedResults || []);

      return res.data;
    } catch (err) {
      setError(err.response?.data || err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { results, loading, error, analyze };
}
