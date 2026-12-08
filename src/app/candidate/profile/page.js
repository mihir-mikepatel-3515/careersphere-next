"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import {
  CheckCircle2,
  LockKeyhole,
  UserRound,
  MapPin,
  FileText,
  Sparkles,
} from "lucide-react";

import ProfileInputMethods from "@/app/components/profile/ProfileInputMethods";
import ProfileReviewPanel from "@/app/components/profile/ProfileReviewPanel";
import MasterProfileWizard from "@/app/components/profile/MasterProfileWizard";

import PersonalInformationForm from "@/app/components/profile/PersonalInformationForm";
import ProfessionalHeadlineForm from "@/app/components/profile/ProfessionalHeadlineForm";
import ProfessionalSummaryStep from "@/app/components/profile/ProfessionalSummaryStep";
import WorkExperienceForm from "@/app/components/profile/WorkExperienceForm";
import EducationForm from "@/app/components/profile/EducationForm";
import InternshipsTrainingForm from "@/app/components/profile/InternshipsTrainingForm";
import CareerGapsTransitionsForm from "@/app/components/profile/CareerGapsTransitionsForm";
import TechnicalSkillsForm from "@/app/components/profile/TechnicalSkillsForm";
import SoftSkillsForm from "@/app/components/profile/SoftSkillsForm";
import IndustryExperienceForm from "@/app/components/profile/IndustryExperienceForm";
import ManagementLeadershipForm from "@/app/components/profile/ManagementLeadershipForm";
import ProjectsForm from "@/app/components/profile/ProjectsForm";
import CertificationsForm from "@/app/components/profile/CertificationsForm";

import {
  AchievementsForm,
  MeasurableAchievementsForm,
  PublicationsResearchForm,
  VolunteerExperienceForm,
  LanguagesForm,
  ProfessionalMembershipsForm,
  CareerPreferencesForm,
  PortfolioLinksForm,
  AdditionalInformationForm,
  ReferencesForm,
  CustomResumeSectionsForm,
  SupportingDocumentsForm,
} from "@/app/components/profile/AdditionalProfileForms";

import {
  getProfileData,
  saveProfileData,
  calculateProfileCompletion,
  getProfileProposals,
  createProfileProposals,
  approveProfileProposal,
  rejectProfileProposal,
  approveAllEligibleProposals,
  addProfileRecord,
  updateProfileRecord,
  deleteProfileRecord,
} from "@/lib/profileManager";

import { MASTER_PROFILE_STEPS } from "@/lib/profileSteps";

const REPEATABLE_SECTION_MAP = {
  "work-experience": "workExperience",
  education: "education",
  "internships-training": "internshipsTraining",
  "career-gaps-transitions": "careerGapsTransitions",
  "technical-skills": "technicalSkills",
  "soft-skills": "softSkills",
  "industry-experience": "industryExperience",
  "management-leadership": "managementLeadership",
  projects: "projects",
  certifications: "certifications",
  achievements: "achievements",
  "measurable-achievements": "measurableAchievements",
  "publications-research": "publicationsResearch",
  "volunteer-experience": "volunteerExperience",
  languages: "languages",
  "professional-memberships": "professionalMemberships",
  "portfolio-links": "portfolioLinks",
  "additional-information": "additionalInformation",
  references: "references",
  "custom-resume-sections": "customResumeSections",
  "supporting-documents": "supportingDocuments",
};

export default function CandidateProfilePage() {
  const router = useRouter();

  const [profile, setProfile] = useState(null);
  const [proposals, setProposals] = useState([]);
  const [reviewing, setReviewing] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [pageMessage, setPageMessage] = useState("");

  useEffect(() => {
    setProfile(getProfileData());
    setProposals(getProfileProposals());
  }, []);

  if (!profile) {
    return (
      <div className="cs-page">
        <p>Loading your profile...</p>
      </div>
    );
  }

  const completion = calculateProfileCompletion(profile);

  const pendingProposals = proposals.filter(
    (proposal) => proposal.status === "PENDING"
  );

  const availableSteps = MASTER_PROFILE_STEPS.filter(
    (step) => step.implemented
  );

  function refreshProposals() {
    setProposals(getProfileProposals());
  }

  // SAVE REPEATABLE SECTION

  function saveRepeatableSection(currentProfile, formData, section) {
    const existingRecords = Array.isArray(currentProfile[section])
      ? currentProfile[section]
      : [];

    const nextRecords = Array.isArray(formData[section])
      ? formData[section]
      : [];

    const nextIds = new Set(
      nextRecords.map((record) => record.id).filter(Boolean)
    );

    for (const record of nextRecords) {
      const existingRecord = existingRecords.find(
        (item) => item.id === record.id
      );

      const { id, ...recordChanges } = record;

      if (existingRecord) {
        const hasChanges =
          JSON.stringify(existingRecord) !== JSON.stringify(record);

        if (hasChanges) {
          const result = updateProfileRecord(
            section,
            id,
            recordChanges
          );

          if (!result?.success) {
            return {
              success: false,
              message:
                result?.message || `Unable to update ${section}.`,
            };
          }
        }
      } else {
        const result = addProfileRecord(section, record);

        if (!result?.success) {
          return {
            success: false,
            message:
              result?.message || `Unable to add ${section}.`,
          };
        }
      }
    }

    for (const existingRecord of existingRecords) {
      if (!nextIds.has(existingRecord.id)) {
        const result = deleteProfileRecord(
          section,
          existingRecord.id
        );

        if (!result?.success) {
          return {
            success: false,
            message:
              result?.message || `Unable to remove ${section}.`,
          };
        }
      }
    }

    return {
      success: true,
      profile: getProfileData(),
    };
  }

  // SAVE WIZARD STEP

  async function handleSaveWizardStep({ step, formData }) {
    const currentProfile = getProfileData();

    if (!currentProfile || !step) {
      return {
        success: false,
        message: "Unable to load your profile.",
      };
    }

    let updatedProfile = { ...currentProfile };

    const repeatableSection = REPEATABLE_SECTION_MAP[step.id];

    if (repeatableSection) {
      const result = saveRepeatableSection(
        currentProfile,
        formData,
        repeatableSection
      );

      if (!result.success) {
        setPageMessage(result.message);

        return {
          success: false,
          message: result.message,
        };
      }

      updatedProfile = result.profile || getProfileData();
    } else {
      switch (step.id) {
        case "personal-information":
          updatedProfile.personalInfo = {
            ...(currentProfile.personalInfo || {}),
            ...(formData.personalInfo || {}),
          };
          break;

        case "professional-headline": {
          const headline = formData.professionalHeadline || "";

          updatedProfile.professionalHeadline = headline;

          updatedProfile.personalInfo = {
            ...(currentProfile.personalInfo || {}),
            headline,
          };
          break;
        }

        case "professional-summary":
          updatedProfile.professionalSummary =
            formData.professionalSummary || "";
          break;

        case "career-preferences":
          updatedProfile.careerPreferences = {
            ...(currentProfile.careerPreferences || {}),
            ...(formData.careerPreferences || {}),
          };
          break;

        default:
          return {
            success: false,
            message: "This section is not available yet.",
          };
      }

      const result = saveProfileData(updatedProfile);

      if (!result?.success) {
        setPageMessage(
          result?.message || "Unable to save this section."
        );

        return {
          success: false,
          message:
            result?.message || "Unable to save this section.",
        };
      }

      updatedProfile = result.profile || getProfileData();
    }

    setProfile(updatedProfile || getProfileData());
    setPageMessage(`${step.title} saved successfully.`);

    return { success: true };
  }

  // AI / DOCUMENT PROPOSALS

  function handleExtractedProposals(extractedData, source) {
    if (!Array.isArray(extractedData) || extractedData.length === 0) {
      setPageMessage(
        "No profile changes were found. Please provide more details."
      );
      return;
    }

    try {
      const result = createProfileProposals(extractedData, source);

      if (result?.success === false) {
        setPageMessage(
          result.message || "Unable to prepare profile suggestions."
        );
        return;
      }

      refreshProposals();

      setPageMessage(
        "Information extracted. Review the suggested changes below. Nothing has been saved yet."
      );
    } catch (error) {
      console.error("Proposal creation error:", error);

      setPageMessage(
        "We could not prepare the suggested changes. Please try again."
      );
    }
  }

  function handleAIAnalysis(extractedData, source) {
    handleExtractedProposals(extractedData, source || "AI_TEXT");
  }

  function handleDocumentAnalysis(extractedData, source) {
    handleExtractedProposals(
      extractedData,
      source || "DOCUMENT_UPLOAD"
    );
  }

  // APPROVE / REJECT PROPOSALS

  function handleApproveProposal(proposalId) {
    try {
      const result = approveProfileProposal(proposalId);

      if (result?.success === false) {
        setPageMessage(
          result.message || "Unable to approve this change."
        );
        return;
      }

      setProfile(getProfileData());
      refreshProposals();

      setPageMessage(
        "The selected profile change has been approved."
      );
    } catch (error) {
      console.error("Proposal approval error:", error);

      setPageMessage(
        "Unable to approve this change. Please try again."
      );
    }
  }

  function handleRejectProposal(proposalId) {
    try {
      const result = rejectProfileProposal(proposalId);

      if (result?.success === false) {
        setPageMessage(
          result.message || "Unable to reject this change."
        );
        return;
      }

      refreshProposals();

      setPageMessage(
        "The suggested change has been rejected."
      );
    } catch (error) {
      console.error("Proposal rejection error:", error);

      setPageMessage(
        "Unable to reject this change. Please try again."
      );
    }
  }

  function handleApproveAll() {
    if (reviewing) return;

    setReviewing(true);
    setPageMessage("");

    try {
      const result = approveAllEligibleProposals();

      setProfile(getProfileData());
      refreshProposals();

      if (!result?.success) {
        const failedCount = result?.failed?.length || 0;

        setPageMessage(
          result?.message ||
            `Approval could not be completed. ${failedCount} suggestion(s) need attention.`
        );

        if (result?.failed?.length) {
          console.error(
            "Suggestions that could not be approved:",
            result.failed
          );
        }

        return;
      }

      const approvedCount = result.approvedCount || 0;
      const failed = result.failed || [];

      if (failed.length > 0) {
        const failedNames = failed
          .map((item) => item.field || item.id)
          .join(", ");

        setPageMessage(
          `${approvedCount} suggestions approved. ${failed.length} could not be approved: ${failedNames}. Check the browser console for details.`
        );
      } else {
        setPageMessage(
          `Success! ${approvedCount} suggestions approved and saved to your profile.`
        );
      }
    } catch (error) {
      console.error("Approve all error:", error);

      setPageMessage(
        error.message || "Unable to approve all changes. Please try again."
      );
    } finally {
      setReviewing(false);
    }
  }

  // FINAL SAVE + RESUME BUILDER REDIRECT

  function handleSaveProfileAndContinue() {
    if (savingProfile) return;

    setSavingProfile(true);
    setPageMessage("");

    try {
      // Get the latest approved profile from browser storage.
      const latestProfile = getProfileData();

      // Save the approved profile.
      const saveResult = saveProfileData(latestProfile);

      if (!saveResult?.success) {
        setPageMessage(
          saveResult?.message ||
            "Your profile could not be saved. Please try again."
        );
        return;
      }

      const savedProfile = saveResult.profile || getProfileData();

      setProfile(savedProfile);

      const savedCompletion =
        calculateProfileCompletion(savedProfile);

      // Resume Builder unlocks only at 80%.
      if (savedCompletion >= 80) {
        setPageMessage(
          "Your profile has been saved. Opening Resume Builder..."
        );

        router.push("/candidate/resume");
        return;
      }

      const remaining = 80 - savedCompletion;

      setPageMessage(
        `Your approved profile information has been saved successfully. You are ${savedCompletion}% complete. Add ${remaining}% more profile information to unlock Resume Builder.`
      );
    } catch (error) {
      console.error("Final profile save error:", error);

      setPageMessage(
        "Something went wrong while saving your profile. Please try again."
      );
    } finally {
      setSavingProfile(false);
    }
  }

  // PROFILE HEADER DATA

  const fullName =
    profile.personalInfo?.fullName || "Your Name";

  const headline =
    profile.professionalHeadline ||
    profile.personalInfo?.headline ||
    "Add your professional headline";

  const location =
    profile.personalInfo?.location || "Add your location";

  const profilePhoto =
    profile.personalInfo?.profilePhoto || "";

  const initials = fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");

  // WIZARD SECTION RENDERER

  function renderProfileStep({ step, data, onChange }) {
    switch (step.id) {
      case "personal-information":
        return (
          <PersonalInformationForm
            value={data.personalInfo || {}}
            onChange={(personalInfo) =>
              onChange({ personalInfo })
            }
          />
        );

      case "professional-headline":
        return (
          <ProfessionalHeadlineForm
            value={data.professionalHeadline || ""}
            onChange={(professionalHeadline) =>
              onChange({ professionalHeadline })
            }
          />
        );

      case "professional-summary":
        return (
          <ProfessionalSummaryStep
            value={data.professionalSummary || ""}
            onChange={(professionalSummary) =>
              onChange({ professionalSummary })
            }
          />
        );

      case "work-experience":
        return (
          <WorkExperienceForm
            value={data.workExperience || []}
            onChange={(workExperience) =>
              onChange({ workExperience })
            }
          />
        );

      case "education":
        return (
          <EducationForm
            formData={data}
            onChange={onChange}
          />
        );

      case "internships-training":
        return (
          <InternshipsTrainingForm
            formData={data}
            onChange={onChange}
          />
        );

      case "career-gaps-transitions":
        return (
          <CareerGapsTransitionsForm
            formData={data}
            onChange={onChange}
          />
        );

      case "technical-skills":
        return (
          <TechnicalSkillsForm
            formData={data}
            onChange={onChange}
          />
        );

      case "soft-skills":
        return (
          <SoftSkillsForm
            formData={data}
            onChange={onChange}
          />
        );

      case "industry-experience":
        return (
          <IndustryExperienceForm
            formData={data}
            onChange={onChange}
          />
        );

      case "management-leadership":
        return (
          <ManagementLeadershipForm
            formData={data}
            onChange={onChange}
          />
        );

      case "projects":
        return (
          <ProjectsForm
            formData={data}
            onChange={onChange}
          />
        );

      case "certifications":
        return (
          <CertificationsForm
            formData={data}
            onChange={onChange}
          />
        );

      case "achievements":
        return (
          <AchievementsForm
            formData={data}
            onChange={onChange}
          />
        );

      case "measurable-achievements":
        return (
          <MeasurableAchievementsForm
            formData={data}
            onChange={onChange}
          />
        );

      case "publications-research":
        return (
          <PublicationsResearchForm
            formData={data}
            onChange={onChange}
          />
        );

      case "volunteer-experience":
        return (
          <VolunteerExperienceForm
            formData={data}
            onChange={onChange}
          />
        );

      case "languages":
        return (
          <LanguagesForm
            formData={data}
            onChange={onChange}
          />
        );

      case "professional-memberships":
        return (
          <ProfessionalMembershipsForm
            formData={data}
            onChange={onChange}
          />
        );

      case "career-preferences":
        return (
          <CareerPreferencesForm
            formData={data}
            onChange={onChange}
          />
        );

      case "portfolio-links":
        return (
          <PortfolioLinksForm
            formData={data}
            onChange={onChange}
          />
        );

      case "additional-information":
        return (
          <AdditionalInformationForm
            formData={data}
            onChange={onChange}
          />
        );

      case "references":
        return (
          <ReferencesForm
            formData={data}
            onChange={onChange}
          />
        );

      case "custom-resume-sections":
        return (
          <CustomResumeSectionsForm
            formData={data}
            onChange={onChange}
          />
        );

      case "supporting-documents":
        return (
          <SupportingDocumentsForm
            formData={data}
            onChange={onChange}
          />
        );

      default:
        return (
          <section className="cs-panel">
            <p>This section is not available yet.</p>
          </section>
        );
    }
  }

  return (
    <div className="cs-page">
      <section className="cs-page-heading">
        <div>
          <p className="cs-eyebrow">YOUR CAREER PROFILE</p>
          <h1>My Profile</h1>
          <p>
            Build your professional identity. Your approved profile
            information will power your resume and portfolio.
          </p>
        </div>

        <div className="cs-profile-completion-badge">
          <CheckCircle2 size={17} />
          {completion}% Complete
        </div>
      </section>

      <section className="cs-panel cs-completion-panel">
        <div className="cs-completion-heading">
          <div>
            <h2>Profile Completion</h2>
            <p>
              Complete your profile to unlock CareerSphere features.
            </p>
          </div>

          <strong>{completion}%</strong>
        </div>

        <div
          className="cs-progress-track"
          role="progressbar"
          aria-valuenow={completion}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Profile completion"
        >
          <div
            className="cs-progress-fill"
            style={{ width: `${completion}%` }}
          />
        </div>

        <div className="cs-unlock-status">
          <span className={completion >= 80 ? "is-unlocked" : ""}>
            {completion >= 80 ? (
              <CheckCircle2 size={16} />
            ) : (
              <LockKeyhole size={16} />
            )}
            Resume Builder:{" "}
            {completion >= 80 ? "Unlocked" : "Requires 80%"}
          </span>

          <span className={completion >= 100 ? "is-unlocked" : ""}>
            {completion >= 100 ? (
              <CheckCircle2 size={16} />
            ) : (
              <LockKeyhole size={16} />
            )}
            Portfolio:{" "}
            {completion >= 100 ? "Unlocked" : "Requires 100%"}
          </span>
        </div>
      </section>

      <section className="cs-panel cs-profile-identity">
        <div className="cs-profile-avatar-large">
          {profilePhoto.startsWith("http") ||
          profilePhoto.startsWith("data:image") ? (
            <img src={profilePhoto} alt="Profile" />
          ) : (
            initials || <UserRound size={24} />
          )}
        </div>

        <div className="cs-profile-identity-info">
          <h2>{fullName}</h2>
          <p>{headline}</p>

          <span>
            <MapPin size={15} />
            {location}
          </span>
        </div>
      </section>

      <ProfileInputMethods
        onAnalyzeText={handleAIAnalysis}
        onDocumentSelected={handleDocumentAnalysis}
      >
        <section className="cs-master-profile-section">
          <div className="cs-master-profile-intro">
            <div>
              <p className="cs-eyebrow">MASTER CAREER PROFILE</p>

              <h2>Complete Your Professional Information</h2>

              <p>
                Add your information one section at a time.
                Your progress is saved as a draft so you can
                continue later.
              </p>
            </div>
          </div>

          <MasterProfileWizard
            steps={availableSteps}
            initialData={profile}
            onSaveStep={handleSaveWizardStep}
            renderStep={renderProfileStep}
          />
        </section>
      </ProfileInputMethods>

      {pageMessage && (
        <div
          className="cs-profile-page-message"
          role="status"
        >
          {pageMessage}
        </div>
      )}

      {proposals.length > 0 && (
        <section className="cs-profile-review-section">
          <div className="cs-panel cs-review-intro">
            <div className="cs-form-section-heading">
              <div className="cs-form-heading-icon">
                <Sparkles size={20} />
              </div>

              <div>
                <h2>Review Suggested Profile Changes</h2>

                <p>
                  Check every suggestion carefully. Your profile
                  will only change after you approve a suggestion.
                </p>
              </div>
            </div>

            <div className="cs-review-count">
              <FileText size={17} />

              {pendingProposals.length} pending suggestion
              {pendingProposals.length === 1 ? "" : "s"}
            </div>
          </div>

          <ProfileReviewPanel
            proposals={proposals}
            onApprove={handleApproveProposal}
            onReject={handleRejectProposal}
            onApproveAll={handleApproveAll}
          />

          {reviewing && (
            <p className="cs-review-processing">
              Applying approved changes...
            </p>
          )}
        </section>
      )}

      {/* FINAL SAVE BUTTON */}

      <section className="cs-profile-final-save cs-panel">
        <div className="cs-profile-final-save-copy">
          <span className="cs-eyebrow">NEXT STEP</span>

          <h2>Save your approved career profile</h2>

          <p>
            Save your latest approved career information.
            Resume Builder will open when your profile reaches
            80% completion.
          </p>

          <div className="cs-profile-final-save-progress">
            <span>Current completion</span>
            <strong>{completion}% / 80%</strong>
          </div>
        </div>

        <button
          type="button"
          className="cs-profile-final-save-button"
          onClick={handleSaveProfileAndContinue}
          disabled={savingProfile}
        >
          <CheckCircle2 size={18} />

          {savingProfile
            ? "Saving Profile..."
            : completion >= 80
              ? "Save Profile & Continue to Resume Builder"
              : "Save Profile & Check Resume Builder Access"}
        </button>

        {completion < 80 && (
          <p className="cs-profile-final-save-note">
            Resume Builder is locked until you reach 80%.
            You need {80 - completion}% more completion.
          </p>
        )}
      </section>
    </div>
  );
}