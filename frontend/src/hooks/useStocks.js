import { useState, useEffect, useRef } from "react";
import { fetchStocks, fetchSectors } from "../utils/api";

export function useStocks() {
  const [stocks, setStocks]             = useState([]);
  const [sectors, setSectors]           = useState(["All"]);
  const [loading, setLoading]           = useState(false);
  const [backendLoading, setBackendLoading] = useState(false);
  const [error, setError]               = useState(null);
  const [total, setTotal]               = useState(0);
  const [lastUpdated, setLastUpdated]   = useState(null);
  const pollRef = useRef(null);

  const [filters, setFilters] = useState({
    aboveDMA: false, minRSI: "", maxRSI: "",
    volumeBreakout: false, consolidationBreakout: false, sector: "All",
  });

  async function load(force = false) {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchStocks(filters, force);
      setStocks(data.stocks || []);
      setTotal(data.total  || 0);
      setBackendLoading(!!data.isLoading);
      if (data.lastUpdated) setLastUpdated(data.lastUpdated);
      return data;
    } catch (e) {
      setError("Cannot connect to backend. Is it running on port 3001?");
      return { stocks: [], isLoading: false };
    } finally {
      setLoading(false);
    }
  }

  // Poll every 8s while backend is still loading stocks
  function startPolling() {
    if (pollRef.current) return;
    pollRef.current = setInterval(async () => {
      try {
        const data = await fetchStocks(filters, false);
        setStocks(data.stocks || []);
        setTotal(data.total  || 0);
        setBackendLoading(!!data.isLoading);
        if (data.lastUpdated) setLastUpdated(data.lastUpdated);
        // Stop when backend is done
        if (!data.isLoading && (data.stocks || []).length > 0) {
          clearInterval(pollRef.current);
          pollRef.current = null;
          setBackendLoading(false);
        }
      } catch { /* keep polling */ }
    }, 8000);
  }

  useEffect(() => {
    load(false).then((data) => {
      if (data.isLoading || (data.stocks || []).length === 0) {
        setBackendLoading(true);
        startPolling();
      }
    });
    fetchSectors().then(setSectors).catch(() => {});
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, []);

  useEffect(() => {
    if (lastUpdated) load(false);
  }, [filters]);

  const forceRefresh = () => {
    if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null; }
    load(true).then((data) => {
      if (data.isLoading) { setBackendLoading(true); startPolling(); }
    });
  };

  return {
    stocks, sectors, loading, backendLoading, error, total,
    lastUpdated, filters, setFilters, forceRefresh,
  };
}
