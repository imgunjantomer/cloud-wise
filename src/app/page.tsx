"use client";

import { useState } from "react";
import { TRAFFIC_TEMPLATES } from "@/app/lib/config";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Cloud, Server, DollarSign, Activity, Save, Printer } from "lucide-react";

export default function Home() {
  const [name, setName] = useState("ABES Startup ERP");
  const [users, setUsers] = useState(120);
  const [storageGb, setStorageGb] = useState(100);
  const [dataOutGb, setDataOutGb] = useState(200);
  const [needsOsControl, setNeedsOsControl] = useState(false);
  const [dataOnCampus, setDataOnCampus] = useState(false);
  const [template, setTemplate] = useState("College ERP");
  const [trafficCurve, setTrafficCurve] = useState<number[]>(
    TRAFFIC_TEMPLATES["College ERP"]
  );

  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [savedUrl, setSavedUrl] = useState("");
  const [error, setError] = useState("");

  function handleTemplateChange(t: string) {
    setTemplate(t);
    setTrafficCurve(TRAFFIC_TEMPLATES[t]);
  }

  async function handleEstimate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSavedUrl("");
    try {
      const res = await fetch("/api/estimate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          users: Number(users),
          trafficCurve,
          storageGb: Number(storageGb),
          dataOutGb: Number(dataOutGb),
          needsOsControl,
          dataOnCampus,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to estimate");
      setResult(data.result);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    setError("");
    try {
      const res = await fetch("/api/scenarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          users: Number(users),
          trafficCurve,
          storageGb: Number(storageGb),
          dataOutGb: Number(dataOutGb),
          needsOsControl,
          dataOnCampus,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save scenario");
      setSavedUrl(`${window.location.origin}/scenario/${data.id}`);
    } catch (err: any) {
      setError(err.message);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 p-6 md:p-10">
      <div className="max-w-6xl mx-auto space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b pb-4">
          <div className="flex items-center gap-3">
            <Cloud className="w-8 h-8 text-blue-600" />
            <div>
              <h1 className="text-2xl font-bold">CloudWise</h1>
              <p className="text-sm text-slate-600">
                ABES Cloud Service-Model, Cost & Elasticity Advisor
              </p>
            </div>
          </div>
          <div className="flex gap-2 print:hidden">
            <button
              onClick={() => window.print()}
              className="flex items-center gap-1.5 px-3 py-2 text-sm rounded-lg border bg-white hover:bg-slate-100"
            >
              <Printer className="w-4 h-4" /> Export PDF
            </button>
          </div>
        </header>

        <form
          onSubmit={handleEstimate}
          className="bg-white rounded-xl border p-6 shadow-sm space-y-4"
        >
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Server className="w-5 h-5 text-blue-600" /> Workload Details
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Scenario Name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full border rounded-lg px-3 py-2 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Users</label>
              <input
                type="number"
                min={1}
                value={users}
                onChange={(e) => setUsers(Number(e.target.value))}
                className="w-full border rounded-lg px-3 py-2 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Storage (GB)</label>
              <input
                type="number"
                min={0}
                value={storageGb}
                onChange={(e) => setStorageGb(Number(e.target.value))}
                className="w-full border rounded-lg px-3 py-2 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Data Out (GB/mo)</label>
              <input
                type="number"
                min={0}
                value={dataOutGb}
                onChange={(e) => setDataOutGb(Number(e.target.value))}
                className="w-full border rounded-lg px-3 py-2 text-sm"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
            <div>
              <label className="block text-sm font-medium mb-1">
                24-Hour Traffic Template
              </label>
              <select
                value={template}
                onChange={(e) => handleTemplateChange(e.target.value)}
                className="w-full border rounded-lg px-3 py-2 text-sm bg-white"
              >
                {Object.keys(TRAFFIC_TEMPLATES).map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <label className="flex items-center gap-2 text-sm pt-5">
              <input
                type="checkbox"
                checked={needsOsControl}
                onChange={(e) => setNeedsOsControl(e.target.checked)}
              />
              Needs OS-level control
            </label>
            <label className="flex items-center gap-2 text-sm pt-5">
              <input
                type="checkbox"
                checked={dataOnCampus}
                onChange={(e) => setDataOnCampus(e.target.checked)}
              />
              Data must stay on campus
            </label>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? "Calculating..." : "Analyze & Simulate"}
            </button>
            {result && (
              <button
                type="button"
                onClick={handleSave}
                className="flex items-center gap-1.5 border border-blue-600 text-blue-600 px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-50"
              >
                <Save className="w-4 h-4" /> Save Scenario
              </button>
            )}
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}
          {savedUrl && (
            <p className="text-sm text-green-700 bg-green-50 p-2 rounded">
              Saved! Shareable ID link:{" "}
              <span className="font-mono">{savedUrl}</span>
            </p>
          )}
        </form>

        {result && (
          <div className="space-y-6">
            {/* Recommendation Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white border rounded-xl p-5 shadow-sm">
                <p className="text-xs uppercase text-slate-500 font-semibold">
                  Recommended Service Model
                </p>
                <p className="text-2xl font-bold text-blue-600 mt-1">
                  {result.recommendation.serviceModel}
                </p>
                <p className="text-sm text-slate-600 mt-1">
                  {result.recommendation.serviceReason}
                </p>
              </div>
              <div className="bg-white border rounded-xl p-5 shadow-sm">
                <p className="text-xs uppercase text-slate-500 font-semibold">
                  Recommended Deployment Model
                </p>
                <p className="text-2xl font-bold text-emerald-600 mt-1">
                  {result.recommendation.deploymentModel}
                </p>
                <p className="text-sm text-slate-600 mt-1">
                  {result.recommendation.deploymentReason}
                </p>
              </div>
            </div>

            {/* Cost Comparison Table */}
            <div className="bg-white border rounded-xl p-6 shadow-sm overflow-x-auto">
              <h3 className="text-lg font-semibold flex items-center gap-2 mb-4">
                <DollarSign className="w-5 h-5 text-emerald-600" /> Monthly Cost Comparison (30 Days)
              </h3>
              <table className="w-full text-sm text-left border-collapse">
                <thead>
                  <tr className="border-b bg-slate-50">
                    <th className="p-3">Option</th>
                    <th className="p-3">Compute (₹)</th>
                    <th className="p-3">Storage (₹)</th>
                    <th className="p-3">Transfer Out (₹)</th>
                    <th className="p-3 font-bold">Total Monthly (₹)</th>
                  </tr>
                </thead>
                <tbody>
                  {result.costs.map((row: any) => (
                    <tr key={row.option} className="border-b hover:bg-slate-50">
                      <td className="p-3 font-medium">{row.option}</td>
                      <td className="p-3">₹{row.compute.toLocaleString("en-IN")}</td>
                      <td className="p-3">₹{row.storage.toLocaleString("en-IN")}</td>
                      <td className="p-3">₹{row.transfer.toLocaleString("en-IN")}</td>
                      <td className="p-3 font-bold text-blue-700">
                        ₹{row.total.toLocaleString("en-IN")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Elasticity Simulator Chart */}
            <div className="bg-white border rounded-xl p-6 shadow-sm space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Activity className="w-5 h-5 text-purple-600" /> 24-Hour Elasticity Simulator
                </h3>
                <div className="flex flex-wrap gap-3 text-xs font-medium">
                  <span className="bg-amber-50 text-amber-800 px-3 py-1 rounded-full">
                    Over-provisioning Waste: {result.elasticity.overProvisionWastePct}%
                  </span>
                  <span className="bg-emerald-50 text-emerald-800 px-3 py-1 rounded-full">
                    Saved by Scaling: ₹{result.elasticity.monthlySaved.toLocaleString("en-IN")}/mo
                  </span>
                  <span className="bg-red-50 text-red-800 px-3 py-1 rounded-full">
                    SLA Breach Hours:{" "}
                    {result.elasticity.slaBreachHours.length > 0
                      ? result.elasticity.slaBreachHours.join(", ")
                      : "None"}
                  </span>
                </div>
              </div>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={result.elasticity.hourlyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="hour" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="stepAfter"
                      dataKey="needed"
                      name="Instances Needed"
                      stroke="#2563eb"
                      strokeWidth={2}
                    />
                    <Line
                      type="stepAfter"
                      dataKey="running"
                      name="Running (1h delay)"
                      stroke="#dc2626"
                      strokeWidth={2}
                    />
                    <Line
                      type="monotone"
                      dataKey="fixed"
                      name="Fixed Peak Provisioning"
                      stroke="#64748b"
                      strokeDasharray="5 5"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}