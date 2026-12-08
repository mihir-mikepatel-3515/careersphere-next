"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bookmark,
  MapPin,
  BriefcaseBusiness,
  Wallet,
  Clock3,
  Send
} from "lucide-react";
import {
  isJobSaved,
  toggleSavedJob,
  getApplications,
  saveApplication
} from "@/lib/storage";
import styles from "./JobFinder.module.css";

export default function JobDetails({ job }) {
  const router = useRouter();
  const [saved, setSaved] = useState(false);
  const [applied, setApplied] = useState(false);

  useEffect(() => {
    setSaved(isJobSaved(job.id));
    setApplied(getApplications().some(
      (application) => String(application.jobId) === String(job.id)
    ));
  }, [job.id]);

  function handleSave() {
    const result = toggleSavedJob(job);
    setSaved(result.saved);
  }

  function handleApply() {
    if (applied) {
      router.push("/candidate/applications");
      return;
    }

    saveApplication({
      jobId: job.id,
      jobTitle: job.title,
      company: job.company,
      location: job.location,
      employmentType: job.employmentType
    });

    setApplied(true);
    window.alert("Demo application recorded in this browser. It has NOT been sent to the employer.");
    router.push("/candidate/applications");
  }

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <Link href="/candidate/jobs" className={styles.backLink}>
          <ArrowLeft size={17} /> Back to job search
        </Link>

        <article className={styles.detailsCard}>
          <span className={styles.demoBadge}>DEMO LISTING</span>
          <div className={styles.detailsCompanyLogo}>
            {job.company?.charAt(0)?.toUpperCase() || "C"}
          </div>
          <h1 className={styles.detailsTitle}>{job.title}</h1>
          <h2 className={styles.detailsCompany}>{job.company}</h2>

          <div className={styles.detailsMeta}>
            <span><MapPin size={16} />{job.location}</span>
            <span><BriefcaseBusiness size={16} />{job.experience}</span>
            <span><Clock3 size={16} />{job.employmentType}</span>
            <span><Wallet size={16} />{job.salary}</span>
          </div>

          <div className={styles.detailsActions}>
            <button type="button" className={styles.primaryButton} onClick={handleApply}>
              <Send size={17} /> {applied ? "View application" : "Try demo apply"}
            </button>
            <button type="button" className={styles.secondaryButton} onClick={handleSave}>
              <Bookmark size={17} fill={saved ? "currentColor" : "none"} />
              {saved ? "Saved job" : "Save this job"}
            </button>
          </div>

          <div className={styles.detailsSection}>
            <h3>About this role</h3>
            <p>{job.description}</p>
          </div>

          <div className={styles.detailsSection}>
            <h3>Responsibilities</h3>
            <ul>{job.responsibilities?.map((item) => <li key={item}>{item}</li>)}</ul>
          </div>

          <div className={styles.detailsSection}>
            <h3>Requirements</h3>
            <ul>{job.requirements?.map((item) => <li key={item}>{item}</li>)}</ul>
          </div>

          <div className={styles.detailsSection}>
            <h3>Skills</h3>
            <div className={styles.tagRow}>
              {job.skills?.map((skill) => <span className={styles.skillTag} key={skill}>{skill}</span>)}
            </div>
          </div>

          <div className={styles.demoWarning}>
            This is sample data for testing CareerSphere. The demo apply action only creates a local tracking record. It does not send your information to an employer.
          </div>
        </article>
      </div>
    </div>
  );
}
