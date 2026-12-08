const SAVED_JOBS_KEY = "careersphere-saved-jobs";
const APPLICATIONS_KEY = "careersphere-applications";

function readStorage(key) {
  if (typeof window === "undefined") return [];

  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : [];
  } catch {
    return [];
  }
}

function writeStorage(key, value) {
  if (typeof window === "undefined") return false;

  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function getSavedJobs() {
  return readStorage(SAVED_JOBS_KEY);
}

export function isJobSaved(jobId) {
  return getSavedJobs().some((job) => String(job.id) === String(jobId));
}

export function saveJob(job) {
  const saved = getSavedJobs();

  if (saved.some((item) => String(item.id) === String(job.id))) {
    return saved;
  }

  const updated = [...saved, job];
  writeStorage(SAVED_JOBS_KEY, updated);
  return updated;
}

export function removeSavedJob(jobId) {
  const updated = getSavedJobs().filter(
    (job) => String(job.id) !== String(jobId)
  );

  writeStorage(SAVED_JOBS_KEY, updated);
  return updated;
}

export function toggleSavedJob(job) {
  if (isJobSaved(job.id)) {
    return { saved: false, jobs: removeSavedJob(job.id) };
  }

  return { saved: true, jobs: saveJob(job) };
}

export function getApplications() {
  return readStorage(APPLICATIONS_KEY);
}

export function saveApplication(application) {
  const applications = getApplications();

  const exists = applications.some(
    (item) => String(item.jobId) === String(application.jobId)
  );

  if (exists) return applications;

  const updated = [
    {
      ...application,
      id: `APP-${Date.now()}`,
      status: "Submitted",
      appliedAt: new Date().toISOString()
    },
    ...applications
  ];

  writeStorage(APPLICATIONS_KEY, updated);
  return updated;
}
