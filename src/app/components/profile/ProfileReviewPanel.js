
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
    icon: Plus,
    className: "add",
  },
  UPDATE: {
    label: "Information update",
    icon: Pencil,
    className: "update",
  },
  DELETE: {
    label: "Remove information",
    icon: Trash2,
    className: "delete",
  },
  UNCHANGED: {
    label: "No changes",
    icon: Minus,
    className: "unchanged",
  },
  NEEDS_CLARIFICATION: {
    label: "Needs clarification",
    icon: HelpCircle,
    className: "clarification",
  },
};

function formatValue(value) {
  if (value === null || value === undefined || value === "") {
    return "Not provided";
  }

  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }

  if (Array.isArray(value)) {
    return value.length
      ? value.map((item) => formatValue(item)).join(", ")
      : "Not provided";
  }

  if (typeof value === "object") {
    return Object.entries(value)
      .filter(([, item]) => item !== null && item !== undefined && item !== "")
      .map(([key, item]) => {
        const label = key
          .replace(/([A-Z])/g, " $1")
          .replace(/^./, (char) => char.toUpperCase());

        return `${label}: ${formatValue(item)}`;
      })
      .join("\n");
  }

  return String(value);
}

function getProposalTitle(proposal) {
  return (
    proposal.fieldLabel ||
    proposal.field ||
    proposal.section ||
    proposal.path ||
    "Profile information"
  );
}

function getProposalSection(proposal) {
  return (
    proposal.section ||
    proposal.category ||
    proposal.fieldLabel ||
    "Profile"
  );
}

export default function ProfileReviewPanel({
  proposals = [],
  onApprove,
  onReject,
  onApproveAll,
  reviewing = false,
}) {
  const safeProposals = Array.isArray(proposals) ? proposals : [];

  const pendingProposals = safeProposals.filter(
    (proposal) => proposal.status === "PENDING"
  );

  const approvedCount = safeProposals.filter(
    (proposal) => proposal.status === "APPROVED"
  ).length;

  const rejectedCount = safeProposals.filter(
    (proposal) => proposal.status === "REJECTED"
  ).length;

  const eligiblePendingProposals = pendingProposals.filter(
    (proposal) =>
      proposal.action !== "NEEDS_CLARIFICATION" &&
      proposal.action !== "UNCHANGED"
  );

  if (safeProposals.length === 0) {
    return (
      <section className="cs-review-panel">
        <div className="cs-review-empty">
          <FileText size={34} />
          <h3>No suggestions to review</h3>
          <p>
            Your AI-generated profile suggestions will appear here after
            you submit your career information.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="cs-review-panel">
      <div className="cs-review-header">
        <div>
          <h2>Review Your Profile Suggestions</h2>
          <p>
            Review each suggestion carefully. Only approved information
            will be added to your master profile.
          </p>
        </div>

        <div className="cs-review-total">
          {safeProposals.length} Suggestions
        </div>
      </div>

      <div className="cs-review-summary">
        <div className="cs-review-stat">
          <strong>{safeProposals.length}</strong>
          <span>Total</span>
        </div>

        <div className="cs-review-stat approved">
          <strong>{approvedCount}</strong>
          <span>Approved</span>
        </div>

        <div className="cs-review-stat pending">
          <strong>{pendingProposals.length}</strong>
          <span>Pending</span>
        </div>

        <div className="cs-review-stat rejected">
          <strong>{rejectedCount}</strong>
          <span>Rejected</span>
        </div>
      </div>

      {eligiblePendingProposals.length > 1 && (
        <div className="cs-review-bulk-action">
          <div>
            <strong>Approve eligible suggestions</strong>
            <p>
              This approves {eligiblePendingProposals.length} suggestions
              that do not need clarification.
            </p>
          </div>

          <button
            type="button"
            className="cs-review-approve-all"
            onClick={onApproveAll}
            disabled={reviewing}
          >
            <Check size={16} />
            {reviewing ? "Processing..." : "Approve All"}
          </button>
        </div>
      )}

      <div className="cs-review-list">
        {safeProposals.map((proposal, index) => {
          const action =
            ACTION_CONFIG[proposal.action] ||
            ACTION_CONFIG.NEEDS_CLARIFICATION;

          const ActionIcon = action.icon;

          const isPending = proposal.status === "PENDING";
          const isApproved = proposal.status === "APPROVED";
          const isRejected = proposal.status === "REJECTED";

          const canApprove =
            isPending &&
            proposal.action !== "NEEDS_CLARIFICATION" &&
            proposal.action !== "UNCHANGED";

          return (
            <article
              className={`cs-review-card ${proposal.status?.toLowerCase() || "pending"}`}
              key={proposal.id || `proposal-${index}`}
            >
              <div className="cs-review-card-header">
                <div className="cs-review-card-title">
                  <span className={`cs-review-action-icon ${action.className}`}>
                    <ActionIcon size={17} />
                  </span>

                  <div>
                    <h3>{getProposalTitle(proposal)}</h3>
                    <span className="cs-review-section">
                      {getProposalSection(proposal)}
                    </span>
                  </div>
                </div>

                <span
                  className={`cs-review-status ${
                    isApproved
                      ? "approved"
                      : isRejected
                        ? "rejected"
                        : "pending"
                  }`}
                >
                  {isApproved
                    ? "Approved"
                    : isRejected
                      ? "Rejected"
                      : "Pending"}
                </span>
              </div>

              <div className="cs-review-action-label">
                {action.label}
              </div>

              {proposal.action === "UPDATE" && (
                <div className="cs-review-comparison">
                  <div className="cs-review-value old">
                    <span>Current information</span>
                    <p>{formatValue(proposal.oldValue)}</p>
                  </div>

                  <div className="cs-review-value proposed">
                    <span>Proposed information</span>
                    <p>{formatValue(proposal.proposedValue)}</p>
                  </div>
                </div>
              )}

              {proposal.action === "ADD" && (
                <div className="cs-review-value proposed">
                  <span>New information</span>
                  <p>{formatValue(proposal.proposedValue)}</p>
                </div>
              )}

              {proposal.action === "DELETE" && (
                <div className="cs-review-value old">
                  <span>Information to be removed</span>
                  <p>{formatValue(proposal.oldValue)}</p>
                </div>
              )}

              {(proposal.action === "UNCHANGED" ||
                proposal.action === "NEEDS_CLARIFICATION") && (
                <div className="cs-review-value proposed">
                  <span>Extracted information</span>
                  <p>
                    {formatValue(
                      proposal.proposedValue ?? proposal.oldValue
                    )}
                  </p>
                </div>
              )}

              {proposal.explanation && (
                <div className="cs-review-explanation">
                  <AlertCircle size={15} />
                  <p>{proposal.explanation}</p>
                </div>
              )}

              {proposal.question && (
                <div className="cs-review-question">
                  <strong>Clarification required:</strong>
                  <p>{proposal.question}</p>
                </div>
              )}

              {proposal.action === "NEEDS_CLARIFICATION" && isPending && (
                <p className="cs-review-info">
                  Approval is unavailable until this information is
                  clarified.
                </p>
              )}

              {proposal.action === "UNCHANGED" && isPending && (
                <p className="cs-review-info">
                  No approval is needed because this information is
                  unchanged.
                </p>
              )}

              {isPending && (
                <div className="cs-review-actions">
                  {canApprove && (
                    <button
                      type="button"
                      className="cs-review-approve"
                      onClick={() => onApprove?.(proposal.id)}
                      disabled={reviewing}
                    >
                      <Check size={16} />
                      Approve
                    </button>
                  )}

                  <button
                    type="button"
                    className="cs-review-reject"
                    onClick={() => onReject?.(proposal.id)}
                    disabled={reviewing}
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
    </section>
  );
}
