

export const instant = false;
import Link from "next/link";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  FileText,
  Bookmark,
  ClipboardList,
  Sparkles,
  Plus,
  ArrowRight,
  Clock3,
  CheckCircle2,
  CircleUserRound,
  Target,
} from "lucide-react";

const stats = [
  {
    label: "Profile Completion",
    value: "65%",
    detail: "Complete your profile",
    icon: CircleUserRound,
    color: "blue",
    href: "/candidate/profile",
  },
  {
    label: "Resumes Created",
    value: "2",
    detail: "Manage your resumes",
    icon: FileText,
    color: "purple",
    href: "/candidate/resume",
  },
  {
    label: "Saved Jobs",
    value: "8",
    detail: "Jobs saved for later",
    icon: Bookmark,
    color: "orange",
    href: "/candidate/jobs?tab=saved",
  },
  {
    label: "Applications",
    value: "5",
    detail: "Track your applications",
    icon: ClipboardList,
    color: "green",
    href: "/candidate/applications",
  },
];

const recentApplications = [
  {
    role: "Frontend Developer",
    company: "Tech Solutions",
    location: "Ahmedabad, India",
    date: "Demo application",
    status: "Under Review",
    statusClass: "review",
  },
  {
    role: "React Developer",
    company: "Digital Studio",
    location: "Remote",
    date: "Demo application",
    status: "Applied",
    statusClass: "applied",
  },
  {
    role: "UI/UX Designer",
    company: "Creative Labs",
    location: "Mumbai, India",
    date: "Demo application",
    status: "Shortlisted",
    statusClass: "shortlisted",
  },
];

export default function CandidateDashboardPage() {
  return (
    <div className="cs-page">
      <section className="cs-welcome-section">
        <div>
          <p className="cs-eyebrow">CANDIDATE WORKSPACE</p>
          <h1>Welcome back, Mihir! 👋</h1>
          <p>
            Here&apos;s what&apos;s happening with your career journey.
          </p>
        </div>

        <Link href="/candidate/jobs" className="cs-primary-button">
          <BriefcaseBusiness size={18} />
          Explore Jobs
        </Link>
      </section>

      <section className="cs-stats-grid">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <Link href={item.href} className="cs-stat-card" key={item.label}>
              <div className="cs-stat-top">
                <div className={`cs-stat-icon ${item.color}`}>
                  <Icon size={21} />
                </div>
                <ArrowUpRight size={18} className="cs-stat-arrow" />
              </div>

              <p>{item.label}</p>
              <h2>{item.value}</h2>
              <span>{item.detail}</span>
            </Link>
          );
        })}
      </section>

      <section className="cs-dashboard-grid">
        <div className="cs-panel cs-profile-progress">
          <div className="cs-panel-heading">
            <div>
              <h2>Profile strength</h2>
              <p>Build a stronger professional profile.</p>
            </div>
            <span className="cs-progress-percentage">65%</span>
          </div>

          <div className="cs-progress-track">
            <div className="cs-progress-fill" />
          </div>

          <div className="cs-progress-message">
            <Sparkles size={18} />
            <span>
              You&apos;re making progress! Complete your profile to improve
              your job opportunities.
            </span>
          </div>

          <div className="cs-checklist">
            <div className="cs-check-complete">
              <CheckCircle2 size={18} />
              Personal information
            </div>
            <div className="cs-check-complete">
              <CheckCircle2 size={18} />
              Contact information
            </div>
            <div>
              <Clock3 size={18} />
              Work experience
            </div>
            <div>
              <Clock3 size={18} />
              Education details
            </div>
            <div>
              <Clock3 size={18} />
              Skills and projects
            </div>
          </div>

          <Link href="/candidate/profile" className="cs-text-link">
            Complete your profile <ArrowRight size={17} />
          </Link>
        </div>

        <div className="cs-panel cs-quick-actions">
          <div className="cs-panel-heading">
            <div>
              <h2>Quick actions</h2>
              <p>Continue building your career.</p>
            </div>
          </div>

          <Link href="/candidate/resume" className="cs-action-card">
            <div className="cs-action-icon purple">
              <Sparkles size={21} />
            </div>
            <div>
              <strong>Build AI Resume</strong>
              <span>Create and improve your resume.</span>
            </div>
            <ArrowUpRight size={18} />
          </Link>

          <Link href="/candidate/portfolio" className="cs-action-card">
            <div className="cs-action-icon blue">
              <Target size={21} />
            </div>
            <div>
              <strong>Create Portfolio</strong>
              <span>Showcase your best work.</span>
            </div>
            <ArrowUpRight size={18} />
          </Link>

          <Link href="/candidate/jobs" className="cs-action-card">
            <div className="cs-action-icon orange">
              <BriefcaseBusiness size={21} />
            </div>
            <div>
              <strong>Find Opportunities</strong>
              <span>Discover jobs that match your skills.</span>
            </div>
            <ArrowUpRight size={18} />
          </Link>
        </div>
      </section>

      <section className="cs-panel cs-applications-panel">
        <div className="cs-panel-heading cs-applications-heading">
          <div>
            <h2>Recent applications</h2>
            <p>Keep track of your job application activity.</p>
          </div>

          <Link href="/candidate/applications" className="cs-text-link">
            View all <ArrowRight size={17} />
          </Link>
        </div>

        <div className="cs-table-wrapper">
          <table className="cs-table">
            <thead>
              <tr>
                <th>POSITION</th>
                <th>LOCATION</th>
                <th>DATE</th>
                <th>STATUS</th>
              </tr>
            </thead>

            <tbody>
              {recentApplications.map((application) => (
                <tr key={application.role}>
                  <td>
                    <strong>{application.role}</strong>
                    <span>{application.company}</span>
                  </td>
                  <td>{application.location}</td>
                  <td>{application.date}</td>
                  <td>
                    <span className={`cs-status ${application.statusClass}`}>
                      {application.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="cs-demo-note">
          These are sample dashboard entries for frontend demonstration.
          They are not real job applications.
        </p>
      </section>

      <section className="cs-dashboard-bottom">
        <div className="cs-promo-card">
          <div className="cs-promo-icon">
            <Sparkles size={25} />
          </div>
          <div>
            <span>CAREERSPHERE AI</span>
            <h2>Your next opportunity starts with a great resume.</h2>
            <p>
              Organize your career details and review every suggested change
              before updating your resume.
            </p>
            <Link href="/candidate/resume">
              Get started <ArrowRight size={17} />
            </Link>
          </div>
        </div>

        <Link href="/candidate/jobs" className="cs-find-jobs-card">
          <div>
            <span>READY FOR YOUR NEXT MOVE?</span>
            <h2>Find your next opportunity.</h2>
            <p>Explore roles across India and worldwide.</p>
          </div>
          <div className="cs-find-jobs-arrow">
            <Plus size={22} />
          </div>
        </Link>
      </section>
    </div>
  );
}
