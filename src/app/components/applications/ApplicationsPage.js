"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ClipboardList,
  MapPin,
  CalendarDays,
  ArrowRight,
  BriefcaseBusiness
} from "lucide-react";
import { getApplications } from "@/lib/storage";
import styles from "../jobs/JobFinder.module.css";

export default function ApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    setApplications(getApplications());
  }, []);

  const filtered = filter === "All"
    ? applications
    : applications.filter((item) => item.status === filter);

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.resultsHeader}>
          <div>
            <h2>My Applications</h2>
            <p>Track the applications recorded in this browser.</p>
          </div>
          <span className={styles.demoNotice}>Local demo tracking</span>
        </div>

        <div className={styles.applicationStats}>
          <div><strong>{applications.length}</strong><span>Total applications</span></div>
          <div><strong>{applications.filter(a => a.status === "Submitted").length}</strong><span>Submitted</span></div>
          <div><strong>{applications.filter(a => a.status === "Interview").length}</strong><span>Interviews</span></div>
        </div>

        <div className={styles.applicationFilters}>
          {["All", "Submitted", "Under Review", "Interview", "Rejected", "Accepted"].map((status) => (
            <button
              type="button"
              key={status}
              onClick={() => setFilter(status)}
              className={filter === status ? styles.applicationFilterActive : ""}
            >
              {status}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className={styles.emptyState}>
            <div><ClipboardList size={28} /></div>
            <h3>{applications.length ? "No applications in this category" : "No applications yet"}</h3>
            <p>
              {applications.length
                ? "Try selecting another status."
                : "When you submit a demo application, its record will appear here."}
            </p>
            <Link href="/candidate/jobs" className={styles.primaryButton}>
              Browse jobs
            </Link>
          </div>
        ) : (
          <div className={styles.applicationList}>
            {filtered.map((application) => (
              <article className={styles.applicationCard} key={application.id}>
                <div className={styles.companyLogo}>
                  {application.company?.charAt(0)?.toUpperCase() || "C"}
                </div>

                <div className={styles.applicationInfo}>
                  <h3>{application.jobTitle}</h3>
                  <p>{application.company}</p>
                  <div className={styles.applicationMeta}>
                    <span><MapPin size={14} />{application.location}</span>
                    <span><CalendarDays size={14} />Applied {new Date(application.appliedAt).toLocaleDateString("en-IN")}</span>
                    <span><BriefcaseBusiness size={14} />Demo application</span>
                  </div>
                </div>

                <div className={styles.applicationActions}>
                  <span className={styles.statusPill}>{application.status}</span>
                  <Link
                    href={`/candidate/applications/${application.id}`}
                    className={styles.detailsLink}
                  >
                    Details <ArrowRight size={15} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}

        <p className={styles.disclaimer}>
          Application records are stored only in this browser. No application has been sent to an employer.
        </p>
      </div>
    </div>
  );
}
