import React, { useState, useEffect } from "react";
import { DENTISTS, SERVICES } from "../data";
import { Review } from "../types";
import { Star, Shield, Heart, Award, Sparkles, MessageCirclePlus, CheckCircle, Info } from "lucide-react";
import { motion } from "motion/react";

interface HomeViewProps {
  onNavigate: (tab: string) => void;
  configStatus: any;
}

export default function HomeView({ onNavigate, configStatus }: HomeViewProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [newReview, setNewReview] = useState({ name: "", rating: 5, comment: "" });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(false);

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      const res = await fetch("/api/reviews");
      if (res.ok) {
        const data = await res.json();
        setReviews(data);
      }
    } catch (err) {
      console.error("Error fetching reviews:", err);
    } finally {
      setReviewsLoading(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReview.name || !newReview.comment) return;

    setSubmittingReview(true);
    setReviewSuccess(false);

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patient_name: newReview.name,
          rating: Number(newReview.rating),
          comment: newReview.comment,
        }),
      });

      if (res.ok) {
        setNewReview({ name: "", rating: 5, comment: "" });
        setReviewSuccess(true);
        fetchReviews();
        setTimeout(() => setReviewSuccess(false), 5000);
      }
    } catch (err) {
      console.error("Error submitting review:", err);
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="space-y-16">
      {/* Hero Banner */}
      <section className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-emerald-950 via-teal-900 to-slate-900 text-white p-8 md:p-16 shadow-xl">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:16px_16px]"></div>
        <div className="relative max-w-3xl space-y-6">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            <Sparkles className="w-3.5 h-3.5" /> Empowering Radiant Health
          </span>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white leading-tight">
            Crafting Healthy, <br/>
            <span className="text-teal-300">Beautiful Smiles</span> Daily
          </h1>
          <p className="text-lg text-teal-100 max-w-xl font-normal leading-relaxed">
            Welcome to Aura Dental, where state-of-the-art biological dentistry intersects 
            with comfortable, empathetic patient care. Let us revitalize your routine checkups.
          </p>
          <div className="flex flex-wrap gap-4 pt-4">
            <button
              id="book-now-hero-btn"
              onClick={() => onNavigate("book")}
              className="px-6 py-3 bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold rounded-xl shadow-lg transition-all duration-200 transform hover:-translate-y-0.5 flex items-center gap-2 cursor-pointer"
            >
              Book Consultation Now
            </button>
            <button
              id="triage-now-hero-btn"
              onClick={() => onNavigate("triage")}
              className="px-6 py-3 bg-white/10 hover:bg-white/15 text-white font-semibold rounded-xl border border-white/20 transition-all duration-200 flex items-center gap-2 cursor-pointer"
            >
              Ask AI Dentist Concierge
            </button>
          </div>
        </div>
      </section>

      {/* Database/Config Connection banner */}
      <section className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-teal-100 text-teal-800 rounded-lg">
            <Info className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-semibold text-slate-800 text-sm">Supabase Database Integration Status</h4>
            <p className="text-xs text-slate-500 mt-0.5">
              {configStatus.supabase.configured 
                ? `Successfully connected to Live Supabase database: ${configStatus.supabase.url}`
                : "Using high-performance in-memory fallbacks. Connect your Supabase keys under Secrets to enable full persistent cloudssync."}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className={`inline-block w-2.5 h-2.5 rounded-full ${configStatus.supabase.configured ? "bg-emerald-500 animate-pulse" : "bg-teal-400"}`}></span>
          <span className="text-xs font-semibold text-slate-700">
            {configStatus.supabase.configured ? "Live Database Sync Active" : "In-Memory Sandbox Mode"}
          </span>
        </div>
      </section>

      {/* Core Specialties & Badges */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm hover:shadow-md transition-all">
          <div className="w-12 h-12 rounded-xl bg-teal-100 flex items-center justify-center text-teal-700 mb-4">
            <Shield className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">Empathetic & Gentle</h3>
          <p className="text-slate-600 text-sm leading-relaxed">
            We actively accommodate high-anxiety clients. Our painless anesthetic techniques and sedation pathways ensure relaxing results.
          </p>
        </div>
        <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm hover:shadow-md transition-all">
          <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-700 mb-4">
            <Award className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">Advanced Diagnostics</h3>
          <p className="text-slate-600 text-sm leading-relaxed">
            Utilizing ultra-low-radiation digital scans, panoramic dental imagery, and computer-guided placement for precise outcomes.
          </p>
        </div>
        <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm hover:shadow-md transition-all">
          <div className="w-12 h-12 rounded-xl bg-sky-100 flex items-center justify-center text-sky-700 mb-4">
            <Heart className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">Biological Dentistry</h3>
          <p className="text-slate-600 text-sm leading-relaxed">
            Hypoallergenic composite resins, custom ceramics, metal-free alternatives, and holistic alignment to support bodily health.
          </p>
        </div>
      </section>

      {/* Services Menu */}
      <section className="space-y-6">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Our Premier Dental Services</h2>
          <p className="text-slate-500 text-sm">
            Tailored procedures focusing on health preservation, pain relief, and gorgeous smile transformations.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SERVICES.map((s, index) => (
            <div key={index} className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col justify-between hover:border-teal-300 hover:shadow-md transition-all group">
              <div className="space-y-4">
                <div className="flex justify-between items-start">
                  <h4 className="text-lg font-bold text-slate-900 group-hover:text-teal-800 transition-colors">{s.name}</h4>
                  <span className="text-xs font-semibold px-2.5 py-1 bg-teal-50 text-teal-800 rounded-md shrink-0">
                    {s.duration}
                  </span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed min-h-[48px]">{s.description}</p>
                <ul className="space-y-1.5 pt-2">
                  {s.features.map((f, fIdx) => (
                    <li key={fIdx} className="text-xs text-slate-600 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="pt-6 border-t border-slate-50 mt-6 flex justify-between items-center bg-slate-50/50 -mx-6 -mb-6 p-4 rounded-b-2xl">
                <span className="text-xs text-slate-500">Est. Price: <strong className="text-slate-800 text-sm">{s.priceRange}</strong></span>
                <span 
                  onClick={() => onNavigate("book")}
                  className="text-xs font-bold text-teal-700 hover:text-teal-900 hover:underline cursor-pointer flex items-center gap-0.5"
                >
                  Book Slot
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Dentist Personnel */}
      <section className="space-y-8 bg-slate-55/40 p-8 rounded-3xl border border-slate-100 bg-slate-50/30">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Meet Our Expert Clinicians</h2>
          <p className="text-slate-500 text-sm">
            Highly qualified providers committed to comfortable, state-of-the-art operations.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {DENTISTS.map((d, index) => (
            <div key={index} className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm flex flex-col md:flex-row">
              <img src={d.imageUrl} alt={d.name} className="w-full md:w-40 h-48 object-cover object-center" referrerPolicy="no-referrer" />
              <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-bold text-slate-900">{d.name}</h3>
                    <div className="flex items-center gap-0.5 text-amber-500">
                      <Star className="w-4 h-4 fill-amber-500" />
                      <span className="text-xs font-bold text-slate-700">{d.rating}</span>
                    </div>
                  </div>
                  <p className="text-xs font-semibold text-teal-700">{d.role}</p>
                  <p className="text-xs text-slate-500 leading-relaxed">{d.bio}</p>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {d.specialties.map((spec, specIdx) => (
                    <span key={specIdx} className="text-[10px] uppercase tracking-wide font-bold px-2 py-0.5 bg-slate-100 text-slate-600 rounded">
                      {spec}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Reviews Section */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Submitted reviews column */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            Patient Satisfaction Reviews ({reviews.length})
          </h2>
          {reviewsLoading ? (
            <div className="space-y-3">
              {[1, 2].map((n) => (
                <div key={n} className="bg-slate-100 animate-pulse h-28 rounded-2xl"></div>
              ))}
            </div>
          ) : reviews.length === 0 ? (
            <p className="text-slate-500 text-sm italic">No patient feedback submitted yet. Be the first!</p>
          ) : (
            <div className="space-y-4">
              {reviews.map((r, index) => (
                <div key={index} className="bg-white border border-slate-100 p-5 rounded-2xl shadow-xs space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">{r.patient_name}</h4>
                      <p className="text-[11px] text-slate-400">{r.date ? r.date.substring(0, 10) : ""}</p>
                    </div>
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-3.5 h-3.5 ${
                            star <= r.rating ? "fill-amber-500 text-amber-500" : "text-slate-200"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed italic">"{r.comment}"</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Post review column */}
        <div className="bg-slate-50 border border-slate-200 p-6 rounded-2xl space-y-4 h-fit">
          <div className="flex items-center gap-1.5 text-teal-800">
            <MessageCirclePlus className="w-5 h-5 animate-pulse" />
            <h3 className="font-bold text-slate-900 text-lg">Leave Us Feedback</h3>
          </div>
          <p className="text-xs text-slate-500">
            Aura Dental cares about client comfort. Submit your anonymous or public review!
          </p>

          {reviewSuccess && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-lg flex items-center gap-1.5 text-xs">
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
              Thank you! Your feedback has been logged in Supabase.
            </div>
          )}

          <form onSubmit={handleReviewSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Patient Name</label>
              <input
                id="review-name-input"
                type="text"
                required
                value={newReview.name}
                onChange={(e) => setNewReview({ ...newReview, name: e.target.value })}
                placeholder="Emma Watson"
                className="w-full bg-white border border-slate-300 text-slate-800 rounded-lg p-2 text-xs focus:ring-1 focus:ring-teal-500 outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Satisfactory Rating</label>
              <div className="flex items-center gap-1.5 text-amber-500">
                {[1, 2, 3, 4, 5].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setNewReview({ ...newReview, rating: num })}
                    className="hover:scale-115 transition"
                  >
                    <Star className={`w-6 h-6 ${num <= newReview.rating ? "fill-amber-500" : "text-slate-300"}`} />
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Review Note</label>
              <textarea
                id="review-comment-input"
                required
                rows={3}
                value={newReview.comment}
                onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                placeholder="Detail our clinic comfort, pain management, hygiene parameters..."
                className="w-full bg-white border border-slate-300 text-slate-800 rounded-lg p-2 text-xs focus:ring-1 focus:ring-teal-500 outline-none resize-none"
              />
            </div>

            <button
              id="submit-review-btn"
              type="submit"
              disabled={submittingReview}
              className="w-full py-2 bg-slate-900 text-white hover:bg-slate-850 font-semibold rounded-lg text-xs transition cursor-pointer"
            >
              {submittingReview ? "Uploading..." : "Publish Review"}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
