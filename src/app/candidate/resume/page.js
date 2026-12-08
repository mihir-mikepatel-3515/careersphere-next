
"use client";

import { useEffect, useState } from "react";

const TEMPLATES = [
  { id: "classic", name: "Professional Classic", category: "Corporate", description: "Traditional professional layout" },
  { id: "minimal", name: "Modern Minimal", category: "Modern", description: "Clean typography and spacing" },
  { id: "executive", name: "Executive", category: "Leadership", description: "Designed for senior professionals" },
  { id: "creative", name: "Creative", category: "Creative", description: "Distinctive visual presentation" },
  { id: "technical", name: "Technical", category: "Technology", description: "Skills and technical experience" },
  { id: "ats", name: "ATS Friendly", category: "ATS", description: "Simple, readable structure" },
  { id: "contemporary", name: "Contemporary", category: "Modern", description: "Modern business styling" },
  { id: "academic", name: "Academic", category: "Academic", description: "Education and research focused" },
  { id: "international", name: "International", category: "Global", description: "International career profile" },
  { id: "canadian", name: "Canadian Standard", category: "Regional", description: "Canadian-style resume layout" },
  { id: "european", name: "European", category: "Regional", description: "European professional styling" },
  { id: "compact", name: "Compact", category: "Compact", description: "Space-efficient layout" },
  { id: "twocolumn", name: "Two Column", category: "Modern", description: "Balanced two-column design" },
  { id: "elegant", name: "Elegant", category: "Premium", description: "Refined typography" },
  { id: "bold", name: "Bold", category: "Modern", description: "Strong visual hierarchy" },
  { id: "entry", name: "Entry Level", category: "Career Starter", description: "For early-career professionals" },
  { id: "experienced", name: "Experienced", category: "Professional", description: "Highlights career progression" },
  { id: "project", name: "Project Focused", category: "Technology", description: "Project and achievement focused" },
  { id: "skills", name: "Skills Focused", category: "Professional", description: "Skills-first presentation" },
  { id: "premium", name: "Premium", category: "Premium", description: "Polished premium layout" },
];

const FILTERS = ["All", "Corporate", "Modern", "Technology", "Professional", "Premium", "Regional"];

function ResumeDocument({ template, miniature = false }) {
  const isTwoColumn = ["executive", "twocolumn", "creative", "skills"].includes(template);
  const isCreative = ["creative", "bold", "premium"].includes(template);

  return (
    <div className={`resume-paper resume-${template} ${miniature ? "resume-miniature" : ""}`}>
      <header className="resume-paper-header">
        {isCreative && <div className="resume-accent-bar" />}
        <div>
          <h2>Your Name</h2>
          <p>Professional Job Title</p>
          <div className="resume-contact">
            your.email@example.com · Your City · LinkedIn
          </div>
        </div>
        {isTwoColumn && <div className="resume-avatar-placeholder">YN</div>}
      </header>

      <div className={`resume-paper-body ${isTwoColumn ? "resume-two-column" : ""}`}>
        {isTwoColumn && (
          <aside className="resume-paper-sidebar">
            <section>
              <h3>CONTACT</h3>
              <p>Email address</p>
              <p>Phone number</p>
              <p>Location</p>
            </section>
            <section>
              <h3>SKILLS</h3>
              <p>Communication</p>
              <p>Problem Solving</p>
              <p>Technical Skills</p>
            </section>
            <section>
              <h3>EDUCATION</h3>
              <p>Your Qualification</p>
              <p>Institution Name</p>
            </section>
          </aside>
        )}

        <div className="resume-paper-main">
          <section>
            <h3>PROFESSIONAL SUMMARY</h3>
            <p>
              A dedicated professional with experience in delivering results,
              solving problems and contributing to organizational success.
            </p>
          </section>

          <section>
            <h3>WORK EXPERIENCE</h3>
            <div className="resume-entry">
              <strong>Professional Job Title</strong>
              <span>Company Name · 2024 – Present</span>
              <p>Describe your responsibilities and professional contributions.</p>
              <p>Highlight measurable achievements and results.</p>
            </div>
            <div className="resume-entry">
              <strong>Previous Job Title</strong>
              <span>Previous Company · 2021 – 2024</span>
              <p>Describe your previous experience and responsibilities.</p>
            </div>
          </section>

          {!isTwoColumn && (
            <section>
              <h3>EDUCATION</h3>
              <strong>Your Degree or Qualification</strong>
              <p>Institution Name · Graduation Year</p>
            </section>
          )}

          <section>
            <h3>SKILLS</h3>
            <p>Communication · Problem Solving · Technical Skills · Leadership</p>
          </section>

          <section>
            <h3>PROJECTS</h3>
            <strong>Project Name</strong>
            <p>Short description of your project and its impact.</p>
          </section>
        </div>
      </div>

      <footer className="resume-paper-footer">
        <span>YOUR NAME</span>
        <span>PROFESSIONAL RESUME</span>
      </footer>
    </div>
  );
}

export default function Page() {
  const [selectedTemplate, setSelectedTemplate] = useState("classic");
  const [activeFilter, setActiveFilter] = useState("All");
  const [previewTemplate, setPreviewTemplate] = useState(null);
  const [resumeTitle, setResumeTitle] = useState("My Professional Resume");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedDraft = localStorage.getItem("careersphere-resume-builder-draft");

      if (savedDraft) {
        const draft = JSON.parse(savedDraft);

        if (TEMPLATES.some((item) => item.id === draft.selectedTemplate)) {
          setSelectedTemplate(draft.selectedTemplate);
        }

        if (typeof draft.resumeTitle === "string") {
          setResumeTitle(draft.resumeTitle);
        }
      }
    } catch (error) {
      console.error("Could not load resume builder draft:", error);
    }

    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;

    const draft = {
      selectedTemplate,
      resumeTitle,
      updatedAt: new Date().toISOString(),
      status: "DRAFT",
    };

    localStorage.setItem(
      "careersphere-resume-builder-draft",
      JSON.stringify(draft)
    );
  }, [selectedTemplate, resumeTitle, hydrated]);

  const filteredTemplates =
    activeFilter === "All"
      ? TEMPLATES
      : TEMPLATES.filter((template) => template.category === activeFilter);

  const selected = TEMPLATES.find(
    (template) => template.id === selectedTemplate
  );

  function handleSelectTemplate(templateId) {
    setSelectedTemplate(templateId);
    setPreviewTemplate(null);
  }

  return (
    <main className="resume-builder-page">
      <div className="resume-builder-container">
        <header className="resume-builder-heading">
          <div>
            <span className="resume-eyebrow">CAREERSPHERE · RESUME STUDIO</span>
            <h1>Resume Builder</h1>
            <p>
              Choose a professional design and create a resume that represents
              your career.
            </p>
          </div>

          <div className="resume-draft-status">
            <span className="resume-status-dot" />
            Draft
          </div>
        </header>

        <section className="resume-start-panel">
          <div className="resume-start-copy">
            <span className="resume-eyebrow">YOUR NEXT CAREER MOVE</span>
            <h2>Build a resume that gets noticed.</h2>
            <p>
              Select a design, preview your resume and personalize it using
              your approved career information.
            </p>
          </div>

          <div className="resume-start-icon">CV</div>
        </section>

        <section className="resume-gallery-section">
          <div className="resume-section-heading">
            <div>
              <h2>Choose your resume template</h2>
              <p>20 professional designs. One career profile.</p>
            </div>
            <span className="resume-template-count">20 Templates</span>
          </div>

          <div className="resume-filter-list">
            {FILTERS.map((filter) => (
              <button
                key={filter}
                type="button"
                className={`resume-filter ${activeFilter === filter ? "active" : ""}`}
                onClick={() => setActiveFilter(filter)}
              >
                {filter}
              </button>
            ))}
          </div>

          <div className="resume-template-grid">
            {filteredTemplates.map((template) => (
              <article
                className={`resume-template-card ${
                  selectedTemplate === template.id ? "selected" : ""
                }`}
                key={template.id}
              >
                <button
                  type="button"
                  className="resume-template-preview-button"
                  onClick={() => setPreviewTemplate(template.id)}
                  aria-label={`Preview ${template.name}`}
                >
                  <div className="resume-miniature-frame">
                    <ResumeDocument template={template.id} miniature />
                    <span className="resume-preview-overlay">View Preview</span>
                  </div>
                </button>

                <div className="resume-template-information">
                  <div className="resume-template-title-row">
                    <div>
                      <h3>{template.name}</h3>
                      <p>{template.description}</p>
                    </div>

                    {selectedTemplate === template.id && (
                      <span className="resume-selected-check">✓</span>
                    )}
                  </div>

                  <div className="resume-template-actions">
                    <button
                      type="button"
                      className={`resume-use-button ${
                        selectedTemplate === template.id ? "is-selected" : ""
                      }`}
                      onClick={() => handleSelectTemplate(template.id)}
                    >
                      {selectedTemplate === template.id
                        ? "Selected"
                        : "Use Template"}
                    </button>

                    <button
                      type="button"
                      className="resume-view-button"
                      onClick={() => setPreviewTemplate(template.id)}
                    >
                      Preview
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="resume-current-selection">
          <div>
            <span className="resume-eyebrow">CURRENT SELECTION</span>
            <h2>{selected?.name}</h2>
            <p>
              Your template selection is saved automatically as a local draft.
            </p>
          </div>

          <div className="resume-current-actions">
            <button
              type="button"
              className="resume-secondary-button"
              onClick={() => setPreviewTemplate(selectedTemplate)}
            >
              Preview Selected
            </button>
          </div>
        </section>

        <section className="resume-name-panel">
          <label htmlFor="resume-title">Resume name</label>
          <input
            id="resume-title"
            type="text"
            value={resumeTitle}
            onChange={(event) => setResumeTitle(event.target.value)}
            placeholder="Enter a name for your resume"
          />
          <p>
            Example: Software Developer Resume, Project Manager Resume, or
            International Resume.
          </p>
        </section>
      </div>

      {previewTemplate && (
        <div
          className="resume-preview-modal"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setPreviewTemplate(null);
            }
          }}
        >
          <div className="resume-preview-dialog">
            <header className="resume-preview-modal-header">
              <div>
                <span className="resume-eyebrow">TEMPLATE PREVIEW</span>
                <h2>
                  {TEMPLATES.find((item) => item.id === previewTemplate)?.name}
                </h2>
              </div>

              <button
                type="button"
                className="resume-modal-close"
                onClick={() => setPreviewTemplate(null)}
                aria-label="Close preview"
              >
                ×
              </button>
            </header>

            <div className="resume-full-preview-area">
              <ResumeDocument template={previewTemplate} />
            </div>

            <footer className="resume-preview-modal-footer">
              <button
                type="button"
                className="resume-secondary-button"
                onClick={() => setPreviewTemplate(null)}
              >
                Close Preview
              </button>

              <button
                type="button"
                className="resume-primary-button"
                onClick={() => handleSelectTemplate(previewTemplate)}
              >
                Use This Template
              </button>
            </footer>
          </div>
        </div>
      )}
    </main>
  );
}
