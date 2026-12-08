"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bookmark, Trash2, MapPin, BriefcaseBusiness, ArrowRight } from "lucide-react";
import { getSavedJobs, removeSavedJob } from "@/lib/storage";
import styles from "./JobFinder.module.css";

export default function SavedJobsPage() {
  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    setJobs(getSavedJobs());
  }, []);

  function handleRemove(id) {
    setJobs(removeSavedJob(id));
  }

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.resultsHeader}>
          <div>
            <h2>My Saved Jobs</h2>
            <p>{jobs.length} jobs saved for later</p>
          </div>
          <Link href="/candidate/jobs" className={styles.detailsLink}>
            Find more jobs <ArrowRight size={16} />
          </Link>
        </div>

        {jobs.length === 0 ? (
          <div className={styles.emptyState}>
            <div><Bookmark size={28} /></div>
            <h3>No saved jobs yet</h3>
            <p>Save interesting opportunities and find them here later.</p>
            <Link href="/candidate/jobs" className={styles.primaryButton}>
              Explore jobs
            </Link>
          </div>
        ) : (
          <div className={styles.jobGrid}>
            {jobs.map((job) => (
              <article className={styles.jobCard} key={job.id}>
                <div className={styles.jobCardTop}>
                  <div className={styles.companyLogo}>
                    {job.company?.charAt(0)?.toUpperCase() || "C"}
                  </div>
                  <button
                    type="button"
                    className={styles.removeSavedButton}
                    onClick={() => handleRemove(job.id)}
                    aria-label={`Remove ${job.title} from saved jobs`}
                  >
                    <Trash2 size={17} /> Remove
                  </button>
                </div>

                <h3 className={styles.savedJobTitle}>{job.title}</h3>
                <p className={styles.companyName}>{job.company}</p>

                <div className={styles.jobMeta}>
                  <span><MapPin size={15} />{job.location}</span>
                  <span><BriefcaseBusiness size={15} />{job.employmentType}</span>
                </div>

                <div className={styles.jobCardFooter}>
                  <span className={styles.demoBadge}>DEMO</span>
                  <Link
                    href={`/candidate/jobs/${job.id}`}
                    className={styles.detailsLink}
                  >
                    View details <ArrowRight size={16} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
