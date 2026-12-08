
"use client";

import {
  Check,
  X,
  AlertCircle,
  Plus,
  Pencil,
  Trash2,
  Minus,
  HelpCircle,
  FileText,
} from "lucide-react";

const ACTION_CONFIG = {
  ADD: {
    label: "New information",
    className: "add",
    icon: Plus,
  },
  UPDATE: {
    label: "Update existing information",
    className: "update",
    icon: Pencil,
  },
  DELETE: {
    label: "Remove information",
    className: "delete",
    icon: Trash2,
  },
  UNCHANGED: {
    label: "No change",
    className: "unchanged",
    icon: Minus,
  },
  NEEDS_CLARIFICATION: {
    label: "Clarification required",
    className: "clarification",
    icon: HelpCircle,
  },
};

function formatValue(value) {
  if (value === null || value === undefined || value === "") {
    return "Not provided";
  }

  if (Array.isArray(value)) {
    return value.map(formatValue).join(", ");
  }

  if (typeof value === "object") {
    return Object.entries(value)
      .map(([key, item]) => `${key}: ${formatValue(item)}`)
      .join(" · ");
  }

  return String(value);
}

export default function ProfileReviewPanel({
  proposals = [],
  onApprove,
  onReject,
  onApproveAll,
}) {
  if (!proposals.length) return null;

  const pendingProposals = proposals.filter(
    (item) => item.status === "PENDING"
  );

  const approvedCount = proposals.filter(
    (item) => item.status === "APPROVED"
  ).length;

  const rejectedCount = proposals.filter(
    (item) => item.status === "REJECTED"
  ).length;

  return (
    <section className="cs-review-panel">
      <div className="cs-review-header">
        <div className="cs-review-heading">
          <div className="cs-review-icon">
            <FileText size={23} />
          </div>

          <div>
            <span className="cs-review-eyebrow">
              PROFILE CHANGE REVIEW
            </span>

            <h2>Review Your Information</h2>

            <p>
              Check each suggestion carefully. Nothing will be
              saved until you approve it.
            </p>
          </div>
        </div>

        <div className="cs-review-count">
          {pendingProposals.length} Pending
        </div>
      </div>

      <div className="cs-review-summary">
        <div>
          <strong>{proposals.length}</strong>
          <span>Total suggestions</span>
        </div>

        <div>
          <strong>{approvedCount}</strong>
          <span>Approved</span>
        </div>

        <div>
          <strong>{rejectedCount}</strong>
          <span>Rejected</span>
        </div>

        <div>
          <strong>{pendingProposals.length}</strong>
          <span>Awaiting review</span>
        </div>
      </div>

      <div className="cs-review-list">
        {proposals.map((proposal) => {
          const action =
            ACTION_CONFIG[proposal.action] ||
            ACTION_CONFIG.NEEDS_CLARIFICATION;

          const ActionIcon = action.icon;

          return (
            <article
              key={proposal.id}
              className={`cs-review-card ${action.className}`}
            >
              <div className="cs-review-card-top">
                <div>
                  <span className="cs-review-field">
                    {proposal.fieldLabel ||
                      proposal.field ||
                      "Profile information"}
                  </span>

                  <span className={`cs-action-badge ${action.className}`}>
                    <ActionIcon size={13} />
                    {action.label}
                  </span>
                </div>

                <span className={`cs-proposal-status ${(
                  proposal.status || "PENDING"
                ).toLowerCase()}`}>
                  {proposal.status || "PENDING"}
                </span>
              </div>

              {(proposal.action === "UPDATE" ||
                proposal.action === "DELETE") && (
                <div className="cs-review-value">
                  <span>Current information</span>
                  <p>{formatValue(proposal.oldValue)}</p>
                </div>
              )}

              {proposal.action !== "DELETE" &&
                proposal.action !== "UNCHANGED" && (
                  <div className="cs-review-value proposed">
                    <span>Proposed information</span>
                    <p>{formatValue(proposal.proposedValue)}</p>
                  </div>
                )}

              {proposal.action === "DELETE" && (
                <div className="cs-review-value proposed">
                  <span>Proposed action</span>
                  <p>This information will be removed if approved.</p>
                </div>
              )}

              {proposal.action === "NEEDS_CLARIFICATION" && (
                <div className="cs-review-warning">
                  <AlertCircle size={17} />
                  <p>
                    {proposal.question ||
                      proposal.explanation ||
                      "Please clarify this information before saving."}
                  </p>
                </div>
              )}

              {proposal.explanation &&
                proposal.action !== "NEEDS_CLARIFICATION" && (
                  <p className="cs-review-explanation">
                    {proposal.explanation}
                  </p>
                )}

              {proposal.status === "PENDING" && (
                <div className="cs-review-actions">
                  {proposal.action !== "NEEDS_CLARIFICATION" &&
                    proposal.action !== "UNCHANGED" && (
                      <button
                        type="button"
                        className="cs-approve-button"
                        onClick={() => onApprove?.(proposal.id)}
                      >
                        <Check size={16} />
                        Approve
                      </button>
                    )}

                  <button
                    type="button"
                    className="cs-reject-button"
                    onClick={() => onReject?.(proposal.id)}
                  >
                    <X size={16} />
                    Reject
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>

      {pendingProposals.length > 1 && (
        <button
          type="button"
          className="cs-approve-all"
          onClick={onApproveAll}
        >
          <Check size={17} />
          Approve All Eligible Changes
        </button>
      )}

      <div className="cs-review-footer">
        <AlertCircle size={16} />
        <p>
          Approved changes will update your profile. Rejected
          suggestions will not modify your existing information.
          Clarification-required items cannot be approved yet.
        </p>
      </div>
    </section>
  );
}
