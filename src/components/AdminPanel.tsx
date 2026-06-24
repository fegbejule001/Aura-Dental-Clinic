import React, { useState, useEffect } from "react";
import { Appointment, Treatment } from "../types";
import { Calendar, UserCheck, Shield, FileSpreadsheet, Check, X, RefreshCw, MessageSquare, Plus, DollarSign, ListFilter, Search } from "lucide-react";
import { TIME_SLOTS, DENTISTS } from "../data";

export default function AdminPanel() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(false);
  const [showAddTreatmentModal, setShowAddTreatmentModal] = useState(false);
  const [selectedApt, setSelectedApt] = useState<Appointment | null>(null);

  // New treatment record form values
  const [treatmentForm, setTreatmentForm] = useState({
    patient_email: "",
    treatment_name: "",
    dentist_name: DENTISTS[0].name,
    date: new Date().toISOString().split("T")[0],
    cost: "",
    notes: "",
  });

  const [tLoading, setTLoading] = useState(false);
  const [tSuccess, setTSuccess] = useState(false);
  const [tError, setTError] = useState("");

  // Filters
  const [adminSearch, setAdminSearch] = useState("");
  const [adminStatus, setAdminStatus] = useState("all");

  useEffect(() => {
    fetchAdminAppointments();
  }, []);

  const fetchAdminAppointments = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/appointments");
      if (res.ok) {
        const data = await res.json();
        setAppointments(data);
      }
    } catch (err) {
      console.error("Error fetching admin appointments:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/appointments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        setAppointments((prev) =>
          prev.map((apt) => (apt.id === id ? { ...apt, status: newStatus as any } : apt))
        );
      }
    } catch (err) {
      console.error("Error setting appointment status:", err);
    }
  };

  const handleOpenTreatmentModal = (apt: Appointment) => {
    setSelectedApt(apt);
    setTreatmentForm({
      patient_email: apt.patient_email,
      treatment_name: apt.service_type,
      dentist_name: apt.dentist_name,
      date: new Date().toISOString().split("T")[0],
      cost: apt.service_type.includes("Hygiene") ? "120" : "185",
      notes: apt.notes || "",
    });
    setTSuccess(false);
    setTError("");
    setShowAddTreatmentModal(true);
  };

  const handleAddTreatmentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!treatmentForm.patient_email || !treatmentForm.treatment_name || !treatmentForm.cost) {
      setTError("Please make sure all primary parameters are completed.");
      return;
    }

    setTLoading(true);
    setTError("");

    try {
      const res = await fetch("/api/treatments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...treatmentForm,
          cost: Number(treatmentForm.cost),
        }),
      });

      if (res.ok) {
        setTSuccess(true);
        // Also update the appointment status to completed!
        if (selectedApt) {
          await handleUpdateStatus(selectedApt.id, "completed");
        }
        setTimeout(() => {
          setShowAddTreatmentModal(false);
          setSelectedApt(null);
        }, 2000);
      } else {
        const data = await res.json();
        setTError(data.error || "Failed to log treatment.");
      }
    } catch (err) {
      setTError("Error communicating with servers. Try again.");
    } finally {
      setTLoading(false);
    }
  };

  // Filter application
  const filteredApts = appointments.filter((apt) => {
    const matchesSearch = 
      apt.patient_name.toLowerCase().includes(adminSearch.toLowerCase()) ||
      apt.patient_email.toLowerCase().includes(adminSearch.toLowerCase()) ||
      apt.service_type.toLowerCase().includes(adminSearch.toLowerCase());
    
    const matchesStatus = adminStatus === "all" || apt.status === adminStatus;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "bg-emerald-50 text-emerald-800 border-emerald-200";
      case "completed":
        return "bg-blue-50 text-blue-800 border-blue-200";
      case "cancelled":
        return "bg-red-50 text-red-800 border-red-200";
      default:
        return "bg-amber-50 text-amber-800 border-amber-200";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-slate-800 text-teal-400 rounded-xl">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold">Practitioner Management Panel</h2>
            <p className="text-xs text-slate-400">Verify scheduling queues, authorize pending slots, and insert historical care records.</p>
          </div>
        </div>
        <button
          id="admin-refresh-list-btn"
          onClick={fetchAdminAppointments}
          disabled={loading}
          className="flex items-center gap-1.5 px-4 py-2 bg-slate-800 hover:bg-slate-750 font-bold text-xs rounded-xl text-teal-300 transition cursor-pointer self-start md:self-auto shrink-0 border border-slate-700"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh Queue
        </button>
      </div>

      {/* Primary Scheduling Audit view */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
        {/* Filters and search banner */}
        <div className="p-4 bg-slate-50 border-b border-slate-100 flex flex-col md:flex-row items-center justify-between gap-4">
          <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-teal-800" /> Active Scheduling Calendar Queue ({filteredApts.length})
          </h3>

          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            {/* Search */}
            <div className="relative flex-1 md:w-56">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                id="admin-search-queue-input"
                type="text"
                value={adminSearch}
                onChange={(e) => setAdminSearch(e.target.value)}
                placeholder="Search patient, email, service..."
                className="w-full bg-white border border-slate-300 rounded-lg pl-8 pr-2 py-1.5 text-xs text-slate-800 focus:ring-1 focus:ring-teal-500 outline-none"
              />
            </div>
            {/* Status */}
            <select
              id="admin-status-dropdown"
              value={adminStatus}
              onChange={(e) => setAdminStatus(e.target.value)}
              className="bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-xs text-slate-700/80 focus:ring-1 focus:ring-teal-500 outline-none shrink-0"
            >
              <option value="all">All States</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        {/* Big Table */}
        {loading ? (
          <div className="py-20 text-center space-y-2">
            <RefreshCw className="w-8 h-8 animate-spin text-teal-800 mx-auto" />
            <p className="text-xs text-slate-500">Querying database...</p>
          </div>
        ) : filteredApts.length === 0 ? (
          <div className="py-16 text-center text-slate-500 text-sm italic">
            No scheduling records found.
          </div>
        ) : (
          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100/50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                  <th className="p-4">Patient Attributes</th>
                  <th className="p-4">Requested Session</th>
                  <th className="p-4">Practitioner</th>
                  <th className="p-4 text-center">Status</th>
                  <th className="p-4 text-right">Care Operations</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredApts.map((apt) => (
                  <tr key={apt.id} className="hover:bg-slate-50/50 transition duration-150">
                    {/* Patient detail */}
                    <td className="p-4">
                      <div className="space-y-0.5">
                        <h4 className="font-bold text-slate-800 text-sm">{apt.patient_name}</h4>
                        <div className="text-[11px] text-slate-500 flex flex-col">
                          <span>Email: {apt.patient_email}</span>
                          {apt.patient_phone && <span>Tel: {apt.patient_phone}</span>}
                        </div>
                      </div>
                    </td>

                    {/* Appt detail */}
                    <td className="p-4">
                      <div className="space-y-0.5">
                        <p className="font-semibold text-slate-900 text-xs">{apt.service_type}</p>
                        <p className="text-[11px] text-slate-500 font-medium">
                          {apt.appointment_date} at <strong className="text-slate-800">{apt.time_slot}</strong>
                        </p>
                      </div>
                    </td>

                    {/* Practitioner detail */}
                    <td className="p-4">
                      <span className="font-semibold text-teal-850 px-2 py-0.5 bg-teal-50 rounded">
                        {apt.dentist_name}
                      </span>
                    </td>

                    {/* Status badge */}
                    <td className="p-4 text-center">
                      <span className={`inline-block border px-2 py-0.5 rounded-full uppercase tracking-wider font-extrabold text-[10px] ${getStatusColor(apt.status)}`}>
                        {apt.status}
                      </span>
                    </td>

                    {/* Operations buttons */}
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-1.5 flex-wrap">
                        {apt.status === "pending" && (
                          <>
                            <button
                              id={`approve-apt-${apt.id}`}
                              onClick={() => handleUpdateStatus(apt.id, "approved")}
                              title="Approve Timing Slot"
                              className="p-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg transition cursor-pointer border border-emerald-200"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                            <button
                              id={`cancel-apt-${apt.id}`}
                              onClick={() => handleUpdateStatus(apt.id, "cancelled")}
                              title="Deny / Cancel Appointment"
                              className="p-1.5 bg-red-50 text-red-700 hover:bg-red-100 rounded-lg transition cursor-pointer border border-red-200"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </>
                        )}

                        {apt.status === "approved" && (
                          <button
                            id={`complete-apt-log-${apt.id}`}
                            onClick={() => handleOpenTreatmentModal(apt)}
                            className="px-2.5 py-1.5 bg-teal-800 text-white font-bold rounded-lg hover:bg-teal-950 transition cursor-pointer flex items-center gap-1"
                          >
                            <Plus className="w-3.5 h-3.5" /> Post Treatment Report
                          </button>
                        )}
                        
                        {apt.status === "completed" && (
                          <span className="text-[10px] text-slate-400 font-semibold italic select-none">
                            Treatment logged ✓
                          </span>
                        )}

                        {apt.status === "cancelled" && (
                          <span className="text-[10px] text-red-400 font-semibold select-none">
                            Cancelled
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Treatment modal Dialog */}
      {showAddTreatmentModal && selectedApt && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl overflow-hidden shadow-xl w-full max-w-lg border border-slate-100">
            {/* Modal Head */}
            <div className="bg-gradient-to-r from-teal-900 to-slate-900 text-white p-5 flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-base">Post Clinical Treatment Form</h3>
                <p className="text-[11px] text-teal-200">Log verified procedure parameters for: {selectedApt.patient_name}</p>
              </div>
              <button
                id="close-treatment-modal-btn"
                onClick={() => setShowAddTreatmentModal(false)}
                className="text-white hover:text-slate-300 font-extrabold cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleAddTreatmentSubmit} className="p-6 space-y-4 text-xs">
              {tError && (
                <div className="p-3 bg-red-50 border border-red-100 text-red-800 rounded-xl">
                  {tError}
                </div>
              )}

              {tSuccess ? (
                <div className="py-8 text-center space-y-3">
                  <span className="w-12 h-12 bg-emerald-100 text-emerald-800 rounded-full flex items-center justify-center mx-auto text-xl font-bold">✓</span>
                  <p className="font-bold text-slate-800">Care Audit Successfully Filed!</p>
                  <p className="text-[11px] text-slate-500">Updating active schedule and synching metrics with Supabase.</p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="font-bold text-slate-700 label-id">Patient Email</label>
                      <input
                        id="treatment-item-email"
                        type="email"
                        required
                        disabled
                        value={treatmentForm.patient_email}
                        className="w-full bg-slate-50 border border-slate-300 p-2 rounded-lg text-slate-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-slate-700 label-id">Treatment Performed</label>
                      <input
                        id="treatment-item-name"
                        type="text"
                        required
                        value={treatmentForm.treatment_name}
                        onChange={(e) => setTreatmentForm({ ...treatmentForm, treatment_name: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-300 p-2 rounded-lg text-slate-850"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="font-bold text-slate-700 label-id">Practitioner / Doctor</label>
                      <select
                        id="treatment-item-doctor"
                        value={treatmentForm.dentist_name}
                        onChange={(e) => setTreatmentForm({ ...treatmentForm, dentist_name: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-300 p-2 rounded-lg text-slate-800"
                      >
                        {DENTISTS.map((d, index) => (
                          <option key={index} value={d.name}>{d.name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-slate-700 label-id">Treatment Fee (USD)</label>
                      <div className="relative">
                        <span className="absolute left-2.5 top-1/2 -translate-y-1/2 font-bold text-slate-400">$</span>
                        <input
                          id="treatment-item-fee"
                          type="number"
                          required
                          value={treatmentForm.cost}
                          onChange={(e) => setTreatmentForm({ ...treatmentForm, cost: e.target.value })}
                          className="w-full bg-slate-50 border border-slate-300 pl-6 pr-2 p-2 rounded-lg text-slate-850"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 label-id">Procedure Notes & Advice</label>
                    <textarea
                      id="treatment-item-notes"
                      rows={3}
                      value={treatmentForm.notes}
                      onChange={(e) => setTreatmentForm({ ...treatmentForm, notes: e.target.value })}
                      placeholder="Detail recovery instructions, sensitivity advisories, or dental health review info..."
                      className="w-full bg-slate-50 border border-slate-300 p-2 rounded-lg text-slate-800 resize-none"
                    />
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex justify-end gap-2">
                    <button
                      id="cancel-treatment-add-btn"
                      type="button"
                      onClick={() => setShowAddTreatmentModal(false)}
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg cursor-pointer"
                    >
                      Dismiss
                    </button>
                    <button
                      id="save-treatment-add-btn"
                      type="submit"
                      disabled={tLoading}
                      className="px-4 py-2 bg-teal-800 text-white font-bold rounded-lg hover:bg-teal-950 transition cursor-pointer"
                    >
                      {tLoading ? "Archiving..." : "Register Clinical History"}
                    </button>
                  </div>
                </>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
