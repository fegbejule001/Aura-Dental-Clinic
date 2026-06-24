import React, { useState, useEffect } from "react";
import { Appointment, Treatment } from "../types";
import { Calendar, ShieldAlert, History, Filter, Search, RefreshCw, FileText, Clock, UserCheck, DollarSign, LogIn } from "lucide-react";

interface PatientPortalProps {
  userEmail: string;
  setUserEmail: (email: string) => void;
}

export default function PatientPortal({ userEmail, setUserEmail }: PatientPortalProps) {
  const [emailInput, setEmailInput] = useState(userEmail || "fegbejule001@gmail.com");
  const [isAuthenticated, setIsAuthenticated] = useState(!!userEmail);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [treatments, setTreatments] = useState<Treatment[]>([]);
  const [loading, setLoading] = useState(false);
  
  // Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    if (isAuthenticated && userEmail) {
      fetchPortalData();
    }
  }, [isAuthenticated, userEmail]);

  const fetchPortalData = async () => {
    setLoading(true);
    try {
      const [appointmentsRes, treatmentsRes] = await Promise.all([
        fetch(`/api/appointments?email=${userEmail}`),
        fetch(`/api/treatments?email=${userEmail}`),
      ]);

      if (appointmentsRes.ok) {
        const apts = await appointmentsRes.json();
        setAppointments(apts);
      }
      if (treatmentsRes.ok) {
        const treats = await treatmentsRes.json();
        setTreatments(treats);
      }
    } catch (err) {
      console.error("Error fetching portal indices:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (emailInput.trim()) {
      setUserEmail(emailInput.trim());
      setIsAuthenticated(true);
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setAppointments([]);
    setTreatments([]);
  };

  // Filter computations
  const filteredAppointments = appointments.filter((apt) => {
    const matchesSearch = 
      apt.service_type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      apt.dentist_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (apt.notes && apt.notes.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus = statusFilter === "all" || apt.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusStyle = (status: string) => {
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

  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto bg-white border border-slate-200 rounded-3xl p-8 shadow-sm space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-xl bg-teal-100 flex items-center justify-center text-teal-800 mx-auto">
            <LogIn className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Patient Portal Login</h2>
          <p className="text-xs text-slate-500">
            Access your appointments record, historical summaries, and treatment costs instantly.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 label-id">Patient Email Address</label>
            <input
              id="portal-email-login"
              type="email"
              required
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              placeholder="fegbejule001@gmail.com"
              className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs text-slate-800 focus:ring-1 focus:ring-teal-500 outline-none"
            />
          </div>

          <button
            id="portal-login-btn"
            type="submit"
            className="w-full py-2.5 bg-teal-850 hover:bg-teal-950 text-white font-bold rounded-xl text-xs transition cursor-pointer"
          >
            Access My Secure Portal
          </button>
        </form>

        <div className="p-3 bg-teal-50/50 border border-teal-100 rounded-xl text-[11px] text-teal-800 leading-normal">
          💡 <strong>Demo Info:</strong> Pressing submit with <strong className="underline">fegbejule001@gmail.com</strong> will open up the pre-populated clinical demo charts!
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Portal Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xs">
        <div className="space-y-1">
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Welcome to Your Portal</h2>
          <p className="text-xs text-slate-500">
            Securely logged in as: <strong className="text-slate-800 font-bold">{userEmail}</strong>
          </p>
        </div>
        <div className="flex gap-2">
          <button
            id="portal-refresh-btn"
            onClick={fetchPortalData}
            title="Refresh database records"
            disabled={loading}
            className="p-2 bg-slate-50 border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-lg shrink-0 transition cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
          <button
            id="portal-logout-btn"
            onClick={handleLogout}
            className="px-4 py-2 bg-slate-100 font-bold text-slate-700 text-xs rounded-lg hover:bg-slate-200 transition cursor-pointer border border-slate-200"
          >
            Change Patient Account
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Appointments column */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <h3 className="text-xl font-bold text-slate-930 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-teal-800" /> Booked Appointments ({filteredAppointments.length})
            </h3>

            {/* Quick Search and Filter bar */}
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              {/* Search */}
              <div className="relative flex-1 sm:w-48">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  id="portal-search-input"
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search dentist, service..."
                  className="w-full bg-white border border-slate-250 rounded-lg pl-8 pr-2 py-1.5 text-xs text-slate-800 focus:ring-1 focus:ring-teal-500 outline-none"
                />
              </div>
              {/* Status */}
              <select
                id="portal-status-filter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-white border border-slate-250 rounded-lg px-2 py-1.5 text-xs text-slate-700 focus:ring-1 focus:ring-teal-500 outline-none shrink-0"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1, 2].map((i) => (
                <div key={i} className="h-28 bg-slate-50 border border-slate-100 rounded-xl animate-pulse"></div>
              ))}
            </div>
          ) : filteredAppointments.length === 0 ? (
            <div className="text-center py-12 bg-white border border-dashed border-slate-350 rounded-2xl space-y-2">
              <ShieldAlert className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-slate-600 font-medium text-sm">No appointments matching filters found.</p>
              <p className="text-xs text-slate-400">If you have newly requested ones, check if you typed your registered email correctly!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredAppointments.map((apt) => (
                <div
                  key={apt.id}
                  className="bg-white border border-slate-100 rounded-2xl shadow-xs overflow-hidden flex flex-col justify-between"
                >
                  <div className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-extrabold text-slate-900">{apt.service_type}</span>
                        <span className={`text-[10px] font-extrabold border px-2 py-0.5 rounded-full uppercase tracking-wider ${getStatusStyle(apt.status)}`}>
                          {apt.status}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-xs text-slate-600">
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>{apt.appointment_date} at <strong>{apt.time_slot}</strong></span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <UserCheck className="w-3.5 h-3.5 text-teal-800" />
                          <span>Practitioner: <strong>{apt.dentist_name}</strong></span>
                        </div>
                      </div>

                      {apt.notes && (
                        <p className="text-xs text-slate-500 bg-slate-50 p-2.5 rounded-lg border border-slate-100 italic">
                          "Notes: {apt.notes}"
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="bg-slate-50 border-t border-slate-100 px-5 py-2.5 flex justify-between items-center text-[10px] text-slate-400">
                    <span>Reference ID: {apt.id}</span>
                    <span>Requested: {apt.created_at ? new Date(apt.created_at).toLocaleDateString() : "Just Now"}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Treatment History column */}
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-slate-930 flex items-center gap-2">
            <History className="w-5 h-5 text-teal-800" /> Clinical History ({treatments.length})
          </h3>

          {loading ? (
            <div className="h-40 bg-slate-100 rounded-xl animate-pulse"></div>
          ) : treatments.length === 0 ? (
            <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200 text-center space-y-1">
              <p className="text-xs text-slate-600 font-semibold">No treatment logs found</p>
              <p className="text-[10px] text-slate-500 leading-normal">
                Treatment history logs are populated here after checkups or procedure completions by the doctor.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {treatments.map((t) => (
                <div key={t.id} className="bg-gradient-to-br from-teal-950 to-slate-900 text-white rounded-2xl p-5 shadow-xs relative overflow-hidden border border-teal-850/30">
                  <div className="absolute top-0 right-0 p-3 bg-emerald-500/20 text-emerald-300 rounded-bl-xl font-mono text-[10px] uppercase font-bold flex items-center">
                    <DollarSign className="w-3 h-3" /> {t.cost} USD
                  </div>

                  <div className="space-y-3">
                    <div>
                      <h4 className="font-bold text-sm text-teal-200">{t.treatment_name}</h4>
                      <p className="text-[10px] text-slate-300">Performed {t.date ? new Date(t.date).toLocaleDateString() : ""}</p>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[10px] text-teal-300">Practitioner</span>
                      <p className="text-xs font-semibold">{t.dentist_name}</p>
                    </div>

                    {t.notes && (
                      <div className="text-[11px] text-slate-200 border-t border-white/10 pt-2 italic">
                        "{t.notes}"
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
