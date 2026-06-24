import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { createClient } from "@supabase/supabase-js";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// ----------------- Supabase Setup -----------------
let supabaseUrl = (process.env.SUPABASE_URL || "").trim();
const supabaseAnonKey = (process.env.SUPABASE_ANON_KEY || "").trim();
let supabase: any = null;
let isSupabaseConfigured = false;

// Normalize URL: Strip trailing slash or rest/v1 if included
if (supabaseUrl) {
  if (supabaseUrl.endsWith("/")) {
    supabaseUrl = supabaseUrl.slice(0, -1);
  }
  if (supabaseUrl.endsWith("/rest/v1")) {
    supabaseUrl = supabaseUrl.slice(0, -8);
  }
}

if (
  supabaseUrl && 
  supabaseUrl !== "https://your-project-id.supabase.co" && 
  supabaseAnonKey && 
  supabaseAnonKey !== "your-anon-public-key"
) {
  try {
    supabase = createClient(supabaseUrl, supabaseAnonKey);
    isSupabaseConfigured = true;
    console.log(`Supabase client initialized successfully with URL: ${supabaseUrl}`);
  } catch (err) {
    console.error("Failed to initialize Supabase client:", err);
  }
} else {
  console.log("Supabase is not configured yet. Fallback to in-memory database storage.");
}

// ----------------- Gemini API Setup -----------------
const geminiKey = process.env.GEMINI_API_KEY || "";
let ai: any = null;

if (geminiKey && geminiKey !== "MY_GEMINI_API_KEY") {
  try {
    ai = new GoogleGenAI({
      apiKey: geminiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
    console.log("Gemini client initialized successfully.");
  } catch (err) {
    console.error("Failed to initialize Gemini AI client:", err);
  }
} else {
  console.log("Gemini API key is not configured yet. AI concierge will run in fallback simulation mode.");
}

// ----------------- In-Memory DB Fallback -----------------
let memoryAppointments = [
  {
    id: "a1111111-2222-3333-4444-555555555555",
    patient_name: "Jane Doe",
    patient_email: "fegbejule001@gmail.com",
    patient_phone: "+1 (555) 321-0987",
    appointment_date: "2026-06-25",
    time_slot: "09:30 AM",
    service_type: "Dental Hygiene",
    dentist_name: "Dr. Sarah Jenkins",
    status: "approved",
    notes: "Regular 6-month cleaning and general oral review.",
    created_at: new Date().toISOString()
  },
  {
    id: "b2222222-3333-4444-5555-666666666666",
    patient_name: "John Miller",
    patient_email: "john.miller@example.com",
    patient_phone: "+1 (555) 789-0123",
    appointment_date: "2026-06-27",
    time_slot: "02:00 PM",
    service_type: "Cavity Filling",
    dentist_name: "Dr. Alex Mercer",
    status: "pending",
    notes: "Hypersensitive lower left molar. Needs checkup and filling.",
    created_at: new Date().toISOString()
  }
];

let memoryTreatments = [
  {
    id: "t1111111-2222-3333-4444-555555555555",
    patient_email: "fegbejule001@gmail.com",
    treatment_name: "Full Dental Clean & Polish",
    dentist_name: "Dr. Sarah Jenkins",
    date: "2026-01-12",
    cost: 120,
    notes: "Completed standard scaling, polishing, and flossing. Healthy gums."
  },
  {
    id: "t2222222-3333-4444-5555-666666666666",
    patient_email: "fegbejule001@gmail.com",
    treatment_name: "Composite Cavity Filling",
    dentist_name: "Dr. Alex Mercer",
    date: "2026-03-24",
    cost: 185,
    notes: "Filled deep posterior decay on lower left molar. Shade match perfect."
  }
];

let memoryReviews = [
  {
    id: "r1",
    patient_name: "Emma Watson",
    rating: 5,
    comment: "Dr. Alex was extremely gentle. I usually have high dental anxiety but this was pain-free!",
    date: "2026-06-12",
    created_at: new Date().toISOString()
  },
  {
    id: "r2",
    patient_name: "Milton Bradley",
    rating: 4,
    comment: "Great experience. Prompt service, helpful hygienist, and highly descriptive doctor.",
    date: "2026-06-18",
    created_at: new Date().toISOString()
  }
];

// ----------------- API Endpoints -----------------

// 1. App Configuration Status
app.get("/api/config-status", (req, res) => {
  res.json({
    supabase: {
      configured: isSupabaseConfigured,
      url: supabaseUrl ? `${supabaseUrl.substring(0, 18)}...` : null,
    },
    gemini: {
      configured: !!ai,
    }
  });
});

// 2. Fetch Appointments
app.get("/api/appointments", async (req, res) => {
  const patientEmail = req.query.email as string;
  try {
    if (isSupabaseConfigured && supabase) {
      let query = supabase.from("appointments").select("*");
      if (patientEmail) {
        query = query.eq("patient_email", patientEmail);
      }
      // Sort newest scheduled first
      query = query.order("appointment_date", { ascending: true });
      
      const { data, error } = await query;
      if (error) throw error;
      return res.json(data);
    } else {
      // Fallback: in-memory appointments
      let results = [...memoryAppointments];
      if (patientEmail) {
        results = results.filter(
          (apt) => apt.patient_email.toLowerCase() === patientEmail.toLowerCase()
        );
      }
      return res.json(results);
    }
  } catch (error: any) {
    console.error("Error in GET /api/appointments:", error);
    res.status(500).json({ error: error.message || "Failed to fetch appointments" });
  }
});

// 3. Create Appointment
app.post("/api/appointments", async (req, res) => {
  const {
    patient_name,
    patient_email,
    patient_phone,
    appointment_date,
    time_slot,
    service_type,
    dentist_name,
    notes,
  } = req.body;

  if (!patient_name || !patient_email || !appointment_date || !time_slot || !service_type || !dentist_name) {
    return res.status(400).json({ error: "Missing required booking details" });
  }

  const newAppointment = {
    patient_name,
    patient_email,
    patient_phone: patient_phone || "",
    appointment_date,
    time_slot,
    service_type,
    dentist_name,
    status: "pending",
    notes: notes || "",
    created_at: new Date().toISOString(),
  };

  try {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from("appointments")
        .insert([newAppointment])
        .select();
      if (error) throw error;
      return res.status(201).json(data[0]);
    } else {
      const entry = {
        id: "mem-" + Math.random().toString(36).substr(2, 9),
        ...newAppointment
      };
      memoryAppointments.unshift(entry);
      return res.status(201).json(entry);
    }
  } catch (error: any) {
    console.error("Error in POST /api/appointments:", error);
    res.status(500).json({ error: error.message || "Failed to create appointment" });
  }
});

// 4. Update Appointment Status
app.patch("/api/appointments/:id", async (req, res) => {
  const { id } = req.params;
  const { status, notes } = req.body;

  if (!status) {
    return res.status(400).json({ error: "Status field is required to update" });
  }

  try {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from("appointments")
        .update({ status, ...(notes !== undefined && { notes }) })
        .eq("id", id)
        .select();
      if (error) throw error;
      if (!data || data.length === 0) {
        return res.status(404).json({ error: "Appointment not found in Supabase" });
      }
      return res.json(data[0]);
    } else {
      const appointment = memoryAppointments.find((apt) => apt.id === id);
      if (!appointment) return res.status(404).json({ error: "Appointment not found" });
      appointment.status = status;
      if (notes !== undefined) appointment.notes = notes;
      return res.json(appointment);
    }
  } catch (error: any) {
    console.error("Error in PATCH /api/appointments:", error);
    res.status(500).json({ error: error.message || "Failed to update appointment" });
  }
});

// 5. Fetch Treatments history
app.get("/api/treatments", async (req, res) => {
  const patientEmail = req.query.email as string;
  try {
    if (isSupabaseConfigured && supabase) {
      let query = supabase.from("treatments").select("*");
      if (patientEmail) {
        query = query.eq("patient_email", patientEmail);
      }
      query = query.order("date", { ascending: false });

      const { data, error } = await query;
      if (error) throw error;
      return res.json(data);
    } else {
      let results = [...memoryTreatments];
      if (patientEmail) {
        results = results.filter(
          (t) => t.patient_email.toLowerCase() === patientEmail.toLowerCase()
        );
      }
      return res.json(results);
    }
  } catch (error: any) {
    console.error("Error in GET /api/treatments:", error);
    res.status(500).json({ error: error.message || "Failed to fetch treatments" });
  }
});

// 6. Add Treatment history note (Dentist dashboard utility)
app.post("/api/treatments", async (req, res) => {
  const { patient_email, treatment_name, dentist_name, date, cost, notes } = req.body;

  if (!patient_email || !treatment_name || !dentist_name || !date || cost === undefined) {
    return res.status(400).json({ error: "Missing treatment history metrics" });
  }

  const newTreatment = {
    patient_email,
    treatment_name,
    dentist_name,
    date,
    cost: Number(cost),
    notes: notes || "",
    created_at: new Date().toISOString(),
  };

  try {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from("treatments")
        .insert([newTreatment])
        .select();
      if (error) throw error;
      return res.status(201).json(data[0]);
    } else {
      const entry = {
        id: "tmem-" + Math.random().toString(36).substr(2, 9),
        ...newTreatment
      };
      memoryTreatments.unshift(entry);
      return res.status(201).json(entry);
    }
  } catch (error: any) {
    console.error("Error in POST /api/treatments:", error);
    res.status(500).json({ error: error.message || "Failed to record treatment" });
  }
});

// 7. Get Clinic Reviews
app.get("/api/reviews", async (req, res) => {
  try {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from("reviews")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return res.json(data);
    } else {
      return res.json(memoryReviews);
    }
  } catch (error: any) {
    console.error("Error in GET /api/reviews:", error);
    res.status(500).json({ error: "Failed to fetch reviews" });
  }
});

// 8. Submit Patient Review
app.post("/api/reviews", async (req, res) => {
  const { patient_name, rating, comment } = req.body;
  if (!patient_name || !rating) {
    return res.status(400).json({ error: "Name and Rating are required" });
  }

  const newReview = {
    patient_name,
    rating: Number(rating),
    comment: comment || "",
    date: new Date().toISOString().split("T")[0],
    created_at: new Date().toISOString()
  };

  try {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from("reviews")
        .insert([newReview])
        .select();
      if (error) throw error;
      return res.status(201).json(data[0]);
    } else {
      const entry = {
        id: "rmem-" + Math.random().toString(36).substr(2, 9),
        ...newReview
      };
      memoryReviews.unshift(entry);
      return res.status(201).json(entry);
    }
  } catch (error: any) {
    console.error("Error in POST /api/reviews:", error);
    res.status(500).json({ error: "Failed to add review" });
  }
});

// 9. AI Triage Assistant (Gemini)
app.post("/api/gemini/triage", async (req, res) => {
  const { prompt, chatHistory } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: "Prompt is required for dental triage." });
  }

  const systemPrompt = `You are Dr. Dental, a friendly, professional AI dental care assistant for Aura Dental Portal. 
Your target is to answer patient inquiries, provide dental triage recommendations, support on oral hygiene, explain procedures (like crowns, cleanings, root canals), and give gentle reminders.
RULES:
1. Always display a professional, caring, empathetic tone.
2. IMPORTANT: Clearly state that your advice is strictly for educational guidance and preliminary triage, NOT a replacement for a physical oral examination by a real clinical professional.
3. If the user mentions extreme tooth pain, active swelling, loose teeth (adult), deep bleeding, or jaw trauma, advise them that this is an emergency and urge them to book an Urgent Dental Evaluation as soon as possible via the booking form, or go to an urgent dental service.
4. Keep the message beautifully structured and readable using clear bullet points.
5. Advise them to use the built-in "Book Appointment" tab to choose a convenient slot with our expert clinicians (Dr. Sarah Jenkins or Dr. Alex Mercer).`;

  try {
    if (ai) {
      // Setup chat history formatting for modern SDK
      // Using simple content generation or chat
      const combinedPrompt = chatHistory && chatHistory.length > 0 
        ? `Here is the conversation history:\n${chatHistory.map((h: any) => `${h.sender === "user" ? "Patient" : "Dr. Dental"}: ${h.text}`).join("\n")}\n\nPatient's new query: ${prompt}`
        : prompt;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: combinedPrompt,
        config: {
          systemInstruction: systemPrompt,
          temperature: 0.7,
        }
      });

      const messageContent = response.text || "I was unable to assess your symptoms at this moment. Please call our clinic directly.";
      return res.json({ response: messageContent });
    } else {
      // Simulate Gemini if key is not provided yet so the app remains fully functional
      console.log("Simulating Gemini call (API Key missing)");
      setTimeout(() => {
        let simulatedReply = "";
        const pLower = prompt.toLowerCase();
        if (pLower.includes("pain") || pLower.includes("ache") || pLower.includes("hurt")) {
          simulatedReply = `### Dr. Dental Triage: Toothache Advice 🦷

I am sorry to hear you are experiencing dental pain. General tooth comfort issues need early evaluation.

**Educational advice & recommendations:**
* **Temporary Relief:** Try rinsing your mouth gently with warm salt water. You may use over-the-counter anti-inflammatories if safe for you to take.
* **Avoid Irritants:** Steer clear of extremely hot, cold, sugary, or hard foods.
* **Emergency Check:** If you observe severe unilateral facial swelling, difficulty swallowing, or fever, please visit an urgent clinical center immediately.

*Note: This is virtual support, not a clinical diagnosis. I strongly suggest scheduling an expert evaluation with our premier specialists **Dr. Sarah Jenkins** or **Dr. Alex Mercer** using our **Book Appointment** tab.*`;
        } else if (pLower.includes("bleed") || pLower.includes("gum")) {
          simulatedReply = `### Dr. Dental Triage: Gum Health 🩸

Bleeding during brushing or flossing is frequently an indicator of localized inflammation of the gum tissues (gingivitis).

**Recommended action items:**
* **Oral Brushing:** Continue brushing twice daily using a soft-bristled toothbrush. Brush extremely gently at dental margins.
* **Daily Flossing:** Clean between teeth daily. Healthy gums stop bleeding after consistent hygienic cleansing!
* **Professional Care:** Deep plaque accumulation (tartar) can only be scraped off in the clinic.

*Our hygiene specialist, **Dr. Sarah Jenkins**, is ready to help. Book a **Dental Hygiene** session at your earliest convenience!*`;
        } else {
          simulatedReply = `### Hello from Dr. Dental AI Concierge! 👋

Thank you for typing! I am proud to assist you with all your oral care queries.

* **Oral Hygiene Tip:** Remember to brush for a full 2 minutes twice a day and clean between your teeth daily!
* **Treatments:** Aura Dental is fully equipped for modern restorations, custom aligners, cosmetic whitening, and digital diagnostics.
* **Appointments:** You can easily check availability and secure a confirmed date/time under the **Book Appointment** tab.

*Is there a specific symptom, procedure, or care tip I can detail for you today? (Please note that this virtual advice is not a replacement for a live dentist checkup).*`;
        }
        res.json({ response: simulatedReply });
      }, 700);
    }
  } catch (error: any) {
    console.error("Error in POST /api/gemini/triage:", error);
    res.status(500).json({ error: error.message || "Failed to process AI triage" });
  }
});


// ----------------- Vite Integration Middleware -----------------
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite dev middleware mounted successfully.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Production static files server mounted.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server runs on http://localhost:${PORT}`);
  });
}

startServer();
