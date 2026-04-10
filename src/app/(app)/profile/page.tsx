"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { doc, onSnapshot, serverTimestamp, setDoc } from "firebase/firestore";
import { getDownloadURL, ref, uploadBytesResumable } from "firebase/storage";
import { db, storage } from "@/lib/firebase";
import { useAuth } from "@/lib/auth-context";

type ProfileData = {
  fullName?: string;
  headline?: string;
  skills?: string[];
  targetCompanies?: string[];
  email?: string;
  resumeUrl?: string;
  resumeUpdatedAt?: string;
};

const toStringArray = (value?: unknown) => {
  if (Array.isArray(value)) {
    return value.filter((item) => typeof item === "string") as string[];
  }
  if (typeof value === "string" && value.trim()) {
    return value.split(",").map((item) => item.trim()).filter(Boolean);
  }
  return [] as string[];
};

export default function ProfilePage() {
  const { user, loading } = useAuth();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState("");
  const [resumeLink, setResumeLink] = useState("");
  const [resumeLinkDirty, setResumeLinkDirty] = useState(false);
  const [savingResumeLink, setSavingResumeLink] = useState(false);
  const [resumeLinkError, setResumeLinkError] = useState("");
  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState("");
  const [headline, setHeadline] = useState("");
  const [skills, setSkills] = useState("");
  const [companies, setCompanies] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    if (!user) {
      setProfile(null);
      setFullName("");
      setHeadline("");
      setSkills("");
      setCompanies("");
      return;
    }

    const unsubscribe = onSnapshot(
      doc(db, "users", user.uid),
      (snapshot) => {
        const data = (snapshot.data() as ProfileData) ?? {};
        const skillsList = toStringArray(data.skills);
        const companiesList = toStringArray(data.targetCompanies);
        setProfile(data);
        if (!resumeLinkDirty) {
          setResumeLink(data.resumeUrl ?? "");
        }
        setFullName(data.fullName ?? user.displayName ?? "");
        setHeadline(data.headline ?? "");
        setSkills(skillsList.length ? skillsList.join(", ") : "");
        setCompanies(companiesList.length ? companiesList.join(", ") : "");
      },
      () => {
        setSaveError("Unable to load profile. Check Firestore rules.");
      }
    );

    return () => unsubscribe();
  }, [user]);

  const handleResumeClick = () => {
    fileInputRef.current?.click();
  };

  const handleResumeUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user) {
      return;
    }

    const isPdf =
      file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      setUploadError("Please upload a PDF resume.");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      return;
    }

    setUploading(true);
    setUploadError("");
    setUploadProgress(0);

    try {
      const safeFileName = `resume-${Date.now()}.pdf`;
      const storageRef = ref(storage, `users/${user.uid}/resume/${safeFileName}`);
      const uploadTask = uploadBytesResumable(storageRef, file, {
        contentType: "application/pdf",
      });
      uploadTask.on(
        "state_changed",
        (snapshot) => {
          const percent = Math.round(
            (snapshot.bytesTransferred / snapshot.totalBytes) * 100
          );
          setUploadProgress(percent);
        },
        (err) => {
          console.error("Resume upload failed:", err);
          setUploadError(
            "Resume upload failed. Firebase Storage may be disabled or blocked by rules."
          );
          setUploading(false);
          setUploadProgress(0);
          if (fileInputRef.current) {
            fileInputRef.current.value = "";
          }
        },
        async () => {
          try {
            const resumeUrl = await getDownloadURL(uploadTask.snapshot.ref);
            await setDoc(
              doc(db, "users", user.uid),
              {
                resumeUrl,
                resumeUpdatedAt: serverTimestamp(),
              },
              { merge: true }
            );
          } catch (err) {
            console.error("Resume profile update failed:", err);
            setUploadError("Resume uploaded but profile update failed.");
          } finally {
            setUploading(false);
            setUploadProgress(100);
            if (fileInputRef.current) {
              fileInputRef.current.value = "";
            }
          }
        }
      );
    } catch (err) {
      console.error("Resume upload start failed:", err);
      setUploadError("Resume upload failed. Please try again.");
      setUploading(false);
      setUploadProgress(0);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } finally {
      // handled by upload callback
    }
  };

  const handleResumeLinkSave = async () => {
    if (!user) {
      return;
    }

    setSavingResumeLink(true);
    setResumeLinkError("");
    try {
      const nextUrl = resumeLink.trim();
      await setDoc(
        doc(db, "users", user.uid),
        {
          resumeUrl: nextUrl || null,
          resumeUpdatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      setResumeLinkDirty(false);
    } catch (err) {
      console.error("Resume link save failed:", err);
      setResumeLinkError("Unable to save resume link. Check Firestore rules.");
    } finally {
      setSavingResumeLink(false);
    }
  };

  const handleProfileSave = async () => {
    if (!user) {
      return;
    }

    setSaving(true);
    setSaveError("");

    try {
      const skillList = skills
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
      const companyList = companies
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

      await setDoc(
        doc(db, "users", user.uid),
        {
          fullName,
          headline,
          skills: skillList,
          targetCompanies: companyList,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      setEditing(false);
    } catch (err) {
      setSaveError("Unable to save profile changes.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="glass rounded-3xl p-8">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-muted">
              Profile
            </p>
            <h1 className="mt-3 text-3xl font-display">
              {profile?.fullName ?? user?.displayName ?? "Your profile"}
            </h1>
            <p className="mt-2 text-sm text-muted">
              {profile?.headline ?? "Update your headline to boost credibility."}
            </p>
            <p className="mt-2 text-sm text-muted">
              {profile?.email ?? user?.email ?? ""}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={handleResumeUpload}
            />
            <button
              onClick={handleResumeClick}
              disabled={!user || uploading}
              className="rounded-full bg-foreground px-5 py-2 text-sm font-semibold text-background"
            >
              {uploading ? "Uploading..." : "Upload resume"}
            </button>
            <button
              onClick={() => setEditing((prev) => !prev)}
              className="rounded-full border border-black/10 px-5 py-2 text-sm font-semibold"
            >
              {editing ? "Cancel" : "Edit profile"}
            </button>
          </div>
        </div>
        {!loading && !user ? (
          <p className="mt-4 text-sm text-red-500">
            Please log in to manage your profile.
          </p>
        ) : null}
        {uploadError ? <p className="mt-4 text-sm text-red-500">{uploadError}</p> : null}
        {uploading ? (
          <p className="mt-2 text-sm text-muted">Uploading... {uploadProgress}%</p>
        ) : null}

        <div className="mt-4 rounded-2xl border border-black/5 bg-white/80 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-muted">
            Resume link (no Storage)
          </p>
          <p className="mt-2 text-sm text-muted">
            If Firebase Storage requires billing, paste a shareable PDF link here (Drive, Dropbox,
            etc.). We store it in Firestore so employers can open it.
          </p>
          <div className="mt-3 flex flex-wrap gap-3">
            <input
              value={resumeLink}
              onChange={(e) => {
                setResumeLinkDirty(true);
                setResumeLink(e.target.value);
              }}
              placeholder="https://..."
              className="min-w-[240px] flex-1 rounded-2xl border border-black/10 bg-white/80 px-4 py-3 text-sm"
            />
            <button
              type="button"
              onClick={handleResumeLinkSave}
              disabled={!user || savingResumeLink}
              className="rounded-full bg-foreground px-5 py-3 text-sm font-semibold text-background disabled:opacity-50"
            >
              {savingResumeLink ? "Saving..." : "Save link"}
            </button>
          </div>
          {resumeLinkError ? <p className="mt-3 text-sm text-red-500">{resumeLinkError}</p> : null}
        </div>

        {profile?.resumeUrl ? (
          <p className="mt-4 text-sm text-muted">
            Resume uploaded. {""}
            <a
              href={profile.resumeUrl}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-foreground"
            >
              View file
            </a>
          </p>
        ) : (
          <p className="mt-4 text-sm text-muted">No resume uploaded yet.</p>
        )}
        <div className="mt-6 grid gap-4 lg:grid-cols-[2fr_1fr]">
          <div className="rounded-2xl border border-black/5 bg-white/80 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-muted">
              About
            </p>
            {editing ? (
              <div className="mt-3 space-y-3 text-sm text-muted">
                <div>
                  <label className="text-xs font-semibold uppercase tracking-[0.3em] text-muted">
                    Full name
                  </label>
                  <input
                    className="mt-2 w-full rounded-2xl border border-black/10 bg-white/80 px-3 py-2"
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold uppercase tracking-[0.3em] text-muted">
                    Headline
                  </label>
                  <input
                    className="mt-2 w-full rounded-2xl border border-black/10 bg-white/80 px-3 py-2"
                    value={headline}
                    onChange={(event) => setHeadline(event.target.value)}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold uppercase tracking-[0.3em] text-muted">
                    Skills (comma separated)
                  </label>
                  <input
                    className="mt-2 w-full rounded-2xl border border-black/10 bg-white/80 px-3 py-2"
                    value={skills}
                    onChange={(event) => setSkills(event.target.value)}
                  />
                </div>
              </div>
            ) : (
              <p className="mt-3 text-sm text-muted">
                {profile?.headline ?? "Add a headline to describe your focus."}
              </p>
            )}
            <div className="mt-4 flex flex-wrap gap-2 text-xs text-muted">
              {toStringArray(profile?.skills).length > 0
                ? toStringArray(profile?.skills).map((skill) => (
                    <span key={skill} className="rounded-full bg-black/5 px-2 py-1">
                      {skill}
                    </span>
                  ))
                : ["Add skills to improve your match quality."].map((skill) => (
                    <span key={skill} className="rounded-full bg-black/5 px-2 py-1">
                      {skill}
                    </span>
                  ))}
            </div>
            {editing ? (
              <div className="mt-4">
                {saveError ? <p className="text-sm text-red-500">{saveError}</p> : null}
                <button
                  onClick={handleProfileSave}
                  disabled={saving || !user}
                  className="mt-3 rounded-full bg-foreground px-4 py-2 text-xs font-semibold text-background"
                >
                  {saving ? "Saving..." : "Save changes"}
                </button>
              </div>
            ) : null}
          </div>
          <div className="rounded-2xl border border-black/5 bg-white/80 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-muted">
              Credibility score
            </p>
            <p className="mt-3 text-3xl font-semibold text-foreground">82</p>
            <p className="mt-2 text-sm text-muted">
              High profile completeness and strong response feedback.
            </p>
            <div className="mt-4 flex flex-wrap gap-2 text-xs text-muted">
              <span className="rounded-full bg-black/5 px-2 py-1">LinkedIn verified</span>
              <span className="rounded-full bg-black/5 px-2 py-1">Portfolio attached</span>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="glass rounded-3xl p-6">
          <h2 className="text-xl font-semibold">Target companies</h2>
          {editing ? (
            <div className="mt-4">
              <label className="text-xs font-semibold uppercase tracking-[0.3em] text-muted">
                Companies (comma separated)
              </label>
              <input
                className="mt-2 w-full rounded-2xl border border-black/10 bg-white/80 px-3 py-2 text-sm"
                value={companies}
                onChange={(event) => setCompanies(event.target.value)}
              />
            </div>
          ) : (
            <div className="mt-4 flex flex-wrap gap-2 text-xs text-muted">
              {toStringArray(profile?.targetCompanies).length > 0
                ? toStringArray(profile?.targetCompanies).map((company) => (
                    <span key={company} className="rounded-full bg-black/5 px-3 py-1">
                      {company}
                    </span>
                  ))
                : ["Add target companies to tailor matches."].map((company) => (
                    <span key={company} className="rounded-full bg-black/5 px-3 py-1">
                      {company}
                    </span>
                  ))}
            </div>
          )}
          <p className="mt-4 text-sm text-muted">
            Keep this list short for higher quality matching.
          </p>
        </div>
        <div className="glass rounded-3xl p-6">
          <h2 className="text-xl font-semibold">Referral preferences</h2>
          <div className="mt-4 space-y-3 text-sm text-muted">
            <div className="flex items-center justify-between rounded-2xl border border-black/5 bg-white/80 px-4 py-3">
              <span>Anonymous mode default</span>
              <span className="font-semibold text-foreground">On</span>
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-black/5 bg-white/80 px-4 py-3">
              <span>Max requests per day</span>
              <span className="font-semibold text-foreground">3</span>
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-black/5 bg-white/80 px-4 py-3">
              <span>Preferred response window</span>
              <span className="font-semibold text-foreground">24 hours</span>
            </div>
          </div>
          <div className="mt-4">
            <Link href="/matches" className="text-sm font-semibold text-muted">
              See live matches
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
