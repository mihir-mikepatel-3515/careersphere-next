
"use client";

import { useState } from "react";

import {
  ClipboardPenLine,
  ChevronDown,
} from "lucide-react";

import AIProfileAssistant from "./AIProfileAssistant";
import DocumentUpload from "./DocumentUpload";

export default function ProfileInputMethods({
  onAnalyzeText,
  onDocumentSelected,
  children,
}) {
  const [showManualForm, setShowManualForm] = useState(false);

  async function handleAIAnalysis(proposals) {
    if (typeof onAnalyzeText !== "function") {
      throw new Error("Profile review handler is not connected.");
    }

    await onAnalyzeText(proposals, "AI_TEXT");
  }

  async function handleDocumentAnalysis(proposals) {
    if (typeof onAnalyzeText !== "function") {
      throw new Error("Profile review handler is not connected.");
    }

    await onAnalyzeText(proposals, "DOCUMENT_UPLOAD");
  }

  return (
    <div className="cs-profile-input-methods">

      {/* METHOD 1: AI CAREER ASSISTANT */}

      <AIProfileAssistant
        onAnalyze={handleAIAnalysis}
      />

      <div className="cs-input-method-divider">
        <span>OR USE ANOTHER METHOD</span>
      </div>

      <div className="cs-profile-input-grid">

        {/* METHOD 2: DOCUMENT UPLOAD */}

        <DocumentUpload
          onFileSelected={onDocumentSelected}
          onAnalyze={handleDocumentAnalysis}
        />

        {/* METHOD 3: MANUAL ENTRY */}

        <section className="cs-manual-panel">
          <div className="cs-input-method-heading">

            <div className="cs-manual-icon">
              <ClipboardPenLine size={23} />
            </div>

            <div>
              <h2>Fill Information Manually</h2>

              <p>
                Enter your personal and professional details
                directly into profile forms.
              </p>
            </div>

          </div>

          <button
            type="button"
            className="cs-manual-toggle"
            onClick={() =>
              setShowManualForm((current) => !current)
            }
            aria-expanded={showManualForm}
          >
            <span>
              <ClipboardPenLine size={17} />

              {showManualForm
                ? "Hide Profile Forms"
                : "Open Profile Forms"}
            </span>

            <ChevronDown
              size={18}
              className={
                showManualForm ? "cs-chevron-open" : ""
              }
            />
          </button>
        </section>

      </div>

      {/* EXISTING MANUAL PROFILE FORMS */}

      {showManualForm && (
        <section className="cs-manual-form-area">
          {children}
        </section>
      )}

    </div>
  );
}
