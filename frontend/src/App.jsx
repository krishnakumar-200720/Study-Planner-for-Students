import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Calendar,
  Users,
  BookOpen,
  Bell,
  Clock,
  Sparkles,
  LogOut,
  Trash2,
  Plus,
  CheckCircle,
  AlertCircle,
  MapPin,
  Activity,
  FileText,
  RefreshCw,
  Sliders,
  UserCheck,
  User,
  Shield,
  ChevronDown
} from 'lucide-react';

const API_BASE = 'http://localhost:8080/api';

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });

  const [currentTab, setCurrentTab] = useState('dashboard');
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  // Sync tab on login
  useEffect(() => {
    if (currentUser) {
      setCurrentTab(currentUser.role === 'ADMIN' ? 'dashboard' : 'schedule');
      fetchNotifications();
    } else {
      setCurrentTab('dashboard');
    }
  }, [currentUser]);

  // Periodically fetch notifications (Simulate Real-Time updates)
  useEffect(() => {
    if (!currentUser) return;
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 10000);
    return () => clearInterval(interval);
  }, [currentUser]);

  const fetchNotifications = async () => {
    if (!currentUser) return;
    try {
      const res = await fetch(`${API_BASE}/notifications/user/${currentUser.id}`);
      if (res.ok) {
        const data = await res.json();
        setNotifications(data);
      }
    } catch (err) {
      console.error("Failed to fetch notifications:", err);
    }
  };

  const markAllNotificationsRead = async () => {
    if (!currentUser) return;
    try {
      const res = await fetch(`${API_BASE}/notifications/read-all/${currentUser.id}`, {
        method: 'POST'
      });
      if (res.ok) {
        fetchNotifications();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    setCurrentUser(null);
  };

  if (!currentUser) {
    return <LoginPage onLoginSuccess={(user) => {
      localStorage.setItem('user', JSON.stringify(user));
      setCurrentUser(user);
    }} />;
  }

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="dashboard-container">
      {/* Background Orbs */}
      <div className="ambient-glow-1"></div>
      <div className="ambient-glow-2"></div>

      {/* Sidebar Navigation */}
      <nav className="sidebar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '40px' }}>
          <div style={{
            background: 'linear-gradient(135deg, hsl(var(--primary)) 0%, hsl(var(--accent)) 100%)',
            padding: '8px',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 15px hsl(var(--primary) / 40%)'
          }}>
            <Sparkles size={22} color="white" />
          </div>
          <span style={{ fontWeight: 800, fontSize: '1.2rem', letterSpacing: '-0.5px' }}>
            Scheduler<span style={{ color: 'hsl(var(--accent))' }}>.</span>
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
          {currentUser.role === 'ADMIN' && (
            <>
              <SidebarLink active={currentTab === 'dashboard'} icon={<Activity size={18} />} label="Overview" onClick={() => setCurrentTab('dashboard')} />
              <SidebarLink active={currentTab === 'classrooms'} icon={<MapPin size={18} />} label="Classrooms" onClick={() => setCurrentTab('classrooms')} />
              <SidebarLink active={currentTab === 'subjects'} icon={<BookOpen size={18} />} label="Subjects" onClick={() => setCurrentTab('subjects')} />
              <SidebarLink active={currentTab === 'sections'} icon={<Users size={18} />} label="Sections" onClick={() => setCurrentTab('sections')} />
              <SidebarLink active={currentTab === 'users'} icon={<UserCheck size={18} />} label="Users" onClick={() => setCurrentTab('users')} />
              <SidebarLink active={currentTab === 'offerings'} icon={<FileText size={18} />} label="Course Offerings" onClick={() => setCurrentTab('offerings')} />
              <SidebarLink active={currentTab === 'timetable'} icon={<Calendar size={18} />} label="Schedule Engine" onClick={() => setCurrentTab('timetable')} />
            </>
          )}

          {currentUser.role === 'FACULTY' && (
            <>
              <SidebarLink active={currentTab === 'schedule'} icon={<Calendar size={18} />} label="My Schedule" onClick={() => setCurrentTab('schedule')} />
              <SidebarLink active={currentTab === 'broadcast'} icon={<Bell size={18} />} label="Broadcast Alert" onClick={() => setCurrentTab('broadcast')} />
            </>
          )}

          {currentUser.role === 'STUDENT' && (
            <>
              <SidebarLink active={currentTab === 'schedule'} icon={<Calendar size={18} />} label="My Timetable" onClick={() => setCurrentTab('schedule')} />
              <SidebarLink active={currentTab === 'dashboard'} icon={<Activity size={18} />} label="Dashboard Stats" onClick={() => setCurrentTab('dashboard')} />
            </>
          )}
        </div>

        <div style={{ borderTop: '1px solid rgba(var(--border-glass))', paddingTop: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              background: 'hsl(var(--secondary))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid rgba(var(--border-glass))'
            }}>
              <User size={18} color="hsl(var(--text-muted))" />
            </div>
            <div style={{ overflow: 'hidden' }}>
              <div style={{ fontWeight: 600, fontSize: '0.9rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{currentUser.name}</div>
              <div style={{ fontSize: '0.75rem', color: 'hsl(var(--text-muted))', textTransform: 'capitalize' }}>{currentUser.role.toLowerCase()}</div>
            </div>
          </div>

          <button className="btn-secondary" onClick={handleLogout} style={{ width: '100%', gap: '8px', padding: '10px' }}>
            <LogOut size={16} />
            Sign Out
          </button>
        </div>
      </nav>

      {/* Main Content Pane */}
      <main className="main-content">
        {/* Top Header */}
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
          <div>
            <h1 className="gradient-text" style={{ fontSize: '1.8rem', fontWeight: 800, letterSpacing: '-0.5px' }}>
              {currentTab.charAt(0).toUpperCase() + currentTab.slice(1)} Dashboard
            </h1>
            <p style={{ fontSize: '0.85rem', color: 'hsl(var(--text-muted))' }}>
              Academic Year 2026-27 &bull; Smart Timetable Scheduler
            </p>
          </div>

          {/* Top Bar Actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', position: 'relative' }}>
            {/* Notification Bell */}
            <button
              className="glass-panel"
              onClick={() => {
                setShowNotifications(!showNotifications);
                if (!showNotifications) markAllNotificationsRead();
              }}
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                position: 'relative',
                border: '1px solid rgba(var(--border-glass))',
                background: 'rgba(var(--bg-glass))'
              }}
            >
              <Bell size={20} color={unreadCount > 0 ? 'hsl(var(--accent))' : 'hsl(var(--text-muted))'} />
              {unreadCount > 0 && (
                <div style={{
                  position: 'absolute',
                  top: '-2px',
                  right: '-2px',
                  background: 'hsl(var(--accent))',
                  color: '#000',
                  fontSize: '0.65rem',
                  fontWeight: 800,
                  width: '18px',
                  height: '18px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  {unreadCount}
                </div>
              )}
            </button>

            {/* Notification Dropdown Box */}
            {showNotifications && (
              <div className="glass-panel" style={{
                position: 'absolute',
                top: '55px',
                right: 0,
                width: '320px',
                maxHeight: '400px',
                overflowY: 'auto',
                zIndex: 1000,
                padding: '16px',
                borderRadius: 'var(--radius-lg)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>Updates Feed</span>
                  <span style={{ fontSize: '0.75rem', color: 'hsl(var(--text-muted))' }}>Real-time</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {notifications.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '20px 0', fontSize: '0.8rem', color: 'hsl(var(--text-muted))' }}>
                      No notifications yet.
                    </div>
                  ) : (
                    notifications.map(n => (
                      <div key={n.id} style={{
                        background: 'hsl(var(--secondary) / 25%)',
                        padding: '10px',
                        borderRadius: 'var(--radius-sm)',
                        borderLeft: `3px solid ${n.isRead ? 'transparent' : 'hsl(var(--accent))'}`
                      }}>
                        <div style={{ fontSize: '0.8rem', lineHeight: '1.4' }}>{n.message}</div>
                        <div style={{ fontSize: '0.65rem', color: 'hsl(var(--text-muted))', marginTop: '4px' }}>
                          {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Tab Router Panels */}
        <div className="animate-slide-up">
          {currentUser.role === 'ADMIN' && (
            <>
              {currentTab === 'dashboard' && <AdminOverview />}
              {currentTab === 'classrooms' && <AdminClassrooms />}
              {currentTab === 'subjects' && <AdminSubjects />}
              {currentTab === 'sections' && <AdminSections />}
              {currentTab === 'users' && <AdminUsers />}
              {currentTab === 'offerings' && <AdminOfferings />}
              {currentTab === 'timetable' && <AdminTimetable />}
            </>
          )}

          {currentUser.role === 'FACULTY' && (
            <>
              {currentTab === 'schedule' && <FacultySchedule userId={currentUser.id} />}
              {currentTab === 'broadcast' && <FacultyBroadcast userId={currentUser.id} name={currentUser.name} />}
            </>
          )}

          {currentUser.role === 'STUDENT' && (
            <>
              {currentTab === 'schedule' && <StudentSchedule userId={currentUser.id} />}
              {currentTab === 'dashboard' && <StudentDashboardStats user={currentUser} />}
            </>
          )}
        </div>
      </main>
    </div>
  );
}

// Helper Link Item Component
function SidebarLink({ icon, label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        width: '100%',
        padding: '12px 16px',
        background: active ? 'hsl(var(--primary) / 12%)' : 'transparent',
        border: '1px solid',
        borderColor: active ? 'hsl(var(--primary) / 20%)' : 'transparent',
        borderRadius: 'var(--radius-md)',
        color: active ? 'white' : 'hsl(var(--text-muted))',
        fontWeight: active ? 600 : 500,
        fontSize: '0.9rem',
        cursor: 'pointer',
        textAlign: 'left',
        transition: 'all 0.2s ease'
      }}
      className={!active ? 'glass-panel-hover' : ''}
    >
      <div style={{ color: active ? 'hsl(var(--primary))' : 'inherit' }}>{icon}</div>
      {label}
    </button>
  );
}

// -------------------------------------------------------------
// LOGIN PORTAL PAGE
// -------------------------------------------------------------
function LoginPage({ onLoginSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (res.ok) {
        onLoginSuccess(data);
      } else {
        setError(data.message || 'Login failed. Please verify credentials.');
      }
    } catch (err) {
      setError('Could not connect to backend server. Ensure Spring Boot is running.');
    } finally {
      setLoading(false);
    }
  };

  const autofill = (u, p) => {
    setUsername(u);
    setPassword(p);
  };

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      padding: '20px',
      position: 'relative'
    }}>
      <div className="ambient-glow-1"></div>
      <div className="ambient-glow-2"></div>

      <div className="glass-panel" style={{ width: '100%', maxWidth: '420px', padding: '40px' }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{
            background: 'linear-gradient(135deg, hsl(var(--primary)) 0%, hsl(var(--accent)) 100%)',
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '16px',
            boxShadow: '0 0 20px hsl(var(--primary) / 30%)'
          }}>
            <Sparkles size={24} color="white" />
          </div>
          <h2 className="gradient-text" style={{ fontSize: '1.6rem', fontWeight: 800, letterSpacing: '-0.5px' }}>
            Classroom Scheduler
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'hsl(var(--text-muted))', marginTop: '4px' }}>
            Enter credentials to access your dashboard
          </p>
        </div>

        {error && (
          <div className="glass-panel" style={{
            background: 'hsl(var(--destructive) / 8%)',
            borderColor: 'hsl(var(--destructive) / 20%)',
            padding: '12px 16px',
            borderRadius: 'var(--radius-md)',
            marginBottom: '20px',
            display: 'flex',
            gap: '10px',
            alignItems: 'center',
            color: 'hsl(var(--destructive))',
            fontSize: '0.85rem'
          }}>
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label className="form-label">Username</label>
            <input
              type="text"
              className="form-input"
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder="e.g. admin"
              required
            />
          </div>

          <div>
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-input"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <button className="btn-primary" type="submit" style={{ marginTop: '10px' }} disabled={loading}>
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        <div style={{ marginTop: '30px', borderTop: '1px solid rgba(var(--border-glass))', paddingTop: '20px' }}>
          <div style={{ fontSize: '0.75rem', color: 'hsl(var(--text-muted))', fontWeight: 600, marginBottom: '10px', textAlign: 'center' }}>
            QUICK ACCESS ACCOUNTS
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center' }}>
            <button className="badge badge-primary" onClick={() => autofill('admin', 'admin123')} style={{ cursor: 'pointer' }}>Admin</button>
            <button className="badge badge-accent" onClick={() => autofill('prof_john', 'john123')} style={{ cursor: 'pointer' }}>Faculty (CS)</button>
            <button className="badge badge-success" onClick={() => autofill('alice', 'alice123')} style={{ cursor: 'pointer' }}>Student (CS-A)</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// ADMIN COMPONENTS
// -------------------------------------------------------------
function AdminOverview() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetch(`${API_BASE}/admin/stats`)
      .then(res => res.json())
      .then(data => setStats(data))
      .catch(err => console.error(err));
  }, []);

  if (!stats) return <div style={{ textAlign: 'center', padding: '40px' }}><RefreshCw className="animate-spin" /> Fetching stats...</div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div className="grid-cols-4">
        <StatsCard icon={<MapPin size={22} color="hsl(var(--primary))" />} value={stats.classrooms} label="Classrooms Allocated" />
        <StatsCard icon={<BookOpen size={22} color="hsl(var(--accent))" />} value={stats.subjects} label="Subjects Registered" />
        <StatsCard icon={<Users size={22} color="#10b981" />} value={stats.faculty} label="Active Faculty" />
        <StatsCard icon={<UserCheck size={22} color="#f59e0b" />} value={stats.students} label="Enrolled Students" />
      </div>

      <div className="glass-panel" style={{ padding: '24px' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '16px' }}>Schedule Summary Status</h3>
        <div style={{ display: 'flex', gap: '24px', alignItems: 'center' }}>
          <div style={{
            width: '100px',
            height: '100px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, hsl(var(--primary)) 0%, hsl(var(--accent)) 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
            boxShadow: '0 0 20px hsl(var(--primary) / 30%)'
          }}>
            <span style={{ fontSize: '1.8rem', fontWeight: 800, color: 'white', lineHeight: 1 }}>{stats.scheduledSlots}</span>
            <span style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.7)', fontWeight: 600 }}>CLASSES</span>
          </div>
          <div>
            <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>Conflict-Free Scheduling Active</div>
            <p style={{ fontSize: '0.85rem', color: 'hsl(var(--text-muted))', maxWidth: '600px', marginTop: '4px' }}>
              The constraint-satisfaction engine checks 5 days & 6 daily periods. It allocates rooms based on capacity, schedules faculty without overlaps, and keeps student cohorts conflict-free.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatsCard({ icon, value, label }) {
  return (
    <div className="glass-panel" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '20px' }}>
      <div style={{
        background: 'hsl(var(--secondary) / 40%)',
        padding: '12px',
        borderRadius: '12px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        border: '1px solid rgba(var(--border-glass))'
      }}>{icon}</div>
      <div>
        <div style={{ fontSize: '1.8rem', fontWeight: 800, lineHeight: 1.1 }}>{value}</div>
        <div style={{ fontSize: '0.8rem', color: 'hsl(var(--text-muted))', marginTop: '4px', fontWeight: 500 }}>{label}</div>
      </div>
    </div>
  );
}

// Classroom management subpage
function AdminClassrooms() {
  const [rooms, setRooms] = useState([]);
  const [roomNum, setRoomNum] = useState('');
  const [bld, setBld] = useState('');
  const [cap, setCap] = useState('');
  const [features, setFeatures] = useState('');

  const load = () => {
    fetch(`${API_BASE}/admin/classrooms`)
      .then(res => res.json())
      .then(data => setRooms(data));
  };

  useEffect(load, []);

  const create = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_BASE}/admin/classrooms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ roomNumber: roomNum, building: bld, capacity: parseInt(cap), features })
    });
    if (res.ok) {
      setRoomNum('');
      setBld('');
      setCap('');
      setFeatures('');
      load();
    }
  };

  const remove = async (id) => {
    if (!confirm("Are you sure? Removing this room will clear all its scheduled classes!")) return;
    const res = await fetch(`${API_BASE}/admin/classrooms/${id}`, { method: 'DELETE' });
    if (res.ok) load();
  };

  return (
    <div className="grid-2">
      <div className="glass-panel" style={{ padding: '24px' }}>
        <h3 style={{ marginBottom: '16px', fontWeight: 700 }}>Allocated Classrooms</h3>
        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Room</th>
                <th>Building</th>
                <th>Capacity</th>
                <th>Features</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rooms.map(r => (
                <tr key={r.id}>
                  <td style={{ fontWeight: 700 }}>{r.roomNumber}</td>
                  <td>{r.building}</td>
                  <td><span className="badge badge-accent">{r.capacity} seats</span></td>
                  <td style={{ fontSize: '0.8rem', color: 'hsl(var(--text-muted))' }}>{r.features || 'None'}</td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="btn-danger" style={{ padding: '6px 12px' }} onClick={() => remove(r.id)}>
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '24px', height: 'fit-content' }}>
        <h3 style={{ marginBottom: '16px', fontWeight: 700 }}>Register New Room</h3>
        <form onSubmit={create} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div>
            <label className="form-label">Room Number</label>
            <input type="text" className="form-input" value={roomNum} onChange={e => setRoomNum(e.target.value)} placeholder="e.g. Room 103" required />
          </div>
          <div>
            <label className="form-label">Building / Block</label>
            <input type="text" className="form-input" value={bld} onChange={e => setBld(e.target.value)} placeholder="e.g. Science Block A" required />
          </div>
          <div>
            <label className="form-label">Capacity (Students)</label>
            <input type="number" className="form-input" value={cap} onChange={e => setCap(e.target.value)} placeholder="e.g. 50" required />
          </div>
          <div>
            <label className="form-label">Amenities / Special Features</label>
            <input type="text" className="form-input" value={features} onChange={e => setFeatures(e.target.value)} placeholder="e.g. Projector, AC, Lab PCs" />
          </div>
          <button className="btn-primary" type="submit" style={{ marginTop: '10px' }}>
            <Plus size={16} /> Create Classroom
          </button>
        </form>
      </div>
    </div>
  );
}

// Subject management subpage
function AdminSubjects() {
  const [subjects, setSubjects] = useState([]);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [dept, setDept] = useState('');
  const [credits, setCredits] = useState('');

  const load = () => {
    fetch(`${API_BASE}/admin/subjects`)
      .then(res => res.json())
      .then(data => setSubjects(data));
  };

  useEffect(load, []);

  const create = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_BASE}/admin/subjects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, name, department: dept, credits: parseInt(credits) })
    });
    if (res.ok) {
      setCode('');
      setName('');
      setDept('');
      setCredits('');
      load();
    }
  };

  const remove = async (id) => {
    if (!confirm("Are you sure?")) return;
    const res = await fetch(`${API_BASE}/admin/subjects/${id}`, { method: 'DELETE' });
    if (res.ok) load();
  };

  return (
    <div className="grid-2">
      <div className="glass-panel" style={{ padding: '24px' }}>
        <h3 style={{ marginBottom: '16px', fontWeight: 700 }}>Curriculum Subjects</h3>
        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Subject Name</th>
                <th>Department</th>
                <th>Credits</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {subjects.map(s => (
                <tr key={s.id}>
                  <td style={{ fontWeight: 700, color: 'hsl(var(--accent))' }}>{s.code}</td>
                  <td>{s.name}</td>
                  <td>{s.department}</td>
                  <td><span className="badge badge-primary">{s.credits} Credits</span></td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="btn-danger" style={{ padding: '6px 12px' }} onClick={() => remove(s.id)}>
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '24px', height: 'fit-content' }}>
        <h3 style={{ marginBottom: '16px', fontWeight: 700 }}>Add Subject</h3>
        <form onSubmit={create} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div>
            <label className="form-label">Subject Code</label>
            <input type="text" className="form-input" value={code} onChange={e => setCode(e.target.value)} placeholder="e.g. CS202" required />
          </div>
          <div>
            <label className="form-label">Subject Name</label>
            <input type="text" className="form-input" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Database Management Systems" required />
          </div>
          <div>
            <label className="form-label">Department</label>
            <input type="text" className="form-input" value={dept} onChange={e => setDept(e.target.value)} placeholder="e.g. Computer Science" required />
          </div>
          <div>
            <label className="form-label">Credit Hours (Weekly periods)</label>
            <input type="number" className="form-input" value={credits} onChange={e => setCredits(e.target.value)} placeholder="e.g. 3" min="1" max="5" required />
          </div>
          <button className="btn-primary" type="submit" style={{ marginTop: '10px' }}>
            <Plus size={16} /> Create Subject
          </button>
        </form>
      </div>
    </div>
  );
}

// Section management subpage
function AdminSections() {
  const [sections, setSections] = useState([]);
  const [name, setName] = useState('');
  const [size, setSize] = useState('');
  const [dept, setDept] = useState('');

  const load = () => {
    fetch(`${API_BASE}/admin/sections`)
      .then(res => res.json())
      .then(data => setSections(data));
  };

  useEffect(load, []);

  const create = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_BASE}/admin/sections`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, studentCount: parseInt(size), department: dept })
    });
    if (res.ok) {
      setName('');
      setSize('');
      setDept('');
      load();
    }
  };

  const remove = async (id) => {
    if (!confirm("Are you sure?")) return;
    const res = await fetch(`${API_BASE}/admin/sections/${id}`, { method: 'DELETE' });
    if (res.ok) load();
  };

  return (
    <div className="grid-2">
      <div className="glass-panel" style={{ padding: '24px' }}>
        <h3 style={{ marginBottom: '16px', fontWeight: 700 }}>Student Sections</h3>
        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Section ID</th>
                <th>Department</th>
                <th>Student Count</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sections.map(s => (
                <tr key={s.id}>
                  <td style={{ fontWeight: 700 }}>{s.name}</td>
                  <td>{s.department}</td>
                  <td><span className="badge badge-success">{s.studentCount} Students</span></td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="btn-danger" style={{ padding: '6px 12px' }} onClick={() => remove(s.id)}>
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '24px', height: 'fit-content' }}>
        <h3 style={{ marginBottom: '16px', fontWeight: 700 }}>Create Section</h3>
        <form onSubmit={create} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div>
            <label className="form-label">Section Name</label>
            <input type="text" className="form-input" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. CS-C" required />
          </div>
          <div>
            <label className="form-label">Department</label>
            <input type="text" className="form-input" value={dept} onChange={e => setDept(e.target.value)} placeholder="e.g. Computer Science" required />
          </div>
          <div>
            <label className="form-label">Student Capacity</label>
            <input type="number" className="form-input" value={size} onChange={e => setSize(e.target.value)} placeholder="e.g. 40" required />
          </div>
          <button className="btn-primary" type="submit" style={{ marginTop: '10px' }}>
            <Plus size={16} /> Create Section
          </button>
        </form>
      </div>
    </div>
  );
}

// User management subpage (handles profile links)
function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [sections, setSections] = useState([]);
  const [un, setUn] = useState('');
  const [pw, setPw] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('STUDENT');
  const [email, setEmail] = useState('');

  // Student specific
  const [roll, setRoll] = useState('');
  const [secId, setSecId] = useState('');
  const [gpa, setGpa] = useState('4.0');
  const [attendance, setAttendance] = useState('100');

  // Faculty specific
  const [dept, setDept] = useState('');
  const [spec, setSpec] = useState('');

  const load = () => {
    fetch(`${API_BASE}/admin/users`).then(res => res.json()).then(data => setUsers(data));
    fetch(`${API_BASE}/admin/sections`).then(res => res.json()).then(data => {
      setSections(data);
      if (data.length > 0 && !secId) setSecId(data[0].id);
    });
  };

  useEffect(load, []);

  const create = async (e) => {
    e.preventDefault();
    const payload = {
      username: un, password: pw, name, role, email,
      rollNumber: roll, sectionId: secId, gpa: parseFloat(gpa), attendance: parseFloat(attendance),
      department: dept, specialization: spec
    };

    const res = await fetch(`${API_BASE}/admin/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (res.ok) {
      setUn(''); setPw(''); setName(''); setEmail(''); setRoll(''); setDept(''); setSpec('');
      load();
    } else {
      const err = await res.json();
      alert(err.message || "Failed to create user");
    }
  };

  const remove = async (id) => {
    if (!confirm("Are you sure? Removing faculty or student accounts will clean all corresponding teaching profiles.")) return;
    const res = await fetch(`${API_BASE}/admin/users/${id}`, { method: 'DELETE' });
    if (res.ok) load();
  };

  return (
    <div className="grid-2">
      <div className="glass-panel" style={{ padding: '24px' }}>
        <h3 style={{ marginBottom: '16px', fontWeight: 700 }}>System Users</h3>
        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Username</th>
                <th>Name</th>
                <th>Role</th>
                <th>Email</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td style={{ fontWeight: 700 }}>{u.username}</td>
                  <td>{u.name}</td>
                  <td>
                    <span className={`badge ${
                      u.role === 'ADMIN' ? 'badge-primary' : u.role === 'FACULTY' ? 'badge-accent' : 'badge-success'
                    }`}>{u.role}</span>
                  </td>
                  <td style={{ fontSize: '0.8rem', color: 'hsl(var(--text-muted))' }}>{u.email}</td>
                  <td style={{ textAlign: 'right' }}>
                    {u.username !== 'admin' && (
                      <button className="btn-danger" style={{ padding: '6px 12px' }} onClick={() => remove(u.id)}>
                        <Trash2 size={14} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '24px', height: 'fit-content' }}>
        <h3 style={{ marginBottom: '16px', fontWeight: 700 }}>Create User Account</h3>
        <form onSubmit={create} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div>
            <label className="form-label">Role</label>
            <select className="form-input" value={role} onChange={e => setRole(e.target.value)}>
              <option value="STUDENT">Student</option>
              <option value="FACULTY">Faculty / Teacher</option>
              <option value="ADMIN">Administrator</option>
            </select>
          </div>
          <div>
            <label className="form-label">Full Name</label>
            <input type="text" className="form-input" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. John Doe" required />
          </div>
          <div>
            <label className="form-label">Username</label>
            <input type="text" className="form-input" value={un} onChange={e => setUn(e.target.value)} placeholder="e.g. john_doe" required />
          </div>
          <div>
            <label className="form-label">Password</label>
            <input type="password" className="form-input" value={pw} onChange={e => setPw(e.target.value)} placeholder="e.g. password123" required />
          </div>
          <div>
            <label className="form-label">Email Address</label>
            <input type="email" className="form-input" value={email} onChange={e => setEmail(e.target.value)} placeholder="e.g. john@university.edu" required />
          </div>

          {role === 'STUDENT' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', borderLeft: '3px solid hsl(var(--primary))', paddingLeft: '12px', marginTop: '8px' }}>
              <div>
                <label className="form-label">Roll Number</label>
                <input type="text" className="form-input" value={roll} onChange={e => setRoll(e.target.value)} placeholder="e.g. Roll-2026-05" required />
              </div>
              <div>
                <label className="form-label">Class Section</label>
                <select className="form-input" value={secId} onChange={e => setSecId(e.target.value)} required>
                  {sections.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <div style={{ flex: 1 }}>
                  <label className="form-label">Initial GPA</label>
                  <input type="number" step="0.01" className="form-input" value={gpa} onChange={e => setGpa(e.target.value)} />
                </div>
                <div style={{ flex: 1 }}>
                  <label className="form-label">Attendance (%)</label>
                  <input type="number" step="0.1" className="form-input" value={attendance} onChange={e => setAttendance(e.target.value)} />
                </div>
              </div>
            </div>
          )}

          {role === 'FACULTY' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', borderLeft: '3px solid hsl(var(--accent))', paddingLeft: '12px', marginTop: '8px' }}>
              <div>
                <label className="form-label">Department</label>
                <input type="text" className="form-input" value={dept} onChange={e => setDept(e.target.value)} placeholder="e.g. Computer Science" required />
              </div>
              <div>
                <label className="form-label">Specialization Area</label>
                <input type="text" className="form-input" value={spec} onChange={e => setSpec(e.target.value)} placeholder="e.g. Artificial Intelligence" />
              </div>
            </div>
          )}

          <button className="btn-primary" type="submit" style={{ marginTop: '10px' }}>
            <Plus size={16} /> Register User
          </button>
        </form>
      </div>
    </div>
  );
}

// Course Offerings assignment page
function AdminOfferings() {
  const [offerings, setOfferings] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [sections, setSections] = useState([]);

  const [subId, setSubId] = useState('');
  const [facId, setFacId] = useState('');
  const [secId, setSecId] = useState('');

  const load = () => {
    fetch(`${API_BASE}/admin/offerings`).then(res => res.json()).then(data => setOfferings(data));
    fetch(`${API_BASE}/admin/subjects`).then(res => res.json()).then(data => {
      setSubjects(data);
      if (data.length > 0 && !subId) setSubId(data[0].id);
    });
    fetch(`${API_BASE}/admin/users`).then(res => res.json()).then(data => {
      const teachers = data.filter(u => u.role === 'FACULTY');
      setFaculty(teachers);
      if (teachers.length > 0 && !facId) setFacId(teachers[0].id);
    });
    fetch(`${API_BASE}/admin/sections`).then(res => res.json()).then(data => {
      setSections(data);
      if (data.length > 0 && !secId) setSecId(data[0].id);
    });
  };

  useEffect(load, []);

  const create = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_BASE}/admin/offerings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subjectId: subId, facultyId: facId, sectionId: secId })
    });
    if (res.ok) {
      load();
    }
  };

  const remove = async (id) => {
    if (!confirm("Are you sure?")) return;
    const res = await fetch(`${API_BASE}/admin/offerings/${id}`, { method: 'DELETE' });
    if (res.ok) load();
  };

  return (
    <div className="grid-2">
      <div className="glass-panel" style={{ padding: '24px' }}>
        <h3 style={{ marginBottom: '16px', fontWeight: 700 }}>Course Assignments</h3>
        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Subject</th>
                <th>Instructor</th>
                <th>Class Cohort</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {offerings.map(o => (
                <tr key={o.id}>
                  <td>
                    <div style={{ fontWeight: 700 }}>{o.subject.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'hsl(var(--accent))' }}>{o.subject.code} &bull; {o.subject.credits} Credits</div>
                  </td>
                  <td>{o.faculty.name}</td>
                  <td><span className="badge badge-success">{o.section.name}</span></td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="btn-danger" style={{ padding: '6px 12px' }} onClick={() => remove(o.id)}>
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '24px', height: 'fit-content' }}>
        <h3 style={{ marginBottom: '16px', fontWeight: 700 }}>Assign Subject to Teacher</h3>
        <form onSubmit={create} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div>
            <label className="form-label">Subject</label>
            <select className="form-input" value={subId} onChange={e => setSubId(e.target.value)} required>
              {subjects.map(s => <option key={s.id} value={s.id}>{s.code} - {s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label">Faculty Member</label>
            <select className="form-input" value={facId} onChange={e => setFacId(e.target.value)} required>
              {faculty.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label">Student Cohort / Section</label>
            <select className="form-input" value={secId} onChange={e => setSecId(e.target.value)} required>
              {sections.map(s => <option key={s.id} value={s.id}>{s.name} ({s.studentCount} students)</option>)}
            </select>
          </div>
          <button className="btn-primary" type="submit" style={{ marginTop: '10px' }}>
            <Plus size={16} /> Link Course Offering
          </button>
        </form>
      </div>
    </div>
  );
}

// Automatic scheduling execution panel & conflict list
function AdminTimetable() {
  const [entries, setEntries] = useState([]);
  const [offerings, setOfferings] = useState([]);
  const [classrooms, setClassrooms] = useState([]);
  
  // Manual scheduler state
  const [coId, setCoId] = useState('');
  const [crId, setCrId] = useState('');
  const [day, setDay] = useState('MONDAY');
  const [slot, setSlot] = useState('1');

  // Generator result
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const load = () => {
    fetch(`${API_BASE}/timetable`).then(res => res.json()).then(data => setEntries(data));
    fetch(`${API_BASE}/admin/offerings`).then(res => res.json()).then(data => {
      setOfferings(data);
      if (data.length > 0 && !coId) setCoId(data[0].id);
    });
    fetch(`${API_BASE}/admin/classrooms`).then(res => res.json()).then(data => {
      setClassrooms(data);
      if (data.length > 0 && !crId) setCrId(data[0].id);
    });
  };

  useEffect(load, []);

  const handleGenerate = async () => {
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch(`${API_BASE}/timetable/generate`, { method: 'POST' });
      const data = await res.json();
      setResult(data);
      load();
    } catch (err) {
      alert("Failed to auto-schedule.");
    } finally {
      setLoading(false);
    }
  };

  const handleManual = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_BASE}/timetable/manual`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ courseOfferingId: coId, classroomId: crId, dayOfWeek: day, timeSlot: parseInt(slot) })
    });
    const data = await res.json();
    if (res.ok) {
      load();
    } else {
      if (data.conflicts) {
        alert("Scheduling Conflict Detected:\n" + Object.values(data.conflicts).join("\n"));
      } else {
        alert(data.message || "Manual placement failed.");
      }
    }
  };

  const removeEntry = async (id) => {
    if (!confirm("Are you sure?")) return;
    const res = await fetch(`${API_BASE}/timetable/${id}`, { method: 'DELETE' });
    if (res.ok) load();
  };

  return (
    <div className="grid-2">
      {/* Active schedule table */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ fontWeight: 700 }}>Current Schedule Blocks</h3>
          <button className="btn-accent" onClick={handleGenerate} disabled={loading} style={{ gap: '6px' }}>
            <Sparkles size={16} /> {loading ? 'Running constraints...' : 'Run Auto-Scheduler'}
          </button>
        </div>

        {/* Generate result alert */}
        {result && (
          <div className="glass-panel animate-fade-in" style={{
            background: 'hsl(var(--primary) / 8%)',
            borderColor: 'hsl(var(--primary) / 20%)',
            padding: '16px',
            borderRadius: 'var(--radius-md)',
            marginBottom: '20px'
          }}>
            <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'white', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CheckCircle size={18} color="#22d3ee" />
              Auto-Scheduling Completed!
            </div>
            <div style={{ fontSize: '0.85rem', color: 'hsl(var(--text-muted))', marginTop: '4px' }}>
              Successfully scheduled <strong style={{ color: 'white' }}>{result.scheduledCount}</strong> periods.
              {result.unscheduledCount > 0 && (
                <span> Failed to place <strong style={{ color: 'hsl(var(--destructive))' }}>{result.unscheduledCount}</strong> periods due to constraints.</span>
              )}
            </div>
            {result.unscheduledLogs && result.unscheduledLogs.length > 0 && (
              <div style={{ marginTop: '10px', maxHeight: '120px', overflowY: 'auto', background: 'rgba(0,0,0,0.2)', padding: '10px', borderRadius: '6px', fontSize: '0.75rem', color: '#f87171', fontFamily: 'monospace' }}>
                {result.unscheduledLogs.map((log, i) => <div key={i}>{log}</div>)}
              </div>
            )}
          </div>
        )}

        <div className="table-container" style={{ maxHeight: '500px', overflowY: 'auto' }}>
          <table className="custom-table">
            <thead>
              <tr>
                <th>Period / Time</th>
                <th>Subject</th>
                <th>Instructor</th>
                <th>Section</th>
                <th>Classroom</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {entries.map(e => (
                <tr key={e.id}>
                  <td>
                    <div style={{ fontWeight: 700 }}>{e.dayOfWeek}</div>
                    <div style={{ fontSize: '0.75rem', color: 'hsl(var(--text-muted))' }}>Slot {e.timeSlot}</div>
                  </td>
                  <td>{e.courseOffering.subject.name}</td>
                  <td>{e.courseOffering.faculty.name}</td>
                  <td><span className="badge badge-success">{e.courseOffering.section.name}</span></td>
                  <td><span className="badge badge-primary">{e.classroom.roomNumber}</span></td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="btn-danger" style={{ padding: '6px 12px' }} onClick={() => removeEntry(e.id)}>
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
              {entries.length === 0 && (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', color: 'hsl(var(--text-muted))', padding: '30px' }}>
                    Timetable is currently empty. Click 'Run Auto-Scheduler' to generate slots automatically.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Manual reservation card */}
      <div className="glass-panel" style={{ padding: '24px', height: 'fit-content' }}>
        <h3 style={{ marginBottom: '16px', fontWeight: 700 }}>Manual Period Overrides</h3>
        <form onSubmit={handleManual} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div>
            <label className="form-label">Course Offering</label>
            <select className="form-input" value={coId} onChange={e => setCoId(e.target.value)} required>
              {offerings.map(o => <option key={o.id} value={o.id}>{o.subject.name} - {o.faculty.name} ({o.section.name})</option>)}
            </select>
          </div>
          <div>
            <label className="form-label">Classroom Location</label>
            <select className="form-input" value={crId} onChange={e => setCrId(e.target.value)} required>
              {classrooms.map(c => <option key={c.id} value={c.id}>{c.roomNumber} (Cap: {c.capacity})</option>)}
            </select>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <div style={{ flex: 1 }}>
              <label className="form-label">Day of Week</label>
              <select className="form-input" value={day} onChange={e => setDay(e.target.value)}>
                <option value="MONDAY">Monday</option>
                <option value="TUESDAY">Tuesday</option>
                <option value="WEDNESDAY">Wednesday</option>
                <option value="THURSDAY">Thursday</option>
                <option value="FRIDAY">Friday</option>
              </select>
            </div>
            <div style={{ flex: 1 }}>
              <label className="form-label">Time Slot</label>
              <select className="form-input" value={slot} onChange={e => setSlot(e.target.value)}>
                <option value="1">Slot 1 (09:00 - 10:00)</option>
                <option value="2">Slot 2 (10:00 - 11:00)</option>
                <option value="3">Slot 3 (11:00 - 12:00)</option>
                <option value="4">Slot 4 (13:00 - 14:00)</option>
                <option value="5">Slot 5 (14:00 - 15:00)</option>
                <option value="6">Slot 6 (15:00 - 16:00)</option>
              </select>
            </div>
          </div>
          <button className="btn-primary" type="submit" style={{ marginTop: '10px' }}>
            <Plus size={16} /> Place Class Period
          </button>
        </form>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// FACULTY COMPONENTS
// -------------------------------------------------------------
function FacultySchedule({ userId }) {
  const [entries, setEntries] = useState([]);

  useEffect(() => {
    fetch(`${API_BASE}/timetable/faculty/${userId}`)
      .then(res => res.json())
      .then(data => setEntries(data));
  }, [userId]);

  return (
    <div className="glass-panel" style={{ padding: '24px' }}>
      <h3 style={{ marginBottom: '16px', fontWeight: 700 }}>My Weekly Teaching Schedule</h3>
      <TimetableGrid items={entries} type="faculty" />
    </div>
  );
}

function FacultyBroadcast({ userId, name }) {
  const [msg, setMsg] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_BASE}/notifications/broadcast`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: `Announcement from ${name}: ${msg}` })
    });
    if (res.ok) {
      setMsg('');
      setSent(true);
      setTimeout(() => setSent(false), 3000);
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '24px', maxWidth: '600px' }}>
      <h3 style={{ marginBottom: '10px', fontWeight: 700 }}>Broadcast Announcement</h3>
      <p style={{ fontSize: '0.85rem', color: 'hsl(var(--text-muted))', marginBottom: '20px' }}>
        Notify all students and colleagues instantly of schedule overrides, subject reviews, or lecture cancellations.
      </p>

      {sent && (
        <div className="glass-panel" style={{
          background: 'hsl(var(--success) / 10%)',
          borderColor: 'hsl(var(--success) / 30%)',
          padding: '12px 16px',
          color: '#4ade80',
          fontSize: '0.85rem',
          borderRadius: 'var(--radius-md)',
          marginBottom: '16px',
          display: 'flex',
          gap: '8px',
          alignItems: 'center'
        }}>
          <CheckCircle size={16} />
          Broadcast alert pushed to real-time update hubs!
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div>
          <label className="form-label">Alert Message</label>
          <textarea
            className="form-input"
            rows="4"
            value={msg}
            onChange={e => setMsg(e.target.value)}
            placeholder="e.g. The Data Structures lecture today at 2 PM is postponed to tomorrow."
            required
            style={{ resize: 'none' }}
          />
        </div>
        <button className="btn-primary" type="submit">
          Push Notification Alert
        </button>
      </form>
    </div>
  );
}

// -------------------------------------------------------------
// STUDENT COMPONENTS
// -------------------------------------------------------------
function StudentSchedule({ userId }) {
  const [entries, setEntries] = useState([]);

  useEffect(() => {
    fetch(`${API_BASE}/timetable/student/${userId}`)
      .then(res => res.json())
      .then(data => setEntries(data))
      .catch(err => console.error(err));
  }, [userId]);

  return (
    <div className="glass-panel" style={{ padding: '24px' }}>
      <h3 style={{ marginBottom: '16px', fontWeight: 700 }}>Class Section Timetable</h3>
      <TimetableGrid items={entries} type="student" />
    </div>
  );
}

function StudentDashboardStats({ user }) {
  const [entries, setEntries] = useState([]);
  
  // Interactive mock time controls for testing Live Class view
  const [mockDay, setMockDay] = useState('MONDAY');
  const [mockSlot, setMockSlot] = useState(1);

  useEffect(() => {
    fetch(`${API_BASE}/timetable/student/${user.id}`)
      .then(res => res.json())
      .then(data => setEntries(data))
      .catch(err => console.error(err));
  }, [user.id]);

  // Find class scheduled at the chosen mock day & slot
  const currentClass = entries.find(e => e.dayOfWeek === mockDay && e.timeSlot === mockSlot);
  const nextClass = entries.find(e => e.dayOfWeek === mockDay && e.timeSlot === (mockSlot + 1));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Top statistics panel */}
      <div className="grid-cols-4">
        <StatsCard icon={<Clock size={22} color="hsl(var(--accent))" />} value={`${user.attendance}%`} label="My Attendance" />
        <StatsCard icon={<Sparkles size={22} color="hsl(var(--primary))" />} value={user.gpa} label="Cumulative GPA" />
        <StatsCard icon={<Users size={22} color="#10b981" />} value={user.sectionName} label="My Section cohort" />
        <StatsCard icon={<BookOpen size={22} color="#f59e0b" />} value={user.rollNumber} label="Student Roll ID" />
      </div>

      <div className="grid-2">
        {/* Live lecture panel */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3 style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Clock size={20} color="hsl(var(--accent))" /> Live Class Status
            </h3>
            {/* Mock switcher */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.05)', padding: '4px 10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <span style={{ fontSize: '0.75rem', color: 'hsl(var(--text-muted))' }}>Simulation Time:</span>
              <select className="form-input" value={mockDay} onChange={e => setMockDay(e.target.value)} style={{ padding: '2px 8px', fontSize: '0.75rem', background: '#000', width: 'auto' }}>
                <option value="MONDAY">Mon</option>
                <option value="TUESDAY">Tue</option>
                <option value="WEDNESDAY">Wed</option>
                <option value="THURSDAY">Thu</option>
                <option value="FRIDAY">Fri</option>
              </select>
              <select className="form-input" value={mockSlot} onChange={e => setMockSlot(parseInt(e.target.value))} style={{ padding: '2px 8px', fontSize: '0.75rem', background: '#000', width: 'auto' }}>
                <option value="1">Slot 1 (9am)</option>
                <option value="2">Slot 2 (10am)</option>
                <option value="3">Slot 3 (11am)</option>
                <option value="4">Slot 4 (1pm)</option>
                <option value="5">Slot 5 (2pm)</option>
                <option value="6">Slot 6 (3pm)</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Active session card */}
            <div style={{
              background: currentClass ? 'linear-gradient(135deg, hsl(var(--primary) / 15%) 0%, hsl(var(--secondary) / 50%) 100%)' : 'hsl(var(--secondary) / 20%)',
              padding: '20px',
              borderRadius: 'var(--radius-lg)',
              border: `1px solid ${currentClass ? 'hsl(var(--primary) / 30%)' : 'rgba(var(--border-glass))'}`
            }}>
              <div style={{ fontSize: '0.75rem', color: 'hsl(var(--accent))', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>
                HAPPENING NOW
              </div>
              {currentClass ? (
                <div>
                  <h4 style={{ fontSize: '1.2rem', fontWeight: 800 }}>{currentClass.courseOffering.subject.name}</h4>
                  <p style={{ fontSize: '0.85rem', color: 'hsl(var(--text-muted))', marginTop: '4px' }}>
                    Taught by <strong style={{ color: 'white' }}>{currentClass.courseOffering.faculty.name}</strong> &bull; Location: <strong style={{ color: 'hsl(var(--accent))' }}>{currentClass.classroom.roomNumber}</strong>
                  </p>
                </div>
              ) : (
                <div>
                  <h4 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'hsl(var(--text-muted))' }}>No class scheduled right now</h4>
                  <p style={{ fontSize: '0.85rem', color: 'hsl(var(--text-dark))', marginTop: '4px' }}>Free study period.</p>
                </div>
              )}
            </div>

            {/* Next session card */}
            <div style={{
              background: 'hsl(var(--secondary) / 25%)',
              padding: '16px',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid rgba(var(--border-glass))'
            }}>
              <div style={{ fontSize: '0.75rem', color: 'hsl(var(--text-muted))', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }}>
                UP NEXT
              </div>
              {nextClass ? (
                <div>
                  <h4 style={{ fontSize: '1rem', fontWeight: 700 }}>{nextClass.courseOffering.subject.name}</h4>
                  <p style={{ fontSize: '0.8rem', color: 'hsl(var(--text-muted))', marginTop: '2px' }}>
                    Instructor: {nextClass.courseOffering.faculty.name} &bull; Room: {nextClass.classroom.roomNumber} (Slot {nextClass.timeSlot})
                  </p>
                </div>
              ) : (
                <div style={{ fontSize: '0.85rem', color: 'hsl(var(--text-muted))' }}>
                  No more lectures scheduled for the day.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Info card */}
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', justifyItems: 'center', justifyContent: 'center' }}>
          <h3 style={{ fontWeight: 700, marginBottom: '12px' }}>Academic Hub</h3>
          <p style={{ fontSize: '0.85rem', color: 'hsl(var(--text-muted))', lineHeight: '1.6' }}>
            Welcome to your personalized portal. Track live class updates, download handouts, check section allocations, and ensure optimal class attendance. All schedules are automatically synced with administrative modifications.
          </p>
          <div style={{ marginTop: '20px', display: 'flex', gap: '8px' }}>
            <span className="badge badge-primary">CS Dept</span>
            <span className="badge badge-accent">Vite React client</span>
            <span className="badge badge-success">SQL Compatibility</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// TIMETABLE CALENDAR GRID COMPONENT
// -------------------------------------------------------------
function TimetableGrid({ items, type }) {
  const days = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'];
  const slots = [
    { num: 1, label: '9:00 - 10:00' },
    { num: 2, label: '10:00 - 11:00' },
    { num: 3, label: '11:00 - 12:00' },
    { num: 4, label: '13:00 - 14:00' },
    { num: 5, label: '14:00 - 15:00' },
    { num: 6, label: '15:00 - 16:00' }
  ];

  return (
    <div style={{ overflowX: 'auto' }}>
      <div style={{ minWidth: '900px' }}>
        <div className="timetable-grid">
          {/* Top Header Corner */}
          <div className="timetable-header-cell" style={{ visibility: 'hidden' }}>Day</div>
          {slots.map(s => (
            <div key={s.num} className="timetable-header-cell">
              <div style={{ fontSize: '0.8rem', color: 'hsl(var(--text-muted))' }}>Slot {s.num}</div>
              <div style={{ fontSize: '0.9rem', color: 'white', marginTop: '2px' }}>{s.label}</div>
            </div>
          ))}

          {/* Grid rows by day */}
          {days.map(day => (
            <React.Fragment key={day}>
              {/* Day column label */}
              <div className="timetable-day-label" style={{ textTransform: 'capitalize', color: 'hsl(var(--text-muted))', fontSize: '0.9rem' }}>
                {day.toLowerCase()}
              </div>

              {/* Slot cards */}
              {slots.map(s => {
                const match = items.find(item => item.dayOfWeek === day && item.timeSlot === s.num);
                return (
                  <div key={s.num} className={`timetable-cell ${match ? 'has-class' : ''}`}>
                    {match ? (
                      <>
                        <div>
                          <div style={{ fontWeight: 800, fontSize: '0.85rem', lineHeight: '1.2' }} className="primary-gradient-text">
                            {match.courseOffering.subject.name}
                          </div>
                          <div style={{ fontSize: '0.7rem', color: 'hsl(var(--text-muted))', marginTop: '4px' }}>
                            {type === 'student' ? `Instructor: ${match.courseOffering.faculty.name}` : `Section: ${match.courseOffering.section.name}`}
                          </div>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px' }}>
                          <span className="badge badge-accent" style={{ padding: '2px 6px', fontSize: '0.65rem' }}>
                            {match.classroom.roomNumber}
                          </span>
                          <span style={{ fontSize: '0.65rem', color: 'hsl(var(--text-dark))' }}>
                            {match.courseOffering.subject.code}
                          </span>
                        </div>
                      </>
                    ) : (
                      <span style={{ fontSize: '0.75rem', color: 'hsl(var(--text-dark))', margin: 'auto' }}>Free</span>
                    )}
                  </div>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}
