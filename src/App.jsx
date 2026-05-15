import { useState } from "react";

const ACTIVITY_LEVELS = [
  { id: "sedentary", label: "Sédentaire", desc: "Peu ou pas d'exercice", factor: 1.2 },
  { id: "light", label: "Légèrement actif", desc: "1–3 fois/semaine", factor: 1.375 },
  { id: "moderate", label: "Modérément actif", desc: "3–5 fois/semaine", factor: 1.55 },
  { id: "active", label: "Très actif", desc: "6–7 fois/semaine", factor: 1.725 },
  { id: "extreme", label: "Athlète", desc: "2x/jour ou travail physique", factor: 1.9 },
];

const GOALS = [
  { id: "maintain", label: "Maintien", emoji: "⚖️", desc: "Garder son poids actuel", calAdj: 0, proteinMult: 1.8 },
  { id: "bulk", label: "Prise de masse", emoji: "💪", desc: "Gagner du muscle", calAdj: 300, proteinMult: 2.2 },
  { id: "cut", label: "Sèche", emoji: "🔥", desc: "Perdre de la graisse", calAdj: -400, proteinMult: 2.5 },
];

function calcMacros({ age, height, weight, gender, activity, goal }) {
  // Mifflin-St Jeor BMR
  const bmr =
    gender === "male"
      ? 10 * weight + 6.25 * height - 5 * age + 5
      : 10 * weight + 6.25 * height - 5 * age - 161;

  const actFactor = ACTIVITY_LEVELS.find((a) => a.id === activity)?.factor || 1.55;
  const goalData = GOALS.find((g) => g.id === goal);

  const tdee = bmr * actFactor;
  const targetCals = tdee + goalData.calAdj;

  const protein = Math.round(weight * goalData.proteinMult);
  const fat = Math.round((targetCals * 0.25) / 9);
  const carbCals = targetCals - protein * 4 - fat * 9;
  const carbs = Math.round(carbCals / 4);

  return {
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
    calories: Math.round(targetCals),
    protein,
    carbs,
    fat,
  };
}

const steps = ["Profil", "Activité", "Objectif", "Résultats"];

export default function App() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    gender: "male",
    age: "",
    height: "",
    weight: "",
    activity: "",
    goal: "",
  });
  const [result, setResult] = useState(null);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const canNext = () => {
    if (step === 0) return form.age && form.height && form.weight && form.gender;
    if (step === 1) return form.activity;
    if (step === 2) return form.goal;
    return true;
  };

  const handleNext = () => {
    if (step === 2) {
      const r = calcMacros({ ...form, age: +form.age, height: +form.height, weight: +form.weight });
      setResult(r);
      setStep(3);
    } else {
      setStep((s) => s + 1);
    }
  };

  const reset = () => {
    setStep(0);
    setForm({ gender: "male", age: "", height: "", weight: "", activity: "", goal: "" });
    setResult(null);
  };

  const goalData = GOALS.find((g) => g.id === form.goal);

  return (
    <div style={{ minHeight: "100vh", background: "#0c0e14", fontFamily: "'DM Sans', sans-serif", color: "#e8e6e0" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Syne:wght@700;800&display=swap');

        * { box-sizing: border-box; margin: 0; padding: 0; }

        .glow { box-shadow: 0 0 60px rgba(250,180,50,0.07); }

        .card {
          background: #13151f;
          border: 1px solid #22263a;
          border-radius: 20px;
          padding: 36px;
        }

        .tag {
          display: inline-block;
          background: rgba(250,180,50,0.1);
          color: #f0b429;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 2px;
          text-transform: uppercase;
          padding: 5px 12px;
          border-radius: 20px;
          border: 1px solid rgba(250,180,50,0.2);
          margin-bottom: 16px;
        }

        h1 {
          font-family: 'Syne', sans-serif;
          font-size: clamp(28px, 5vw, 44px);
          font-weight: 800;
          line-height: 1.1;
          letter-spacing: -1px;
          color: #ffffff;
        }

        h1 span { color: #f0b429; }

        .step-bar {
          display: flex;
          gap: 6px;
          margin-bottom: 32px;
        }

        .step-dot {
          height: 4px;
          flex: 1;
          border-radius: 4px;
          background: #22263a;
          transition: background 0.4s;
        }
        .step-dot.active { background: #f0b429; }
        .step-dot.done { background: rgba(240,180,41,0.4); }

        label {
          display: block;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 1.5px;
          text-transform: uppercase;
          color: #6b7280;
          margin-bottom: 8px;
        }

        input[type=number] {
          width: 100%;
          background: #0c0e14;
          border: 1px solid #22263a;
          border-radius: 12px;
          padding: 14px 16px;
          color: #e8e6e0;
          font-family: 'DM Sans', sans-serif;
          font-size: 16px;
          font-weight: 500;
          outline: none;
          transition: border 0.2s;
        }
        input[type=number]:focus { border-color: #f0b429; }
        input[type=number]::-webkit-inner-spin-button { -webkit-appearance: none; }

        .gender-row { display: flex; gap: 10px; }
        .gender-btn {
          flex: 1;
          padding: 13px;
          border-radius: 12px;
          border: 1px solid #22263a;
          background: #0c0e14;
          color: #6b7280;
          font-family: 'DM Sans', sans-serif;
          font-weight: 600;
          font-size: 14px;
          cursor: pointer;
          transition: all 0.2s;
        }
        .gender-btn.sel {
          border-color: #f0b429;
          background: rgba(240,180,41,0.08);
          color: #f0b429;
        }

        .activity-card, .goal-card {
          padding: 16px 18px;
          border-radius: 14px;
          border: 1px solid #22263a;
          background: #0c0e14;
          cursor: pointer;
          transition: all 0.2s;
          margin-bottom: 8px;
          display: flex;
          align-items: center;
          gap: 14px;
        }
        .activity-card:hover, .goal-card:hover { border-color: rgba(240,180,41,0.4); }
        .activity-card.sel, .goal-card.sel {
          border-color: #f0b429;
          background: rgba(240,180,41,0.06);
        }
        .activity-card .dot {
          width: 10px; height: 10px;
          border-radius: 50%;
          border: 2px solid #22263a;
          flex-shrink: 0;
          transition: all 0.2s;
        }
        .activity-card.sel .dot { background: #f0b429; border-color: #f0b429; }

        .activity-label { font-weight: 600; font-size: 14px; color: #e8e6e0; }
        .activity-desc { font-size: 12px; color: #6b7280; margin-top: 2px; }

        .btn-next {
          width: 100%;
          padding: 16px;
          border-radius: 14px;
          border: none;
          background: #f0b429;
          color: #0c0e14;
          font-family: 'Syne', sans-serif;
          font-size: 15px;
          font-weight: 700;
          letter-spacing: 0.5px;
          cursor: pointer;
          margin-top: 24px;
          transition: all 0.2s;
        }
        .btn-next:hover:not(:disabled) { background: #ffc94d; transform: translateY(-1px); }
        .btn-next:disabled { opacity: 0.3; cursor: not-allowed; transform: none; }

        .macro-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          margin: 24px 0;
        }

        .macro-box {
          background: #0c0e14;
          border: 1px solid #22263a;
          border-radius: 16px;
          padding: 20px 14px;
          text-align: center;
        }
        .macro-box.highlight {
          border-color: #f0b429;
          background: rgba(240,180,41,0.05);
        }
        .macro-val {
          font-family: 'Syne', sans-serif;
          font-size: 28px;
          font-weight: 800;
          color: #ffffff;
          line-height: 1;
        }
        .macro-unit { font-size: 12px; color: #6b7280; margin-top: 2px; }
        .macro-name { font-size: 11px; font-weight: 600; letter-spacing: 1.5px; text-transform: uppercase; color: #6b7280; margin-top: 6px; }

        .cal-banner {
          background: linear-gradient(135deg, rgba(240,180,41,0.15), rgba(240,180,41,0.05));
          border: 1px solid rgba(240,180,41,0.3);
          border-radius: 16px;
          padding: 20px 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 20px;
        }
        .cal-label { font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 1.5px; color: #f0b429; }
        .cal-val {
          font-family: 'Syne', sans-serif;
          font-size: 36px;
          font-weight: 800;
          color: #f0b429;
        }
        .cal-sub { font-size: 12px; color: #6b7280; margin-top: 2px; }

        .hint-row {
          display: flex; gap: 12px; margin-top: 16px;
        }
        .hint {
          flex: 1;
          background: #0c0e14;
          border: 1px solid #22263a;
          border-radius: 12px;
          padding: 12px 14px;
          font-size: 12px;
          color: #6b7280;
          text-align: center;
        }
        .hint strong { color: #e8e6e0; display: block; font-size: 14px; margin-bottom: 2px; }

        .btn-reset {
          width: 100%;
          padding: 14px;
          border-radius: 14px;
          border: 1px solid #22263a;
          background: transparent;
          color: #6b7280;
          font-family: 'DM Sans', sans-serif;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          margin-top: 12px;
          transition: all 0.2s;
        }
        .btn-reset:hover { border-color: #f0b429; color: #f0b429; }

        .fields-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }

        .back-btn {
          background: none; border: none; color: #6b7280;
          font-family: 'DM Sans', sans-serif;
          font-size: 13px; cursor: pointer;
          padding: 0; margin-bottom: 20px;
          display: flex; align-items: center; gap: 6px;
          transition: color 0.2s;
        }
        .back-btn:hover { color: #e8e6e0; }

        .goal-emoji { font-size: 22px; flex-shrink: 0; }
        .goal-info { flex: 1; }
        .goal-label { font-weight: 600; font-size: 15px; }
        .goal-desc { font-size: 12px; color: #6b7280; margin-top: 2px; }
        .goal-check { font-size: 16px; opacity: 0; transition: opacity 0.2s; }
        .goal-card.sel .goal-check { opacity: 1; }
      `}</style>

      <link rel="preconnect" href="https://fonts.googleapis.com" />

      {/* Header */}
      <div style={{ maxWidth: 480, margin: "0 auto", padding: "40px 20px 20px" }}>
        <div style={{ marginBottom: 40 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: "#f0b429", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>⚡</div>
            <span style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 16, color: "#ffffff", letterSpacing: "-0.5px" }}>MacroFuel</span>
          </div>
          {step < 3 && (
            <>
              <h1>Calcule tes<br /><span>macros idéaux</span></h1>
              <p style={{ color: "#6b7280", fontSize: 14, marginTop: 10, lineHeight: 1.6 }}>
                Remplis ton profil en 3 étapes et obtiens un plan nutritionnel précis.
              </p>
            </>
          )}
        </div>

        {/* Step Bar */}
        {step < 3 && (
          <div className="step-bar">
            {steps.slice(0, 3).map((s, i) => (
              <div key={s} className={`step-dot ${i < step ? "done" : i === step ? "active" : ""}`} />
            ))}
          </div>
        )}

        {/* Back button */}
        {step > 0 && step < 3 && (
          <button className="back-btn" onClick={() => setStep((s) => s - 1)}>
            ← Retour
          </button>
        )}

        <div className="card glow">

          {/* STEP 0 — Profil */}
          {step === 0 && (
            <div>
              <div className="tag">Étape 1 — Profil</div>
              <p style={{ fontSize: 18, fontWeight: 600, marginBottom: 24, color: "#ffffff" }}>Tes informations de base</p>

              <div style={{ marginBottom: 20 }}>
                <label>Genre</label>
                <div className="gender-row">
                  <button className={`gender-btn ${form.gender === "male" ? "sel" : ""}`} onClick={() => set("gender", "male")}>♂ Homme</button>
                  <button className={`gender-btn ${form.gender === "female" ? "sel" : ""}`} onClick={() => set("gender", "female")}>♀ Femme</button>
                </div>
              </div>

              <div style={{ marginBottom: 20 }}>
                <label>Âge</label>
                <input type="number" placeholder="Ex: 28" min={10} max={100} value={form.age} onChange={e => set("age", e.target.value)} />
              </div>

              <div className="fields-row">
                <div>
                  <label>Taille (cm)</label>
                  <input type="number" placeholder="Ex: 178" min={100} max={250} value={form.height} onChange={e => set("height", e.target.value)} />
                </div>
                <div>
                  <label>Poids (kg)</label>
                  <input type="number" placeholder="Ex: 75" min={30} max={300} value={form.weight} onChange={e => set("weight", e.target.value)} />
                </div>
              </div>

              <button className="btn-next" disabled={!canNext()} onClick={handleNext}>
                Continuer →
              </button>
            </div>
          )}

          {/* STEP 1 — Activité */}
          {step === 1 && (
            <div>
              <div className="tag">Étape 2 — Activité</div>
              <p style={{ fontSize: 18, fontWeight: 600, marginBottom: 20, color: "#ffffff" }}>Ton niveau d'activité sportive</p>
              {ACTIVITY_LEVELS.map((a) => (
                <div
                  key={a.id}
                  className={`activity-card ${form.activity === a.id ? "sel" : ""}`}
                  onClick={() => set("activity", a.id)}
                >
                  <div className="dot" />
                  <div>
                    <div className="activity-label">{a.label}</div>
                    <div className="activity-desc">{a.desc}</div>
                  </div>
                </div>
              ))}
              <button className="btn-next" disabled={!canNext()} onClick={handleNext}>
                Continuer →
              </button>
            </div>
          )}

          {/* STEP 2 — Objectif */}
          {step === 2 && (
            <div>
              <div className="tag">Étape 3 — Objectif</div>
              <p style={{ fontSize: 18, fontWeight: 600, marginBottom: 20, color: "#ffffff" }}>Quel est ton objectif ?</p>
              {GOALS.map((g) => (
                <div
                  key={g.id}
                  className={`goal-card ${form.goal === g.id ? "sel" : ""}`}
                  onClick={() => set("goal", g.id)}
                >
                  <div className="goal-emoji">{g.emoji}</div>
                  <div className="goal-info">
                    <div className="goal-label">{g.label}</div>
                    <div className="goal-desc">{g.desc}</div>
                  </div>
                  <div className="goal-check">✓</div>
                </div>
              ))}
              <button className="btn-next" disabled={!canNext()} onClick={handleNext}>
                Calculer mes macros →
              </button>
            </div>
          )}

          {/* STEP 3 — Résultats */}
          {step === 3 && result && (
            <div>
              <div className="tag">Ton plan nutritionnel</div>
              <p style={{ fontSize: 18, fontWeight: 600, marginBottom: 4, color: "#ffffff" }}>
                {goalData?.emoji} Objectif : {goalData?.label}
              </p>
              <p style={{ fontSize: 13, color: "#6b7280", marginBottom: 24 }}>
                Basé sur ta dépense calorique de {result.tdee} kcal/jour (TDEE)
              </p>

              <div className="cal-banner">
                <div>
                  <div className="cal-label">Calories cibles</div>
                  <div className="cal-sub">par jour</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div className="cal-val">{result.calories}</div>
                  <div className="cal-sub">kcal</div>
                </div>
              </div>

              <div className="macro-grid">
                <div className="macro-box highlight">
                  <div className="macro-val">{result.protein}</div>
                  <div className="macro-unit">g</div>
                  <div className="macro-name">Protéines</div>
                </div>
                <div className="macro-box">
                  <div className="macro-val">{result.carbs}</div>
                  <div className="macro-unit">g</div>
                  <div className="macro-name">Glucides</div>
                </div>
                <div className="macro-box">
                  <div className="macro-val">{result.fat}</div>
                  <div className="macro-unit">g</div>
                  <div className="macro-name">Lipides</div>
                </div>
              </div>

              <div className="hint-row">
                <div className="hint">
                  <strong>{result.bmr} kcal</strong>
                  Métabolisme de base
                </div>
                <div className="hint">
                  <strong>{Math.round(result.protein * 4 + result.carbs * 4 + result.fat * 9)} kcal</strong>
                  Total macros
                </div>
              </div>

              <button className="btn-reset" onClick={reset}>↩ Recommencer un calcul</button>
            </div>
          )}

        </div>

        <p style={{ textAlign: "center", fontSize: 11, color: "#2e3347", marginTop: 20 }}>
          Calcul basé sur la formule Mifflin-St Jeor · Usage indicatif
        </p>
      </div>
    </div>
  );
}
