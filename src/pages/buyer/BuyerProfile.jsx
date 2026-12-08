import { useRef, useState } from "react";
import { Camera, Save, Trash2, UserCircle2 } from "lucide-react";
import { useAniVest } from "../../context/AniVestContext";

async function fileToAvatar(file) {
  if (!file || !file.type.startsWith("image/")) {
    throw new Error("Please choose a PNG, JPG, or WebP image.");
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Image must be 5 MB or smaller.");
  }
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read that image."));
    reader.readAsDataURL(file);
  });
  const image = await new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("That image could not be processed."));
    img.src = dataUrl;
  });
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  const scale = Math.max(size / image.width, size / image.height);
  const width = image.width * scale;
  const height = image.height * scale;
  ctx.drawImage(image, (size - width) / 2, (size - height) / 2, width, height);
  return canvas.toDataURL("image/jpeg", 0.82);
}

export function BuyerProfile() {
  const { user, updateProfile } = useAniVest();
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [avatar, setAvatar] = useState(user.avatar_url || "");
  const fileRef = useRef(null);
  const [form, setForm] = useState({
    orgName: user.org_name || "",
    orgType: user.org_type || "Public Institution",
    district: user.district || "",
    contactPerson: user.contact_person || "",
    phone: user.phone || "",
    currentPassword: "",
    newPassword: "",
  });

  const initials = (user.org_name || user.email || "?")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  const onChange = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const pickAvatar = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setErr("");
    setMsg("");
    try {
      setAvatar(await fileToAvatar(file));
    } catch (error) {
      setErr(error.message || "Could not use that image.");
    } finally {
      event.target.value = "";
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    setErr("");
    try {
      const payload = {
        orgName: form.orgName,
        orgType: form.orgType,
        district: form.district,
        contactPerson: form.contactPerson,
        phone: form.phone,
      };
      if (avatar !== (user.avatar_url || "")) payload.avatarUrl = avatar;
      if (form.newPassword) {
        payload.currentPassword = form.currentPassword;
        payload.newPassword = form.newPassword;
      }
      await updateProfile(payload);
      setForm((p) => ({ ...p, currentPassword: "", newPassword: "" }));
      setMsg("Profile saved.");
    } catch (error) {
      setErr(error.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <p className="page-eyebrow">Account</p>
          <h1>My Profile</h1>
          <p className="page-subtitle">Update your profile photo, organization details, and password.</p>
        </div>
      </div>

      <section className="card" style={{ maxWidth: 760 }}>
        <div className="card-head">
          <h2 style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}><UserCircle2 size={18} /> Account details</h2>
          <span className={`badge ${user.status === "Verified" ? "badge-green" : "badge-amber"}`}>{user.status}</span>
        </div>

        {msg && <div className="alert-success" role="status" style={{ marginBottom: "0.9rem" }}>{msg}</div>}
        {err && <div className="alert-error" role="alert" style={{ marginBottom: "0.9rem" }}>{err}</div>}

        <form className="form-grid" onSubmit={submit}>
          <div className="avatar-editor">
            <div className="avatar-preview">
              {avatar ? <img src={avatar} alt="Profile preview" /> : <span>{initials}</span>}
            </div>
            <div className="avatar-editor-copy">
              <strong>Profile photo</strong>
              <p className="row-meta">PNG, JPG, or WebP up to 5 MB. Cropped to a square automatically.</p>
              <div className="avatar-editor-actions">
                <button type="button" className="btn-secondary" onClick={() => fileRef.current?.click()}>
                  <Camera size={15} /> Upload photo
                </button>
                {avatar && (
                  <button type="button" className="btn-danger-outline" onClick={() => setAvatar("")}>
                    <Trash2 size={14} /> Remove
                  </button>
                )}
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="avatar-file-input"
                onChange={pickAvatar}
              />
            </div>
          </div>

          <div>
            <label className="field-label" htmlFor="p-org">Organization name</label>
            <input id="p-org" className="input" style={{ width: "100%" }} value={form.orgName} onChange={onChange("orgName")} required />
          </div>
          <div className="form-row-2">
            <div>
              <label className="field-label" htmlFor="p-type">Organization type</label>
              <input id="p-type" className="input" style={{ width: "100%" }} value={form.orgType} onChange={onChange("orgType")} />
            </div>
            <div>
              <label className="field-label" htmlFor="p-district">District / City</label>
              <input id="p-district" className="input" style={{ width: "100%" }} value={form.district} onChange={onChange("district")} />
            </div>
          </div>
          <div className="form-row-2">
            <div>
              <label className="field-label" htmlFor="p-contact">Contact person</label>
              <input id="p-contact" className="input" style={{ width: "100%" }} value={form.contactPerson} onChange={onChange("contactPerson")} required />
            </div>
            <div>
              <label className="field-label" htmlFor="p-phone">Phone</label>
              <input id="p-phone" className="input" style={{ width: "100%" }} value={form.phone} onChange={onChange("phone")} />
            </div>
          </div>

          <div style={{ borderTop: "1px solid var(--line)", paddingTop: "0.9rem", marginTop: "0.2rem" }}>
            <p className="field-label" style={{ marginBottom: "0.6rem" }}>Change password (optional)</p>
            <div className="form-row-2">
              <div>
                <label className="field-label" htmlFor="p-curpass">Current password</label>
                <input id="p-curpass" type="password" className="input" style={{ width: "100%" }} value={form.currentPassword} onChange={onChange("currentPassword")} autoComplete="current-password" />
              </div>
              <div>
                <label className="field-label" htmlFor="p-newpass">New password</label>
                <input id="p-newpass" type="password" className="input" style={{ width: "100%" }} value={form.newPassword} onChange={onChange("newPassword")} minLength={8} autoComplete="new-password" />
              </div>
            </div>
            <p className="row-meta" style={{ marginTop: "0.35rem" }}>Leave password fields blank to keep your current password.</p>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button type="submit" className="btn-primary" disabled={saving}>
              <Save size={15} /> {saving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
