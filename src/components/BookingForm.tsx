import React, { useState } from "react";
import { SERVICES, DENTISTS, TIME_SLOTS } from "../data";
import { Calendar, Clock, AlertCircle, Heart, CheckCircle2, User, Mail, Phone, FileText } from "lucide-react";

interface BookingFormProps {
  onBookingSuccess: () => void;
  defaultEmail?: string;
}

export default function BookingForm({ onBookingSuccess, defaultEmail = "" }: BookingFormProps) {
  const [formData, setFormData] = useState({
    patient_name: "",
    patient_email: defaultEmail || "",
    patient_phone: "",
    appointment_date: "",
    time_slot: TIME_SLOTS[0],
    service_type: SERVICES[0].name,
    dentist_name: DENTISTS[0].name,
    notes: "",
  });

  const [errorMessage, setErrorMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccess(false);

    if (!formData.patient_name || !formData.patient_email || !formData.appointment_date) {
      setErrorMessage("Please complete all required fields (Name, Email, and Preferred Date).");
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to create appointment.");
      }

      setSuccess(true);
      // Reset form variables while keeping the patient credentials for convenience
      setFormData({
        patient_name: formData.patient_name,
        patient_email: formData.patient_email,
        patient_phone: formData.patient_phone,
        appointment_date: "",
        time_slot: TIME_SLOTS[0],
        service_type: SERVICES[0].name,
        dentist_name: DENTISTS[0].name,
        notes: "",
      });

      setTimeout(() => {
        onBookingSuccess();
      }, 3000);
    } catch (err: any) {
      setErrorMessage(err.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
      <div className="bg-gradient-to-r from-teal-800 to-emerald-800 p-6 text-white text-center space-y-1">
        <Heart className="w-8 h-8 mx-auto text-emerald-300 animate-pulse mb-1" />
        <h2 className="text-2xl font-bold">Schedule an Appointment</h2>
        <p className="text-teal-100 text-xs text-balance">
          Select your specialty, chosen practitioner, and timing. Our administrative division will verify the slot.
        </p>
      </div>

      <div className="p-6">
        {success ? (
          <div className="text-center py-8 space-y-4">
            <CheckCircle2 className="w-16 h-16 mx-auto text-emerald-500 animate-bounce" />
            <h3 className="text-xl font-bold text-slate-900">Appointment Registered!</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
              Your appointment request is pending confirmation. You can review and monitor the status under the 
              <strong className="text-teal-800 font-semibold"> My Patient Portal</strong> tab. Redirecting...
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {errorMessage && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl flex items-start gap-2 text-xs">
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Patient Name */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5 label-id">
                <User className="w-3.5 h-3.5 text-slate-400" /> Patient Full Name <span className="text-red-500">*</span>
              </label>
              <input
                id="booking-name"
                type="text"
                required
                value={formData.patient_name}
                onChange={(e) => setFormData({ ...formData, patient_name: e.target.value })}
                placeholder="Emma Watson"
                className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs text-slate-800 focus:ring-1 focus:ring-teal-500 outline-none"
              />
            </div>

            {/* Email & Phone */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5 label-id">
                  <Mail className="w-3.5 h-3.5 text-slate-400" /> Email Address <span className="text-red-500">*</span>
                </label>
                <input
                  id="booking-email"
                  type="email"
                  required
                  value={formData.patient_email}
                  onChange={(e) => setFormData({ ...formData, patient_email: e.target.value })}
                  placeholder="emma@example.com"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs text-slate-800 focus:ring-1 focus:ring-teal-500 outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5 label-id">
                  <Phone className="w-3.5 h-3.5 text-slate-400" /> Phone Number
                </label>
                <input
                  id="booking-phone"
                  type="tel"
                  value={formData.patient_phone}
                  onChange={(e) => setFormData({ ...formData, patient_phone: e.target.value })}
                  placeholder="+1 (555) 019-2834"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs text-slate-800 focus:ring-1 focus:ring-teal-500 outline-none"
                />
              </div>
            </div>

            {/* Services & Dentist selection */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5 label-id">
                  Treatment / Service
                </label>
                <select
                  id="booking-service"
                  value={formData.service_type}
                  onChange={(e) => setFormData({ ...formData, service_type: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs text-slate-800 focus:ring-1 focus:ring-teal-500 outline-none"
                >
                  {SERVICES.map((s, idx) => (
                    <option key={idx} value={s.name}>{s.name} ({s.priceRange})</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5 label-id">
                  Doctor / Practitioner
                </label>
                <select
                  id="booking-dentist"
                  value={formData.dentist_name}
                  onChange={(e) => setFormData({ ...formData, dentist_name: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs text-slate-800 focus:ring-1 focus:ring-teal-500 outline-none"
                >
                  {DENTISTS.map((d, idx) => (
                    <option key={idx} value={d.name}>{d.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Date & Time Slot selection */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5 label-id">
                  <Calendar className="w-3.5 h-3.5 text-teal-600" /> Preferred Date <span className="text-red-500">*</span>
                </label>
                <input
                  id="booking-date"
                  type="date"
                  required
                  min={new Date().toISOString().split("T")[0]}
                  value={formData.appointment_date}
                  onChange={(e) => setFormData({ ...formData, appointment_date: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs text-slate-800 focus:ring-1 focus:ring-teal-500 outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5 label-id">
                  <Clock className="w-3.5 h-3.5 text-teal-600" /> Preferred Time Slot
                </label>
                <select
                  id="booking-timeslot"
                  value={formData.time_slot}
                  onChange={(e) => setFormData({ ...formData, time_slot: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs text-slate-800 focus:ring-1 focus:ring-teal-500 outline-none"
                >
                  {TIME_SLOTS.map((slot, idx) => (
                    <option key={idx} value={slot}>{slot}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Additional Notes */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5 label-id">
                <FileText className="w-3.5 h-3.5 text-slate-400" /> Specific Symptoms / Notes (Optional)
              </label>
              <textarea
                id="booking-notes"
                rows={3}
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Mention any sensitivities, pain indices, previous procedures, or general comments..."
                className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs text-slate-800 focus:ring-1 focus:ring-teal-500 outline-none resize-none"
              />
            </div>

            {/* Action buttons */}
            <button
              id="submit-booking-appointment-btn"
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-teal-800 hover:bg-teal-950 text-white font-bold rounded-xl text-xs tracking-wider transition-all cursor-pointer shadow-md disabled:bg-slate-400"
            >
              {submitting ? "Transmitting Reservation Request..." : "Secure My Reservation Slot"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
