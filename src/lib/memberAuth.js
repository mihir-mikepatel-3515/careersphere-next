
const MEMBERS_KEY = "careersphere-members";
const SESSION_KEY = "careersphere-member-session";

export function getMembers() {
  if (typeof window === "undefined") return [];

  try {
    return JSON.parse(localStorage.getItem(MEMBERS_KEY) || "[]");
  } catch {
    return [];
  }
}

export function registerMember(member) {
  const members = getMembers();

  const duplicate = members.find(
    (item) =>
      item.email.toLowerCase() === member.email.toLowerCase() ||
      item.mobile === member.mobile
  );

  if (duplicate) {
    return {
      success: false,
      message: "This email or mobile number is already registered.",
    };
  }

  const newMember = {
    id: `MEM-${Date.now()}`,
    name: member.name.trim(),
    email: member.email.trim().toLowerCase(),
    mobile: member.mobile.trim(),
    emailVerified: true,
    mobileVerified: true,
    profile: {},
    createdAt: new Date().toISOString(),
  };

  localStorage.setItem(
    MEMBERS_KEY,
    JSON.stringify([...members, newMember])
  );

  return { success: true, member: newMember };
}

export function findMember(email, mobile) {
  return getMembers().find(
    (member) =>
      member.email === email.trim().toLowerCase() &&
      member.mobile === mobile.trim()
  );
}

export function createMemberSession(member) {
  if (typeof window === "undefined") return;

  localStorage.setItem(
    SESSION_KEY,
    JSON.stringify({
      memberId: member.id,
      loggedInAt: new Date().toISOString(),
    })
  );
}

export function getCurrentMember() {
  if (typeof window === "undefined") return null;

  try {
    const session = JSON.parse(
      localStorage.getItem(SESSION_KEY) || "null"
    );

    if (!session) return null;

    return getMembers().find(
      (member) => member.id === session.memberId
    ) || null;
  } catch {
    return null;
  }
}

export function logoutMember() {
  if (typeof window !== "undefined") {
    localStorage.removeItem(SESSION_KEY);
  }
}
