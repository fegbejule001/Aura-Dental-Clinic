import React, { useState, useEffect } from "react";
import HomeView from "./components/HomeView";
import BookingForm from "./components/BookingForm";
import PatientPortal from "./components/PatientPortal";
import AITriage from "./components/AITriage";
import AdminPanel from "./components/AdminPanel";
import { 
  Smile, 
  Calendar, 
  User, 
  Stethoscope, 
  ShieldCheck, 
  Phone, 
  MapPin, 
  Sparkles, 
  Clock,
  Menu,
  X
} from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState("home");
  const [userEmail, setUserEmail] = useState("fegbejule001@gmail.com");
  const [menuOpen, setMenuOpen] = useState(false);
  const [configStatus, setConfigStatus] = useState({
    supabase: { configured: false, url: null },
    gemini: { configured: false }
  });

  useEffect(() => {
    fetchConfigStatus();
  }, []);

  const fetchConfigStatus = async () => {
    try {
      const res = await fetch("/api/config-status");
      if (res.ok) {
        const data = await res.json();
        setConfigStatus(data);
      }
    } catch (err) {
      console.error("Failed to fetch configuration status:", err);
    }
  };

  const handleBookingSuccess = () => {
    setActiveTab("portal");
  };

  const navItems = [
    { id: "home", label: "Clinic Info & Services", icon: Smile },
    { id: "book", label: "Book Appointment", icon: Calendar },
    { id: "portal", label: "My Patient Portal", icon: User },
    { id: "triage", label: "AI Dental Triage", icon: Stethoscope },
    { id: "admin", label: "Clinical Admin Panel", icon: ShieldCheck },
  ];

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-800 font-sans flex flex-col justify-between">
      {/* Top Contact Subheader */}
      <div className="bg-slate-900 text-slate-300 text-[10px] md:text-xs py-2 px-4 shadow-inner border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-4">
            <span className="flex items-center gap-1.5 font-medium">
              <Phone className="w-3.5 h-3.5 text-teal-400 shrink-0" />
              Emergency Care Hotline: <strong className="text-white">+1 (555) AURA-CARE</strong>
            </span>
            <span className="hidden md:inline-flex items-center gap-1.5 font-medium">
              <MapPin className="w-3.5 h-3.5 text-teal-400 shrink-0" />
              100 Smile Blvd, Suite A, Dental City
            </span>
          </div>
          <div className="flex items-center gap-3 self-start sm:self-auto font-medium">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-teal-400" /> Mon-Sat: 08:30 AM - 06:00 PM
            </span>
          </div>
        </div>
      </div>

      {/* Main Premium Navbar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-20 flex items-center justify-between">
          {/* Logo Branding */}
          <div 
            onClick={() => setActiveTab("home")} 
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-800 to-emerald-700 flex items-center justify-center text-white shadow-md transform group-hover:scale-105 transition-all duration-300">
              <Smile className="w-5 h-5 fill-white" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-slate-900 tracking-tight leading-none">
                Aura <span className="text-teal-700">Dental</span>
              </h1>
              <p className="text-[10px] font-bold text-slate-400 tracking-wide uppercase mt-1">
                Biological & Aesthetic Clinic
              </p>
            </div>
          </div>

          {/* Desktop Tab Navigation */}
          <nav className="hidden lg:flex items-center gap-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-tab-${item.id}`}
                  onClick={() => setActiveTab(item.id)}
                  className={`px-4 py-2.5 text-xs font-bold rounded-xl transition-all flex items-center gap-2 cursor-pointer ${
                    isActive
                      ? "bg-teal-900 text-white shadow-xs"
                      : "text-slate-600 hover:text-teal-950 hover:bg-slate-50"
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? "text-teal-300" : "text-slate-400"}`} />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Mobile menu trigger */}
          <button 
            id="mobile-nav-toggle"
            onClick={() => setMenuOpen(!menuOpen)} 
            className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        {menuOpen && (
          <div className="lg:hidden bg-white border-t border-slate-100 py-3 shadow-md">
            <nav className="px-4 flex flex-col gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    id={`mobile-nav-tab-${item.id}`}
                    onClick={() => {
                      setActiveTab(item.id);
                      setMenuOpen(false);
                    }}
                    className={`px-4 py-2 text-xs font-bold rounded-xl flex items-center gap-2 text-left cursor-pointer w-full ${
                      isActive
                        ? "bg-teal-900 text-white"
                        : "text-slate-600 hover:text-teal-950 hover:bg-slate-50"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-6 py-10">
        <div className="transition-all duration-300">
          {activeTab === "home" && (
            <HomeView onNavigate={(tab) => setActiveTab(tab)} configStatus={configStatus} />
          )}
          {activeTab === "book" && (
            <BookingForm onBookingSuccess={handleBookingSuccess} defaultEmail={userEmail} />
          )}
          {activeTab === "portal" && (
            <PatientPortal userEmail={userEmail} setUserEmail={setUserEmail} />
          )}
          {activeTab === "triage" && (
            <AITriage />
          )}
          {activeTab === "admin" && (
            <AdminPanel />
          )}
        </div>
      </main>

      {/* Complete Premium Footer */}
      <footer className="bg-slate-900 text-slate-400 text-xs border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Clinic Intro col */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-teal-500/10 text-teal-400 flex items-center justify-center font-bold">
                🩺
              </div>
              <h2 className="text-white text-base font-extrabold tracking-tight">Aura Dental</h2>
            </div>
            <p className="leading-relaxed text-slate-400">
              Pristine teeth-saving therapy and aesthetic alignment utilizing advanced non-toxic biocompatible composites and digital diagnostic scanning.
            </p>
          </div>

          {/* Quick links */}
          <div className="space-y-3">
            <h4 className="text-white font-bold text-sm">Patient Workflows</h4>
            <ul className="space-y-2 text-slate-400">
              <li>
                <button onClick={() => setActiveTab("home")} className="hover:text-teal-400 transition cursor-pointer">
                  Clinic Specialties
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab("book")} className="hover:text-teal-400 transition cursor-pointer">
                  Online Scheduling Check
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab("portal")} className="hover:text-teal-400 transition cursor-pointer">
                  My Audited Portals
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab("triage")} className="hover:text-teal-400 transition cursor-pointer">
                  Dr. Dental Triage Assistant
                </button>
              </li>
            </ul>
          </div>

          {/* Core Specialties */}
          <div className="space-y-3">
            <h4 className="text-white font-bold text-sm">Services Supplied</h4>
            <ul className="space-y-1.5 text-slate-400">
              <li>• Teeth Whitening Clinic</li>
              <li>• Cavity Enamel Restoration</li>
              <li>• Biological Cleanings</li>
              <li>• Root Canal Therapy</li>
              <li>• Advanced Smile Alignment</li>
            </ul>
          </div>

          {/* Contact details */}
          <div className="space-y-4">
            <h4 className="text-white font-bold text-sm">Location Details</h4>
            <p className="leading-relaxed">
              100 Smile Blvd, Suite A<br />
              Dental City, DC 90210
            </p>
            <div className="bg-slate-800 p-2.5 rounded-lg border border-slate-705 text-slate-200">
              <span className="block text-[10px] text-slate-400 uppercase font-bold">In-app Helpdesk:</span>
              <p className="font-bold text-xs">support@auradental.com</p>
            </div>
          </div>
        </div>

        {/* Bottom copyright line */}
        <div className="bg-slate-950 py-4 px-4 text-center border-t border-slate-900 text-slate-500 text-[11px]">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
            <span>© 2026 Aura Dental Portal. All patient records preserved with high-security Supabase encryption.</span>
            <div className="flex gap-4">
              <span className="hover:text-slate-350 select-none">Privacy Policy</span>
              <span className="hover:text-slate-350 select-none">Workspace Terms</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
