import { useState, useEffect, useCallback } from "react";

// ─── API Layer ───────────────────────────────────────────────────────────────
const API = "http://127.0.0.1:8000/api";

const api = {
  getAll:    ()       => fetch(`${API}/students/`).then(r => r.json()),
  getOne:    (id)     => fetch(`${API}/students/${id}/`).then(r => r.json()),
  create:    (data)   => fetch(`${API}/students/`, { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(data) }).then(r => r.json()),
  update:    (id, d)  => fetch(`${API}/students/${id}/`, { method:"PUT", headers:{"Content-Type":"application/json"}, body:JSON.stringify(d) }).then(r => r.json()),
  remove:    (id)     => fetch(`${API}/students/${id}/`, { method:"DELETE" }),
};

// ─── Seed data shown while API loads ────────────────────────────────────────
const SEED = [
  { id:1, first_name:"Aisha",   last_name:"Patel",    email:"aisha.patel@edu.com" },
  { id:2, first_name:"Marcus",  last_name:"Rivera",   email:"marcus.r@edu.com"    },
  { id:3, first_name:"Yuki",    last_name:"Tanaka",   email:"yuki.t@edu.com"      },
  { id:4, first_name:"Leila",   last_name:"Hassan",   email:"leila.h@edu.com"     },
  { id:5, first_name:"Connor",  last_name:"Walsh",    email:"c.walsh@edu.com"     },
];

// ─── Icons ───────────────────────────────────────────────────────────────────
const Icon = ({ d, size=18, stroke="#fff" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d}/>
  </svg>
);
const IcoEdit   = () => <Icon stroke="currentColor" d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>;
const IcoTrash  = () => <Icon stroke="currentColor" d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>;
const IcoEye    = () => <Icon stroke="currentColor" d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/>;
const IcoPlus   = () => <Icon stroke="currentColor" d="M12 5v14M5 12h14"/>;
const IcoBack   = () => <Icon stroke="currentColor" d="M19 12H5M12 19l-7-7 7-7"/>;
const IcoUser   = () => <Icon stroke="currentColor" d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"/>;
const IcoCheck  = () => <Icon stroke="currentColor" d="M20 6L9 17l-5-5"/>;

export default function App() {
  const [page,       setPage]    = useState("list");   // list | add | edit | view
  const [students,   setStudents]= useState(SEED);
  const [selected,   setSelected]= useState(null);
  const [toast,      setToast]   = useState(null);
  const [delModal,   setDelModal]= useState(null);
  const [search,     setSearch]  = useState("");

  // Load from API
  useEffect(() => {
    api.getAll()
      .then(d => { if (d.students) setStudents(d.students); })
      .catch(() => {});
  }, []);

  const showToast = (msg, type="success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  };

  const goTo = (p, data=null) => { setSelected(data); setPage(p); };

  const handleAdd = async (form) => {
    try {
      const res = await api.create(form);
      if (res.id) {
        setStudents(p => [...p, res]);
        showToast("Student added successfully!");
      } else {
        // fallback offline
        setStudents(p => [...p, { ...form, id: Date.now() }]);
        showToast("Saved locally (API offline)");
      }
    } catch {
      setStudents(p => [...p, { ...form, id: Date.now() }]);
      showToast("Saved locally (API offline)");
    }
    setPage("list");
  };

  const handleEdit = async (form) => {
    try {
      const res = await api.update(selected.id, form);
      setStudents(p => p.map(s => s.id === selected.id ? (res.id ? res : { ...s, ...form }) : s));
      showToast("Student updated successfully!");
    } catch {
      setStudents(p => p.map(s => s.id === selected.id ? { ...s, ...form } : s));
      showToast("Updated locally (API offline)");
    }
    setPage("list");
  };

  const handleDelete = async (id) => {
    try { await api.remove(id); } catch {}
    setStudents(p => p.filter(s => s.id !== id));
    setDelModal(null);
    showToast("Student removed.", "error");
  };

  const filtered = students.filter(s =>
    `${s.first_name} ${s.last_name} ${s.email}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={styles.root}>
      <style>{CSS}</style>

      {/* Sidebar */}
      <aside style={styles.sidebar}>
        <div style={styles.logo}>
          <div style={styles.logoIcon}>S</div>
          <span style={styles.logoText}>EduManage</span>
        </div>
        <nav style={styles.nav}>
          {[
            { id:"list", label:"Students",   icon:<IcoUser/> },
            { id:"add",  label:"Add Student",icon:<IcoPlus/> },
          ].map(item => (
            <button key={item.id}
              style={{ ...styles.navBtn, ...(page===item.id||( page==="view"&&item.id==="list")||( page==="edit"&&item.id==="list") ? styles.navBtnActive : {}) }}
              onClick={() => goTo(item.id)}>
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
        <div style={styles.sidebarFooter}>
          <div style={styles.adminBadge}>
            <div style={styles.adminAvatar}>A</div>
            <div>
              <div style={styles.adminName}>Admin</div>
              <div style={styles.adminRole}>Administrator</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main style={styles.main}>
        {page === "list" && (
          <ListView
            students={filtered}
            search={search}
            setSearch={setSearch}
            total={students.length}
            onAdd={() => goTo("add")}
            onEdit={s => goTo("edit", s)}
            onView={s => goTo("view", s)}
            onDelete={s => setDelModal(s)}
          />
        )}
        {page === "add" && (
          <FormPage title="Add New Student" icon="✦" onSave={handleAdd} onCancel={() => goTo("list")} />
        )}
        {page === "edit" && selected && (
          <FormPage title="Update Student" icon="✎" initial={selected} onSave={handleEdit} onCancel={() => goTo("list")} />
        )}
        {page === "view" && selected && (
          <ViewPage student={selected} onBack={() => goTo("list")} onEdit={() => goTo("edit", selected)} />
        )}
      </main>

      {/* Toast */}
      {toast && (
        <div style={{ ...styles.toast, background: toast.type==="error" ? "#ef4444" : "#10b981" }}>
          {toast.type !== "error" && <IcoCheck/>}
          {toast.msg}
        </div>
      )}

      {/* Delete Modal */}
      {delModal && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <div style={styles.modalIcon}>⚠</div>
            <h3 style={styles.modalTitle}>Delete Student?</h3>
            <p style={styles.modalMsg}>
              You're about to remove <strong>{delModal.first_name} {delModal.last_name}</strong>.<br/>This action cannot be undone.
            </p>
            <div style={styles.modalBtns}>
              <button style={styles.cancelBtn} onClick={() => setDelModal(null)}>Cancel</button>
              <button style={styles.deleteBtn} onClick={() => handleDelete(delModal.id)}>Yes, Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── List View ────────────────────────────────────────────────────────────────
function ListView({ students, search, setSearch, total, onAdd, onEdit, onView, onDelete }) {
  return (
    <div style={styles.page}>
      {/* Header */}
      <div style={styles.pageHeader}>
        <div>
          <h1 style={styles.pageTitle}>Student Directory</h1>
          <p style={styles.pageSubtitle}>{total} enrolled students</p>
        </div>
        <button style={styles.primaryBtn} onClick={onAdd}>
          <IcoPlus/> Add Student
        </button>
      </div>

      {/* Stats */}
      <div style={styles.statsRow}>
        {[
          { label:"Total Students", value: total, color:"#6366f1" },
          { label:"Active This Month", value: Math.floor(total * 0.87), color:"#10b981" },
          { label:"New This Week", value: Math.floor(total * 0.12) || 1, color:"#f59e0b" },
        ].map(s => (
          <div key={s.label} style={{ ...styles.statCard, borderTop:`3px solid ${s.color}` }}>
            <div style={{ ...styles.statValue, color: s.color }}>{s.value}</div>
            <div style={styles.statLabel}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Search */}
      <div style={styles.searchBar}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2">
          <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
        </svg>
        <input
          style={styles.searchInput}
          placeholder="Search by name or email…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Table */}
      <div style={styles.tableWrap}>
        <table style={styles.table}>
          <thead>
            <tr>
              {["#", "First Name", "Last Name", "Email Address", "Actions"].map(h => (
                <th key={h} style={styles.th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {students.length === 0 ? (
              <tr><td colSpan={5} style={styles.emptyCell}>No students found.</td></tr>
            ) : students.map((s, i) => (
              <tr key={s.id} style={styles.tr} className="tableRow">
                <td style={styles.td}>
                  <div style={styles.indexBadge}>{i + 1}</div>
                </td>
                <td style={styles.td}>
                  <div style={styles.nameCell}>
                    <div style={{ ...styles.avatar, background: avatarColor(s.first_name) }}>
                      {s.first_name[0]}{s.last_name[0]}
                    </div>
                    <span style={styles.nameTxt}>{s.first_name}</span>
                  </div>
                </td>
                <td style={styles.td}><span style={styles.cellTxt}>{s.last_name}</span></td>
                <td style={styles.td}><span style={styles.emailTxt}>{s.email}</span></td>
                <td style={styles.td}>
                  <div style={styles.actions}>
                    <button style={styles.actionBtn("view")}   onClick={() => onView(s)} title="View">
                      <IcoEye/> View
                    </button>
                    <button style={styles.actionBtn("edit")}   onClick={() => onEdit(s)} title="Edit">
                      <IcoEdit/> Edit
                    </button>
                    <button style={styles.actionBtn("delete")} onClick={() => onDelete(s)} title="Delete">
                      <IcoTrash/> Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── Form Page (Add / Edit) ───────────────────────────────────────────────────
function FormPage({ title, icon, initial={}, onSave, onCancel }) {
  const [form, setForm] = useState({
    first_name: initial.first_name || "",
    last_name:  initial.last_name  || "",
    email:      initial.email      || "",
  });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.first_name.trim()) e.first_name = "First name is required";
    if (!form.last_name.trim())  e.last_name  = "Last name is required";
    if (!form.email.trim())      e.email      = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "Enter a valid email";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => { if (validate()) onSave(form); };

  const field = (key, label, type="text", placeholder="") => (
    <div style={styles.fieldGroup}>
      <label style={styles.label}>{label}</label>
      <input
        type={type}
        style={{ ...styles.input, ...(errors[key] ? styles.inputError : {}) }}
        placeholder={placeholder || `Enter ${label.toLowerCase()}`}
        value={form[key]}
        onChange={e => { setForm(p => ({ ...p, [key]: e.target.value })); setErrors(p => ({ ...p, [key]: "" })); }}
      />
      {errors[key] && <span style={styles.errorMsg}>{errors[key]}</span>}
    </div>
  );

  const isEdit = !!initial.id;

  return (
    <div style={styles.page}>
      <div style={styles.pageHeader}>
        <div style={{ display:"flex", alignItems:"center", gap:12 }}>
          <button style={styles.backBtn} onClick={onCancel}><IcoBack/></button>
          <div>
            <h1 style={styles.pageTitle}>{icon} {title}</h1>
            <p style={styles.pageSubtitle}>{isEdit ? "Modify student details below" : "Fill in the details to enroll a new student"}</p>
          </div>
        </div>
      </div>

      <div style={styles.formCard}>
        <div style={styles.formCardHeader}>
          <div style={{ ...styles.formCardAvatar, background: isEdit ? avatarColor(initial.first_name||"E") : "#6366f1" }}>
            {isEdit ? `${initial.first_name[0]}${initial.last_name[0]}` : "?"}
          </div>
          <div>
            <div style={styles.formCardName}>{isEdit ? `${initial.first_name} ${initial.last_name}` : "New Student"}</div>
            <div style={styles.formCardSub}>{isEdit ? "Editing record" : "Creating new record"}</div>
          </div>
        </div>

        <div style={styles.formGrid}>
          {field("first_name", "First Name",     "text",  "e.g. Aisha")}
          {field("last_name",  "Last Name",      "text",  "e.g. Patel")}
          {field("email",      "Email Address",  "email", "e.g. student@edu.com")}
        </div>

        <div style={styles.formActions}>
          <button style={styles.cancelBtn} onClick={onCancel}>✕ Cancel</button>
          <button style={styles.saveBtn} onClick={handleSubmit}>
            <IcoCheck/> {isEdit ? "Save Changes" : "Enroll Student"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── View Page (User Details) ─────────────────────────────────────────────────
function ViewPage({ student, onBack, onEdit }) {
  const initials = `${student.first_name[0]}${student.last_name[0]}`;
  const color = avatarColor(student.first_name);
  return (
    <div style={styles.page}>
      <div style={styles.pageHeader}>
        <div style={{ display:"flex", alignItems:"center", gap:12 }}>
          <button style={styles.backBtn} onClick={onBack}><IcoBack/></button>
          <div>
            <h1 style={styles.pageTitle}>Student Profile</h1>
            <p style={styles.pageSubtitle}>Full record for this student</p>
          </div>
        </div>
        <button style={styles.primaryBtn} onClick={onEdit}><IcoEdit/> Edit Profile</button>
      </div>

      <div style={styles.profileCard}>
        {/* Banner */}
        <div style={{ ...styles.profileBanner, background:`linear-gradient(135deg, ${color}55, ${color}22)` }}>
          <div style={{ ...styles.profileAvatar, background: color }}>{initials}</div>
        </div>

        <div style={styles.profileBody}>
          <h2 style={styles.profileName}>{student.first_name} {student.last_name}</h2>
          <span style={styles.profileBadge}>Enrolled Student</span>

          <div style={styles.detailGrid}>
            {[
              { label:"First Name",     value: student.first_name, icon:"👤" },
              { label:"Last Name",      value: student.last_name,  icon:"👤" },
              { label:"Email Address",  value: student.email,      icon:"✉️" },
              { label:"Student ID",     value: `STU-${String(student.id).padStart(4,"0")}`, icon:"🎓" },
            ].map(item => (
              <div key={item.label} style={styles.detailItem}>
                <div style={styles.detailIcon}>{item.icon}</div>
                <div>
                  <div style={styles.detailLabel}>{item.label}</div>
                  <div style={styles.detailValue}>{item.value}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
const COLORS = ["#6366f1","#ec4899","#10b981","#f59e0b","#3b82f6","#8b5cf6","#ef4444","#14b8a6"];
const avatarColor = (name="A") => COLORS[name.charCodeAt(0) % COLORS.length];

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = {
  root:{ display:"flex", height:"100vh", background:"#f1f5f9", fontFamily:"'DM Sans', sans-serif", overflow:"hidden" },

  // Sidebar
  sidebar:{ width:240, background:"#0f172a", display:"flex", flexDirection:"column", padding:"24px 16px", flexShrink:0 },
  logo:{ display:"flex", alignItems:"center", gap:12, marginBottom:40, padding:"0 8px" },
  logoIcon:{ width:36, height:36, borderRadius:10, background:"linear-gradient(135deg,#6366f1,#8b5cf6)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, fontWeight:700, color:"#fff" },
  logoText:{ fontSize:18, fontWeight:700, color:"#f8fafc", letterSpacing:"-0.3px" },
  nav:{ display:"flex", flexDirection:"column", gap:4, flex:1 },
  navBtn:{ display:"flex", alignItems:"center", gap:10, padding:"10px 14px", borderRadius:10, border:"none", background:"transparent", color:"#94a3b8", cursor:"pointer", fontSize:14, fontWeight:500, textAlign:"left", transition:"all .2s" },
  navBtnActive:{ background:"#1e293b", color:"#f8fafc" },
  sidebarFooter:{ borderTop:"1px solid #1e293b", paddingTop:16 },
  adminBadge:{ display:"flex", alignItems:"center", gap:10, padding:"8px 10px" },
  adminAvatar:{ width:34, height:34, borderRadius:"50%", background:"linear-gradient(135deg,#6366f1,#8b5cf6)", display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", fontWeight:700 },
  adminName:{ fontSize:13, fontWeight:600, color:"#f8fafc" },
  adminRole:{ fontSize:11, color:"#64748b" },

  // Main
  main:{ flex:1, overflow:"auto", padding:"32px 36px" },
  page:{ maxWidth:1100, margin:"0 auto" },
  pageHeader:{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:28 },
  pageTitle:{ fontSize:26, fontWeight:700, color:"#0f172a", margin:0, letterSpacing:"-0.5px" },
  pageSubtitle:{ fontSize:14, color:"#64748b", marginTop:4 },

  // Stats
  statsRow:{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:16, marginBottom:24 },
  statCard:{ background:"#fff", borderRadius:14, padding:"18px 22px", boxShadow:"0 1px 4px #0001" },
  statValue:{ fontSize:28, fontWeight:800, lineHeight:1 },
  statLabel:{ fontSize:12, color:"#64748b", marginTop:4, fontWeight:500 },

  // Search
  searchBar:{ display:"flex", alignItems:"center", gap:10, background:"#fff", borderRadius:12, padding:"10px 16px", marginBottom:20, boxShadow:"0 1px 4px #0001" },
  searchInput:{ border:"none", outline:"none", fontSize:14, color:"#334155", flex:1, background:"transparent" },

  // Table
  tableWrap:{ background:"#fff", borderRadius:16, overflow:"hidden", boxShadow:"0 1px 6px #0001" },
  table:{ width:"100%", borderCollapse:"collapse" },
  th:{ padding:"14px 18px", textAlign:"left", fontSize:11, fontWeight:700, color:"#94a3b8", textTransform:"uppercase", letterSpacing:"0.8px", background:"#f8fafc", borderBottom:"2px solid #f1f5f9" },
  tr:{ borderBottom:"1px solid #f8fafc", transition:"background .15s" },
  td:{ padding:"12px 18px", fontSize:14, verticalAlign:"middle" },
  emptyCell:{ padding:"48px", textAlign:"center", color:"#94a3b8", fontSize:14 },
  indexBadge:{ width:28, height:28, borderRadius:8, background:"#f1f5f9", display:"flex", alignItems:"center", justifyContent:"center", fontSize:12, fontWeight:700, color:"#64748b" },
  nameCell:{ display:"flex", alignItems:"center", gap:10 },
  avatar:{ width:34, height:34, borderRadius:10, display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", fontSize:12, fontWeight:700, flexShrink:0 },
  nameTxt:{ fontWeight:600, color:"#1e293b" },
  cellTxt:{ color:"#334155" },
  emailTxt:{ color:"#6366f1", fontSize:13 },
  actions:{ display:"flex", gap:6 },
  actionBtn: (type) => ({
    display:"flex", alignItems:"center", gap:5,
    padding:"5px 11px", borderRadius:8, border:"none", cursor:"pointer", fontSize:12, fontWeight:600,
    background: type==="view" ? "#eff6ff" : type==="edit" ? "#f0fdf4" : "#fff1f2",
    color:      type==="view" ? "#3b82f6" : type==="edit" ? "#10b981"  : "#ef4444",
    transition:"all .15s",
  }),

  // Buttons
  primaryBtn:{ display:"flex", alignItems:"center", gap:8, padding:"10px 20px", borderRadius:11, border:"none", background:"linear-gradient(135deg,#6366f1,#8b5cf6)", color:"#fff", fontSize:14, fontWeight:600, cursor:"pointer", boxShadow:"0 4px 12px #6366f140" },
  backBtn:{ width:38, height:38, borderRadius:10, border:"1px solid #e2e8f0", background:"#fff", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", color:"#64748b" },
  cancelBtn:{ padding:"10px 22px", borderRadius:10, border:"1px solid #e2e8f0", background:"#fff", color:"#64748b", fontSize:14, fontWeight:600, cursor:"pointer" },
  deleteBtn:{ padding:"10px 22px", borderRadius:10, border:"none", background:"linear-gradient(135deg,#ef4444,#dc2626)", color:"#fff", fontSize:14, fontWeight:600, cursor:"pointer" },
  saveBtn:{ display:"flex", alignItems:"center", gap:8, padding:"10px 24px", borderRadius:10, border:"none", background:"linear-gradient(135deg,#6366f1,#8b5cf6)", color:"#fff", fontSize:14, fontWeight:600, cursor:"pointer", boxShadow:"0 4px 12px #6366f130" },

  // Form card
  formCard:{ background:"#fff", borderRadius:20, padding:"32px", boxShadow:"0 2px 12px #0001", maxWidth:640 },
  formCardHeader:{ display:"flex", alignItems:"center", gap:16, marginBottom:28, paddingBottom:24, borderBottom:"1px solid #f1f5f9" },
  formCardAvatar:{ width:54, height:54, borderRadius:14, display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", fontSize:20, fontWeight:700 },
  formCardName:{ fontSize:17, fontWeight:700, color:"#0f172a" },
  formCardSub:{ fontSize:12, color:"#94a3b8", marginTop:3 },
  formGrid:{ display:"flex", flexDirection:"column", gap:20, marginBottom:28 },
  fieldGroup:{ display:"flex", flexDirection:"column", gap:6 },
  label:{ fontSize:13, fontWeight:600, color:"#374151" },
  input:{ padding:"11px 14px", borderRadius:10, border:"1.5px solid #e2e8f0", fontSize:14, color:"#1e293b", outline:"none", transition:"border .2s", background:"#f8fafc" },
  inputError:{ borderColor:"#ef4444", background:"#fff5f5" },
  errorMsg:{ fontSize:12, color:"#ef4444", marginTop:2 },
  formActions:{ display:"flex", gap:12, justifyContent:"flex-end" },

  // Profile card
  profileCard:{ background:"#fff", borderRadius:20, overflow:"hidden", boxShadow:"0 2px 12px #0001", maxWidth:680 },
  profileBanner:{ height:120, position:"relative", display:"flex", alignItems:"flex-end", padding:"0 32px" },
  profileAvatar:{ width:80, height:80, borderRadius:20, display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", fontSize:28, fontWeight:700, border:"4px solid #fff", position:"relative", bottom:-40, boxShadow:"0 4px 14px #0002" },
  profileBody:{ padding:"52px 32px 32px" },
  profileName:{ fontSize:22, fontWeight:800, color:"#0f172a", margin:"0 0 8px" },
  profileBadge:{ display:"inline-block", padding:"4px 12px", borderRadius:20, background:"#eff6ff", color:"#3b82f6", fontSize:12, fontWeight:600 },
  detailGrid:{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20, marginTop:28 },
  detailItem:{ display:"flex", alignItems:"flex-start", gap:12, padding:"16px", background:"#f8fafc", borderRadius:14 },
  detailIcon:{ fontSize:22, lineHeight:1 },
  detailLabel:{ fontSize:11, fontWeight:700, color:"#94a3b8", textTransform:"uppercase", letterSpacing:"0.6px" },
  detailValue:{ fontSize:15, fontWeight:600, color:"#1e293b", marginTop:4 },

  // Toast
  toast:{ position:"fixed", bottom:32, right:32, display:"flex", alignItems:"center", gap:10, padding:"14px 22px", borderRadius:14, color:"#fff", fontSize:14, fontWeight:600, boxShadow:"0 8px 24px #0002", zIndex:9999, animation:"slideUp .3s ease" },

  // Modal
  overlay:{ position:"fixed", inset:0, background:"#0008", display:"flex", alignItems:"center", justifyContent:"center", zIndex:999 },
  modal:{ background:"#fff", borderRadius:20, padding:"36px 32px", maxWidth:380, width:"90%", textAlign:"center", boxShadow:"0 24px 64px #0004" },
  modalIcon:{ fontSize:40, marginBottom:16 },
  modalTitle:{ fontSize:20, fontWeight:800, color:"#0f172a", margin:"0 0 10px" },
  modalMsg:{ fontSize:14, color:"#64748b", lineHeight:1.6, marginBottom:24 },
  modalBtns:{ display:"flex", gap:12, justifyContent:"center" },
};

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: #f1f5f9; }
  .tableRow:hover { background: #f8fafc !important; }
  input:focus { border-color: #6366f1 !important; box-shadow: 0 0 0 3px #6366f120; background: #fff !important; }
  button:active { transform: scale(0.97); }
  @keyframes slideUp { from { transform: translateY(20px); opacity:0 } to { transform: translateY(0); opacity:1 } }
  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 3px; }
`;
