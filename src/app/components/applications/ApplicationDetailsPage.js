"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CalendarDays, MapPin, BriefcaseBusiness, ClipboardList } from "lucide-react";
import { getApplications } from "@/lib/storage";
import styles from "../jobs/JobFinder.module.css";

export default function ApplicationDetailsPage({ applicationId }) {
  const [application, setApplication] = useState(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const found = getApplications().find(
      (item) => String(item.id) === String(applicationId)
    );

    setApplication(found || null);
    setLoaded(true);
  }, [applicationId]);

  if (!loaded) {
    return <div className={styles.page}><div className={styles.container}>Loading application...</div></div>;
  }

  if (!application) {
    return (
      <div className={styles.page}>
        <div className={styles.container}>
          <div className={styles.emptyState}>
            <div><ClipboardList size={28} /></div>
            <h3>Application not found</h3>
            <p>This record may not exist in this browser.</p>
            <Link href="/candidate/applications" className={styles.primaryButton}>
              Back to applications
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <Link href="/candidate/applications" className={styles.backLink}>
          <ArrowLeft size={17} /> Back to applications
        </Link>

        <article className={styles.detailsCard}>
          <span className={styles.demoBadge}>LOCAL DEMO RECORD</span>
          <h1 className={styles.detailsTitle}>{application.jobTitle}</h1>
          <h2 className={styles.detailsCompany}>{application.company}</h2>

          <div className={styles.detailsMeta}>
            <span><MapPin size={16} />{application.location}</span>
            <span><CalendarDays size={16} />{new Date(application.appliedAt).toLocaleDateString("en-IN")}</span>
            <span><BriefcaseBusiness size={16} />{application.employmentType || "Not specified"}</span>
          </div>

          <div className={styles.applicationDetailStatus}>
            <span>Current status</span>
            <strong>{application.status}</strong>
          </div>

          <div className={styles.detailsSection}>
            <h3>Application reference</h3>
            <p>{application.id}</p>
          </div>

          <div className={styles.demoWarning}>
            This is a locally stored demonstration record. It does not represent an application received by the employer. Live application submission and employer status updates require backend and job-provider integration.
          </div>
        </article>
      </div>
    </div>
  );
}
