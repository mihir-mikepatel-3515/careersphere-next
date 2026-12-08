"use client";

import { useMemo, useState } from "react";
import { BriefcaseBusiness, Search, Sparkles } from "lucide-react";
import { jobsData } from "@/data/jobsData";
import { filterJobs } from "@/lib/utils";
import JobSearchBar from "./JobSearchBar";
import JobFilters from "./JobFilters";
import JobCard from "./JobCard";
import styles from "./JobFinder.module.css";

const initialFilters = {
  search: "",
  country: "All",
  category: "All",
  workMode: "All",
  employmentType: "All",
  experience: "All"
};

export default function JobFinder() {
  const [filters, setFilters] = useState(initialFilters);
  const [location, setLocation] = useState("");

  const filteredJobs = useMemo(() => {
    const results = filterJobs(jobsData, filters);
    const query = location.trim().toLowerCase();

    if (!query) return results;

    return results.filter((job) =>
      [job.location, job.city, job.state, job.country]
        .join(" ")
        .toLowerCase()
        .includes(query)
    );
  }, [filters, location]);

  function resetFilters() {
    setFilters(initialFilters);
    setLocation("");
  }

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <section className={styles.hero}>
          <div className={styles.heroContent}>
            <span className={styles.eyebrow}>
              <Sparkles size={15} /> YOUR NEXT OPPORTUNITY
            </span>
            <h1>Find a job that moves your career forward.</h1>
            <p>
              Explore opportunities in India and around the world.
              Search by skills, location, industry and work preference.
            </p>
          </div>
          <div className={styles.heroIcon}>
            <BriefcaseBusiness size={58} strokeWidth={1.4} />
          </div>
        </section>

        <JobSearchBar
          search={filters.search}
          setSearch={(value) => setFilters((current) => ({ ...current, search: value }))}
          location={location}
          setLocation={setLocation}
        />

        <JobFilters
          filters={filters}
          setFilters={setFilters}
          onReset={resetFilters}
        />

        <div className={styles.resultsHeader}>
          <div>
            <h2>Recommended opportunities</h2>
            <p>{filteredJobs.length} demo {filteredJobs.length === 1 ? "job" : "jobs"} found</p>
          </div>
          <span className={styles.demoNotice}>Demo data · Not live vacancies</span>
        </div>

        {filteredJobs.length > 0 ? (
          <div className={styles.jobGrid}>
            {filteredJobs.map((job) => (
              <JobCard job={job} key={job.id} />
            ))}
          </div>
        ) : (
          <div className={styles.emptyState}>
            <div><Search size={28} /></div>
            <h3>No matching jobs found</h3>
            <p>Try changing your search words or removing some filters.</p>
            <button type="button" onClick={resetFilters}>Clear all filters</button>
          </div>
        )}

        <p className={styles.disclaimer}>
          These listings are sample data created to demonstrate CareerSphere.
          They are not verified vacancies and you cannot apply to an employer through these samples.
        </p>
      </div>
    </div>
  );
}
