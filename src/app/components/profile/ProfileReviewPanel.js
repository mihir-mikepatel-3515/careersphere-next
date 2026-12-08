
"use client";

import "./ProfileReviewPanel.css";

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

// --------------------------------------------------
// ACTION CONFIGURATION
// --------------------------------------------------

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

// --------------------------------------------------
// FORMAT VALUES
// --------------------------------------------------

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
      .filter(
        ([key, item]) =>
          key !== "id" &&
          key !== "createdAt" &&
          key !== "updatedAt" &&
          item !== null &&
          item !== undefined &&
          item !== ""
      )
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

// --------------------------------------------------
// PROPOSAL TITLES
// --------------------------------------------------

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

// --------------------------------------------------
// NORMALIZE SECTION NAME
// --------------------------------------------------


function getSectionKey(proposal) {
  const candidates = [
    proposal.section,
    proposal.path,
    proposal.field,
    proposal.fieldLabel,
  ];

  const aliases = {
    "industry experience": "industryExperience",
    "management and leadership": "managementLeadership",
    "management leadership": "managementLeadership",
  };

  for (const candidate of candidates) {
    if (!candidate) continue;

    const normalized = String(candidate)
      .trim()
      .toLowerCase()
      .replace(/[_-]/g, " ");

    const firstPart = normalized.split(".")[0].trim();

    if (aliases[firstPart]) {
      return aliases[firstPart];
    }

    const compact = firstPart.replace(/\s/g, "");

    if (compact === "industryexperience") {
      return "industryExperience";
    }

    if (compact === "managementleadership") {
      return "managementLeadership";
    }
  }

  return proposal.section || proposal.path || "";
}


// --------------------------------------------------
// CHECK WHETHER A PROPOSAL CAN BE APPROVED
// --------------------------------------------------

function getApprovalIssue(proposal) {
  if (proposal.action !== "ADD") {
    return "";
  }

  const section = getSectionKey(proposal);

  const requiredFields = {
    industryExperience: [
      "industry",
      "jobTitle",
      "organization",
    ],

    managementLeadership: [
      "leadershipTitle",
      "organization",
    ],
  };

  const fieldsToCheck = requiredFields[section];

  // Other sections are validated by their own record handling.
  if (!fieldsToCheck) {
    return "";
  }

  const value = proposal.proposedValue;

  if (
    !value ||
    typeof value !== "object" ||
    Array.isArray(value)
  ) {
    return "This suggestion needs a structured record. Please enter the missing information manually.";
  }

  const missingFields = fieldsToCheck.filter((field) => {
    const fieldValue = value[field];

    return (
      typeof fieldValue !== "string" ||
      !fieldValue.trim()
    );
  });

  if (missingFields.length > 0) {
    return `Please provide: ${missingFields.join(", ")}.`;
  }

  return "";
}

// --------------------------------------------------
// COMPONENT
// --------------------------------------------------

export default function ProfileReviewPanel({
  proposals = [],
  onApprove,
  onReject,
  onApproveAll,
  reviewing = false,
}) {
  const safeProposals = Array.isArray(proposals)
    ? proposals
    : [];

  const pendingProposals = safeProposals.filter(
    (proposal) => proposal.status === "PENDING"
  );

  const approvedCount = safeProposals.filter(
    (proposal) => proposal.status === "APPROVED"
  ).length;

  const rejectedCount = safeProposals.filter(
    (proposal) => proposal.status === "REJECTED"
  ).length;

  // Only genuinely approvable pending suggestions are included.
  const eligiblePendingProposals = pendingProposals.filter(
    (proposal) =>
      proposal.action !== "NEEDS_CLARIFICATION" &&
      proposal.action !== "UNCHANGED" &&
      !getApprovalIssue(proposal)
  );

  // ------------------------------------------------
  // EMPTY STATE
  // ------------------------------------------------

  if (safeProposals.length === 0) {
    return (
      <section className="cs-review-panel">
        <div className="cs-review-empty">
          <FileText size={34} />

          <h3>No suggestions to review</h3>

          <p>
            Your AI-generated profile suggestions will appear here
            after you submit your career information.
          </p>
        </div>
      </section>
    );
  }

  // ------------------------------------------------
  // MAIN UI
  // ------------------------------------------------

  return (
    <section className="cs-review-panel">

      {/* HEADER */}

      <div className="cs-review-header">
        <div>
          <h2>Review Your Profile Suggestions</h2>

          <p>
            Review each suggestion carefully. Only approved
            information will be added to your master profile.
          </p>
        </div>

        <div className="cs-review-total">
          {safeProposals.length} Suggestions
        </div>
      </div>

      {/* SUMMARY */}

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

      {/* APPROVE ALL */}

      {eligiblePendingProposals.length > 1 && (
        <div className="cs-review-bulk-action">

          <div>
            <strong>Approve eligible suggestions</strong>

            <p>
              This approves {eligiblePendingProposals.length}{" "}
              suggestions that do not need clarification.
            </p>
          </div>

          <button
            type="button"
            className="cs-review-approve-all"
            onClick={onApproveAll}
            disabled={reviewing || !onApproveAll}
          >
            <Check size={16} />

            {reviewing ? "Processing..." : "Approve All"}
          </button>

        </div>
      )}

      {/* PROPOSAL LIST */}

      <div className="cs-review-list">

        {safeProposals.map((proposal, index) => {
          const approvalIssue = getApprovalIssue(proposal);

          // Old suggestions may still have ADD as their action.
          // Display them as clarification-required when incomplete.
          const displayAction = approvalIssue
            ? "NEEDS_CLARIFICATION"
            : proposal.action;

          const action =
            ACTION_CONFIG[displayAction] ||
            ACTION_CONFIG.NEEDS_CLARIFICATION;

          const ActionIcon = action.icon;

          const isPending = proposal.status === "PENDING";
          const isApproved = proposal.status === "APPROVED";
          const isRejected = proposal.status === "REJECTED";

          const canApprove =
            isPending &&
            !approvalIssue &&
            displayAction !== "NEEDS_CLARIFICATION" &&
            displayAction !== "UNCHANGED" &&
            ["ADD", "UPDATE", "DELETE"].includes(displayAction);

          return (
            <article
              className={`cs-review-card ${
                proposal.status?.toLowerCase() || "pending"
              }`}
              key={proposal.id || `proposal-${index}`}
            >

              {/* CARD HEADER */}

              <div className="cs-review-card-header">

                <div className="cs-review-card-title">

                  <span
                    className={`cs-review-action-icon ${action.className}`}
                  >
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

              {/* ACTION LABEL */}

              <div className="cs-review-action-label">
                {action.label}
              </div>

              {/* UPDATE */}

              {displayAction === "UPDATE" && (
                <div className="cs-review-comparison">

                  <div className="cs-review-value old">
                    <span>Current information</span>

                    <p>
                      {formatValue(proposal.oldValue)}
                    </p>
                  </div>

                  <div className="cs-review-value proposed">
                    <span>Proposed information</span>

                    <p>
                      {formatValue(proposal.proposedValue)}
                    </p>
                  </div>

                </div>
              )}

              {/* ADD */}

              {displayAction === "ADD" && (
                <div className="cs-review-value proposed">
                  <span>New information</span>

                  <p>
                    {formatValue(proposal.proposedValue)}
                  </p>
                </div>
              )}

              {/* DELETE */}

              {displayAction === "DELETE" && (
                <div className="cs-review-value old">
                  <span>Information to be removed</span>

                  <p>
                    {formatValue(proposal.oldValue)}
                  </p>
                </div>
              )}

              {/* UNCHANGED / CLARIFICATION */}

              {(displayAction === "UNCHANGED" ||
                displayAction === "NEEDS_CLARIFICATION") && (
                <div className="cs-review-value proposed">
                  <span>Extracted information</span>

                  <p>
                    {formatValue(
                      proposal.proposedValue ?? proposal.oldValue
                    )}
                  </p>
                </div>
              )}

              {/* EXPLANATION */}

              {proposal.explanation && (
                <div className="cs-review-explanation">
                  <AlertCircle size={15} />

                  <p>{proposal.explanation}</p>
                </div>
              )}

              {/* CLARIFICATION QUESTION */}

              {proposal.question && (
                <div className="cs-review-question">
                  <strong>Clarification required:</strong>

                  <p>{proposal.question}</p>
                </div>
              )}

              {/* INCOMPLETE RECORD MESSAGE */}

              {approvalIssue && isPending && (
                <p className="cs-review-info">
                  {approvalIssue}
                </p>
              )}

              {/* CLARIFICATION MESSAGE */}

              {!approvalIssue &&
                displayAction === "NEEDS_CLARIFICATION" &&
                isPending && (
                  <p className="cs-review-info">
                    Approval is unavailable until this information
                    is clarified.
                  </p>
                )}

              {/* UNCHANGED MESSAGE */}

              {displayAction === "UNCHANGED" && isPending && (
                <p className="cs-review-info">
                  No approval is needed because this information
                  is unchanged.
                </p>
              )}

              {/* ACTION BUTTONS */}

              {isPending && (
                <div className="cs-review-actions">

                  {canApprove && (
                    <button
                      type="button"
                      className="cs-review-approve"
                      onClick={() => onApprove?.(proposal.id)}
                      disabled={reviewing || !onApprove}
                    >
                      <Check size={16} />
                      Approve
                    </button>
                  )}

                  <button
                    type="button"
                    className="cs-review-reject"
                    onClick={() => onReject?.(proposal.id)}
                    disabled={reviewing || !onReject}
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
