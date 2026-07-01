import { useCallback, useRef, useState } from "react";
import {
  FileText, Upload, Sparkles, AlertTriangle, CheckCircle2, XCircle,
  Target, ListChecks, KeyRound, Lightbulb, Trash2, Loader2, FileSearch,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { extractPdfText } from "@/lib/pdf";
import { analyze, type AnalysisResult } from "@/lib/analyzer";
import { ScoreRing } from "./ScoreRing";
import { toast } from "@/hooks/use-toast";

type Mode = "pdf" | "paste";

export function Analyzer() {
  const [mode, setMode] = useState<Mode>("pdf");
  const [file, setFile] = useState<File | null>(null);
  const [resumeText, setResumeText] = useState("");
  const [pastedResume, setPastedResume] = useState("");
  const [jd, setJd] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(async (f: File) => {
    setError(null);
    if (f.type !== "application/pdf" && !f.name.toLowerCase().endsWith(".pdf")) {
      setError("Please upload a PDF file.");
      return;
    }
    setFile(f);
    setResumeText("");
    try {
      const text = await extractPdfText(f);
      if (!text || text.replace(/\s/g, "").length < 40) {
        setError("This PDF appears to be scanned or empty. Paste your resume text below instead.");
        setMode("paste");
      } else {
        setResumeText(text);
      }
    } catch (e) {
      console.error(e);
      setError("Could not read that PDF. Try pasting your resume text instead.");
      setMode("paste");
    }
  }, []);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files?.[0];
    if (f) handleFile(f);
  };

  const runAnalysis = async () => {
    setError(null);
    const source = mode === "pdf" ? resumeText : pastedResume;
    if (!source.trim()) {
      setError(mode === "pdf" ? "Upload a resume PDF first." : "Paste your resume text first.");
      return;
    }
    if (!jd.trim() || jd.trim().length < 40) {
      setError("Paste a job description (at least a short paragraph).");
      return;
    }
    setLoading(true);
    try {
      // small delay to let UI settle for feedback
      await new Promise((r) => setTimeout(r, 350));
      const r = analyze(source, jd);
      setResult(r);
      toast({ title: `Analysis complete — ${r.verdict.title}`, description: `ATS score: ${r.overall}/100` });
    } catch (e) {
      console.error(e);
      setError("Something went wrong analyzing your resume. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setFile(null); setResumeText(""); setPastedResume(""); setResult(null); setError(null);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
      {/* Input panel */}
      <section className="rounded-xl border border-border bg-surface p-5 shadow-[var(--shadow-sm)] h-fit lg:sticky lg:top-6">
        <header className="mb-4">
          <h2 className="text-sm font-semibold text-foreground">1. Your resume</h2>
          <p className="text-xs text-muted-foreground mt-0.5">PDF preferred. Falls back to pasted text.</p>
        </header>

        <div className="flex items-center gap-1 rounded-lg bg-surface-muted p-1 mb-3 text-xs">
          <button
            onClick={() => setMode("pdf")}
            className={`flex-1 rounded-md px-3 py-1.5 font-medium transition ${mode === "pdf" ? "bg-surface text-foreground shadow-sm" : "text-muted-foreground"}`}
          >Upload PDF</button>
          <button
            onClick={() => setMode("paste")}
            className={`flex-1 rounded-md px-3 py-1.5 font-medium transition ${mode === "paste" ? "bg-surface text-foreground shadow-sm" : "text-muted-foreground"}`}
          >Paste text</button>
        </div>

        {mode === "pdf" ? (
          <div>
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={onDrop}
              onClick={() => inputRef.current?.click()}
              className={`cursor-pointer rounded-lg border-2 border-dashed p-6 text-center transition ${dragOver ? "border-primary bg-primary-soft/40" : "border-border hover:border-primary/50 hover:bg-surface-muted"}`}
            >
              <input
                ref={inputRef} type="file" accept="application/pdf" className="hidden"
                onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
              />
              <Upload className="mx-auto h-6 w-6 text-muted-foreground" />
              <p className="mt-2 text-sm font-medium text-foreground">
                {file ? file.name : "Drop your resume PDF"}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {file ? `${(file.size / 1024).toFixed(0)} KB` : "or click to browse"}
              </p>
            </div>
            {resumeText && (
              <div className="mt-2 flex items-center gap-1.5 text-xs text-success">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Extracted {resumeText.split(/\s+/).length} words
              </div>
            )}
          </div>
        ) : (
          <Textarea
            value={pastedResume}
            onChange={(e) => setPastedResume(e.target.value)}
            placeholder="Paste your resume text here…"
            className="min-h-[180px] resize-y text-sm"
          />
        )}

        <div className="mt-6">
          <h2 className="text-sm font-semibold text-foreground">2. Job description</h2>
          <p className="text-xs text-muted-foreground mt-0.5 mb-2">Paste the full JD for best results.</p>
          <Textarea
            value={jd}
            onChange={(e) => setJd(e.target.value)}
            placeholder="Paste the job description you're targeting…"
            className="min-h-[200px] resize-y text-sm"
          />
        </div>

        {error && (
          <div className="mt-3 flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/5 p-2.5 text-xs text-destructive">
            <AlertTriangle className="h-4 w-4 flex-none mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-4 flex gap-2">
          <Button onClick={runAnalysis} disabled={loading} className="flex-1">
            {loading ? (<><Loader2 className="h-4 w-4 animate-spin" /> Analyzing…</>) : (<><Sparkles className="h-4 w-4" /> Analyze Resume</>)}
          </Button>
          {(file || pastedResume || jd || result) && (
            <Button variant="ghost" size="icon" onClick={reset} title="Reset">
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      </section>

      {/* Results panel */}
      <section className="min-w-0">
        {!result && !loading && <EmptyState />}
        {loading && <LoadingState />}
        {result && !loading && <Results result={result} />}
      </section>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-xl border border-dashed border-border bg-surface/50 p-10 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary-soft text-primary">
        <FileSearch className="h-6 w-6" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-foreground">Your match report will appear here</h3>
      <p className="mt-1 text-sm text-muted-foreground max-w-md mx-auto">
        Upload a resume and paste a job description on the left, then click Analyze. We'll show a score, skill gaps, and clear next steps.
      </p>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="rounded-xl border border-border bg-surface p-10 text-center">
      <Loader2 className="mx-auto h-6 w-6 animate-spin text-primary" />
      <p className="mt-3 text-sm text-muted-foreground">Analyzing resume against the job description…</p>
    </div>
  );
}

function Results({ result }: { result: AnalysisResult }) {
  const toneBg = result.verdict.tone === "success" ? "bg-success-soft text-success"
    : result.verdict.tone === "warning" ? "bg-warning-soft text-warning"
    : "bg-primary-soft text-primary";

  return (
    <div className="space-y-4">
      {/* Header card */}
      <div className="rounded-xl border border-border bg-surface p-6 shadow-[var(--shadow-sm)]">
        <div className="flex flex-col-reverse gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${toneBg}`}>
              <Target className="h-3 w-3" />
              {result.verdict.title}
            </span>
            <h2 className="mt-3 text-xl font-semibold text-foreground">
              {result.overall >= 80 ? "Your resume aligns well with this role."
                : result.overall >= 60 ? "Solid foundation — a few tweaks will lift your score."
                : "This role needs targeted tailoring to pass ATS filters."}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Weighted from skill match, keyword alignment, resume sections, ATS formatting, and action verbs.
            </p>
          </div>
          <ScoreRing score={result.overall} tone={result.verdict.tone} />
        </div>
      </div>

      {/* Breakdown */}
      <div className="rounded-xl border border-border bg-surface p-5">
        <SectionTitle icon={<ListChecks className="h-4 w-4" />}>Score breakdown</SectionTitle>
        <div className="mt-3 space-y-3">
          {result.breakdown.map((b) => (
            <div key={b.label}>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-foreground font-medium">{b.label} <span className="text-muted-foreground font-normal">· {b.weight}%</span></span>
                <span className="text-muted-foreground tabular-nums">{b.score}/100</span>
              </div>
              <div className="h-1.5 rounded-full bg-surface-muted overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${b.score >= 75 ? "bg-success" : b.score >= 50 ? "bg-primary" : "bg-warning"}`}
                  style={{ width: `${b.score}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Skills */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-border bg-surface p-5">
          <SectionTitle icon={<CheckCircle2 className="h-4 w-4 text-success" />}>
            Matched skills <Count>{result.matchedSkills.length}</Count>
          </SectionTitle>
          <ChipList items={result.matchedSkills} tone="success" empty="No matching skills detected yet." />
        </div>
        <div className="rounded-xl border border-border bg-surface p-5">
          <SectionTitle icon={<XCircle className="h-4 w-4 text-warning" />}>
            Missing skills <Count>{result.missingSkills.length}</Count>
          </SectionTitle>
          <ChipList items={result.missingSkills} tone="warning" empty="No skill gaps — nice work." />
        </div>
      </div>

      {/* Keywords */}
      <div className="rounded-xl border border-border bg-surface p-5">
        <SectionTitle icon={<KeyRound className="h-4 w-4" />}>
          Keyword alignment
          <Count>{result.keywords.matched.length}/{result.keywords.total}</Count>
        </SectionTitle>
        <p className="text-xs text-muted-foreground mt-1 mb-3">Top job-description terms and whether they appear in your resume.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Present</div>
            <ChipList items={result.keywords.matched.slice(0, 20)} tone="neutral" empty="None detected." />
          </div>
          <div>
            <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Missing</div>
            <ChipList items={result.keywords.missing.slice(0, 20)} tone="warning" empty="None missing." />
          </div>
        </div>
      </div>

      {/* Sections */}
      <div className="rounded-xl border border-border bg-surface p-5">
        <SectionTitle icon={<FileText className="h-4 w-4" />}>Resume sections</SectionTitle>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {[...result.sections.present.map((s) => ({ s, ok: true })), ...result.sections.missing.map((s) => ({ s, ok: false }))].map(({ s, ok }) => (
            <div key={s} className="flex items-center gap-2 text-sm">
              {ok
                ? <CheckCircle2 className="h-4 w-4 text-success flex-none" />
                : <XCircle className="h-4 w-4 text-warning flex-none" />}
              <span className={ok ? "text-foreground" : "text-muted-foreground"}>{s}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Recommendations */}
      <div className="rounded-xl border border-border bg-surface p-5">
        <SectionTitle icon={<Lightbulb className="h-4 w-4 text-primary" />}>Recommendations</SectionTitle>
        <ul className="mt-3 space-y-2.5">
          {result.recommendations.map((r, i) => (
            <li key={i} className="flex gap-2.5 text-sm text-foreground">
              <span className="mt-1 h-1.5 w-1.5 flex-none rounded-full bg-primary" />
              <span>{r}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function SectionTitle({ children, icon }: { children: React.ReactNode; icon: React.ReactNode }) {
  return (
    <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
      {icon}
      <span className="flex items-center gap-2">{children}</span>
    </h3>
  );
}

function Count({ children }: { children: React.ReactNode }) {
  return <span className="rounded-md bg-surface-muted px-1.5 py-0.5 text-xs font-medium text-muted-foreground tabular-nums">{children}</span>;
}

function ChipList({ items, tone, empty }: { items: string[]; tone: "success" | "warning" | "neutral"; empty: string }) {
  if (items.length === 0) return <p className="text-xs text-muted-foreground">{empty}</p>;
  const cls =
    tone === "success" ? "bg-success-soft text-success border-success/20"
    : tone === "warning" ? "bg-warning-soft text-warning border-warning/20"
    : "bg-surface-muted text-foreground border-border";
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((s) => (
        <span key={s} className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${cls}`}>
          {s}
        </span>
      ))}
    </div>
  );
}