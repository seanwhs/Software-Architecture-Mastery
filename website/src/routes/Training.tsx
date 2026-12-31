import { Download, FileText, Presentation } from "lucide-react";
import { Badge, Card, CardTeal, SectionTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { withBase } from "../lib/utils";

const DOWNLOADS = [
  { extension: false, file: "downloads/main-book.pdf", title: "Main Book (PDF)", desc: "Architecting Resilient Software — 13 chapters + appendices (incl. the Architecture Field Guide extension), print edition" },
  { extension: false, file: "downloads/companion-workbook.pdf", title: "Companion Workbook (PDF)", desc: "21 labs + worksheets (Modules 1–9 incl. extension) with complete worked answer keys" },
  { extension: false, file: "downloads/slide-deck.pdf", title: "Slide Deck (PDF)", desc: "42 slides covering every module, with lab cues and recap quizzes" },
  { extension: false, file: "downloads/student-guide.pdf", title: "Student Guide (PDF)", desc: "Prep checklist, note prompts, checkpoints, 30-60-90 plan, field-guide extension (Part 6)" },
  { extension: false, file: "downloads/trainer-guide.pdf", title: "Trainer Guide (PDF, facilitator copy)", desc: "Run of show, demo scripts, misconception + troubleshooting matrices, rubric, extension facilitation (Part 8)" },
  { file: "downloads/book-update-supplement.pdf", title: "Book Supplement — Ch. 11–13 (PDF)", desc: "Architecture Field Guide extension: principles & patterns, distributed systems, cloud-native & resilience", extension: true },
  { file: "downloads/workbook-update-supplement.pdf", title: "Workbook Supplement — Modules 7–9 (PDF)", desc: "Pattern-fit, event and failure-policy exercises with evidence criteria", extension: true },
  { file: "downloads/student-guide-update.pdf", title: "Student Guide Update (PDF)", desc: "Extension outcomes, study sequence, self-check, capstone extension", extension: true },
  { file: "downloads/trainer-guide-update.pdf", title: "Trainer Guide Update (PDF)", desc: "Extension facilitation plan, timing, assessment, misconceptions", extension: true },
  { file: "downloads/tutorial-track-update.pdf", title: "Tutorial Track Update (PDF)", desc: "Parts 07–10 with examples in Python, JavaScript, C++, and Java", extension: true },
];

export default function Training() {
  return (
    <div className="space-y-8">
      <SectionTitle
        kicker="Training materials"
        title="Guides, deck and print editions"
        sub="Every artefact below is generated from the same source text as this portal, so the print and web editions never diverge. All files ship inside the repository under training/ and books/."
      />
      <div className="grid gap-4 sm:grid-cols-2">
        {DOWNLOADS.map((d) => (
          <CardTeal key={d.file} className="flex h-full flex-col justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                {d.extension && <Badge tone="orange">Field-guide extension</Badge>}
                {d.file.includes("slide") ? <Presentation size={18} className="text-[color:var(--color-teal)]" aria-hidden="true" /> : <FileText size={18} className="text-[color:var(--color-teal)]" aria-hidden="true" />}
                <h3 className="font-semibold">{d.title}</h3>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[color:var(--color-inksub)]">{d.desc}</p>
            </div>
            <Button asChild variant="outline" size="sm" className="w-fit">
              <a href={withBase(d.file)} download>
                <Download size={14} aria-hidden="true" /> Download
              </a>
            </Button>
          </CardTeal>
        ))}
      </div>
      <Card>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="orange">Facilitator note</Badge>
          <h3 className="font-semibold">Running a cohort?</h3>
        </div>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[color:var(--color-inksub)]">
          The trainer guide is the facilitator copy: it contains the run-of-show timetable for all three delivery formats,
          slide-by-slide cues for this deck, four tested live-demo scripts, the misconception matrix and the grading notes
          for every assessed artefact. Learners should receive the student guide only. Both guides share the same rubric
          (pass ≥ 14/20, distinction ≥ 18/20) as the workbook's capstone section.
        </p>
      </Card>
    </div>
  );
}
