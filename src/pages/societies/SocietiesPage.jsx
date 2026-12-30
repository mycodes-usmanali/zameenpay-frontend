import { useCallback, useEffect, useState } from 'react';
import { societiesApi } from '../../api/domainApi';
import StatusBadge from '../../components/ui/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { formatError, unwrapList } from '../../utils/formatters';

export default function SocietiesPage() {
  const { activeSocietyId, refreshProfile } = useAuth();
  const [society, setSociety] = useState(null);
  const [mySocieties, setMySocieties] = useState([]);
  const [phases, setPhases] = useState([]);
  const [members, setMembers] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [tab, setTab] = useState('profile');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const [socForm, setSocForm] = useState({});
  const [logoFile, setLogoFile] = useState(null);
  const [newSocForm, setNewSocForm] = useState({ name: '', city: '', contact_email: '', contact_phone: '' });
  const [phaseForm, setPhaseForm] = useState({ name: '', code: '', description: '' });
  const [memberForm, setMemberForm] = useState({ email: '', full_name: '', phone: '', role: 'ACCOUNTANT_STAFF', password: '' });
  const [inviteForm, setInviteForm] = useState({ email: '', role: 'ACCOUNTANT_STAFF' });
  const [createdToken, setCreatedToken] = useState('');

  const loadAll = useCallback(async () => {
    if (!activeSocietyId) return;
    setErr('');
    try {
      const [cur, mine, ph, mem, inv, logs] = await Promise.all([
        societiesApi.getCurrent(),
        societiesApi.listMine(),
        societiesApi.listPhases(),
        societiesApi.listMembers(),
        societiesApi.listInvitations(),
        societiesApi.listAuditLogs(),
      ]);
      setSociety(cur);
      setSocForm({
        name: cur.name || '',
        city: cur.city || '',
        registration_number: cur.registration_number || '',
        address: cur.address || '',
        contact_email: cur.contact_email || '',
        contact_phone: cur.contact_phone || '',
        allow_buyer_self_registration: Boolean(cur.allow_buyer_self_registration),
        due_soon_days: cur.due_soon_days ?? 7,
        late_surcharge_grace_days: cur.late_surcharge_grace_days ?? 5,
        late_surcharge_rate_percent: cur.late_surcharge_rate_percent ?? '2.00',
      });
      setMySocieties(unwrapList(mine));
      setPhases(unwrapList(ph));
      setMembers(unwrapList(mem));
      setInvitations(unwrapList(inv));
      setAuditLogs(unwrapList(logs));
    } catch (e) {
      setErr(formatError(e));
    }
  }, [activeSocietyId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleUpdateSociety = async (e) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    try {
      const fd = new FormData();
      Object.entries(socForm).forEach(([k, v]) => fd.append(k, String(v)));
      if (logoFile) fd.append('logo', logoFile);
      await societiesApi.updateCurrent(fd, true);
      await refreshProfile();
      await loadAll();
      setLogoFile(null);
      setMsg('Society settings saved.');
    } catch (e2) {
      setErr(formatError(e2));
    }
  };

  const handleCreateSociety = async (e) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    try {
      await societiesApi.create(newSocForm);
      setNewSocForm({ name: '', city: '', contact_email: '', contact_phone: '' });
      await refreshProfile();
      await loadAll();
      setMsg('New society created and added to your memberships.');
    } catch (e2) {
      setErr(formatError(e2));
    }
  };

  const handleCreatePhase = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      await societiesApi.createPhase(phaseForm);
      setPhaseForm({ name: '', code: '', description: '' });
      await loadAll();
      setMsg('Project phase created.');
    } catch (e2) {
      setErr(formatError(e2));
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      await societiesApi.createMember(memberForm);
      setMemberForm({ email: '', full_name: '', phone: '', role: 'ACCOUNTANT_STAFF', password: '' });
      await loadAll();
      setMsg('Member added to active society.');
    } catch (e2) {
      setErr(formatError(e2));
    }
  };

  const handleSendInvite = async (e) => {
    e.preventDefault();
    setErr('');
    setCreatedToken('');
    try {
      const res = await societiesApi.createInvitation(inviteForm);
      setCreatedToken(res.invite_token || '');
      setInviteForm({ email: '', role: 'ACCOUNTANT_STAFF' });
      await loadAll();
      setMsg('Invitation created.');
    } catch (e2) {
      setErr(formatError(e2));
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
        {[
          ['profile', 'Society Profile & Policy'],
          ['phases', 'Phases'],
          ['members', 'Staff & Members'],
          ['invitations', 'Invitations'],
          ['societies', 'All My Societies'],
          ['audit', 'Audit Logs'],
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            className={`zp-btn ${tab === key ? 'zp-btn-primary' : 'zp-btn-outline'}`}
            onClick={() => setTab(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {err ? <div className="zp-alert zp-alert--error">{err}</div> : null}
      {msg ? <div className="zp-alert zp-alert--success">{msg}</div> : null}

      {tab === 'profile' && society ? (
        <section className="zp-card">
          <div className="zp-card-header">
            <h3 className="zp-card-title">Society Profile &amp; Surcharge Settings</h3>
            <StatusBadge status={society.is_active ? 'ACTIVE' : 'CANCELLED'} label={society.is_active ? 'Active' : 'Inactive'} />
          </div>
          <form onSubmit={handleUpdateSociety} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="zp-form-grid">
              <div className="zp-field">
                <label className="zp-label">Society Name</label>
                <input className="zp-input" required value={socForm.name} onChange={(e) => setSocForm({ ...socForm, name: e.target.value })} />
              </div>
              <div className="zp-field">
                <label className="zp-label">City</label>
                <input className="zp-input" required value={socForm.city} onChange={(e) => setSocForm({ ...socForm, city: e.target.value })} />
              </div>
              <div className="zp-field">
                <label className="zp-label">Registration Number</label>
                <input className="zp-input" value={socForm.registration_number} onChange={(e) => setSocForm({ ...socForm, registration_number: e.target.value })} />
              </div>
              <div className="zp-field">
                <label className="zp-label">Contact Phone</label>
                <input className="zp-input" value={socForm.contact_phone} onChange={(e) => setSocForm({ ...socForm, contact_phone: e.target.value })} />
              </div>
              <div className="zp-field">
                <label className="zp-label">Contact Email</label>
                <input type="email" className="zp-input" value={socForm.contact_email} onChange={(e) => setSocForm({ ...socForm, contact_email: e.target.value })} />
              </div>
              <div className="zp-field">
                <label className="zp-label">Society Logo (JPG/PNG/WEBP)</label>
                <input type="file" accept="image/*" className="zp-input" onChange={(e) => setLogoFile(e.target.files?.[0] || null)} />
              </div>
              <div className="zp-field">
                <label className="zp-label">Due-Soon Lead Days</label>
                <input type="number" min={0} className="zp-input" value={socForm.due_soon_days} onChange={(e) => setSocForm({ ...socForm, due_soon_days: e.target.value })} />
              </div>
              <div className="zp-field">
                <label className="zp-label">Late Grace Period Days</label>
                <input type="number" min={0} className="zp-input" value={socForm.late_surcharge_grace_days} onChange={(e) => setSocForm({ ...socForm, late_surcharge_grace_days: e.target.value })} />
              </div>
              <div className="zp-field">
                <label className="zp-label">Late Surcharge Rate (%)</label>
                <input type="number" step="0.01" min={0} className="zp-input" value={socForm.late_surcharge_rate_percent} onChange={(e) => setSocForm({ ...socForm, late_surcharge_rate_percent: e.target.value })} />
              </div>
              <div className="zp-field">
                <label className="zp-label">Public Buyer Self-Registration</label>
                <select className="zp-select" value={String(socForm.allow_buyer_self_registration)} onChange={(e) => setSocForm({ ...socForm, allow_buyer_self_registration: e.target.value === 'true' })}>
                  <option value="false">Disabled (Invite/Admin Only)</option>
                  <option value="true">Enabled for Plot Buyers</option>
                </select>
              </div>
            </div>
            <div className="zp-field">
              <label className="zp-label">Address</label>
              <textarea className="zp-textarea" value={socForm.address} onChange={(e) => setSocForm({ ...socForm, address: e.target.value })} />
            </div>
            <div>
              <button type="submit" className="zp-btn zp-btn-primary">Save Society Settings</button>
            </div>
          </form>
        </section>
      ) : null}

      {tab === 'phases' ? (
        <div className="zp-grid-2">
          <section className="zp-card">
            <h3 className="zp-card-title" style={{ marginBottom: '1rem' }}>Create Project Phase</h3>
            <form onSubmit={handleCreatePhase} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div className="zp-field">
                <label className="zp-label">Phase Name</label>
                <input required className="zp-input" value={phaseForm.name} onChange={(e) => setPhaseForm({ ...phaseForm, name: e.target.value })} placeholder="Phase 1 - Executive" />
              </div>
              <div className="zp-field">
                <label className="zp-label">Code</label>
                <input required className="zp-input" value={phaseForm.code} onChange={(e) => setPhaseForm({ ...phaseForm, code: e.target.value })} placeholder="P1-EX" />
              </div>
              <button type="submit" className="zp-btn zp-btn-success">Add Phase</button>
            </form>
          </section>
          <section className="zp-card">
            <h3 className="zp-card-title" style={{ marginBottom: '1rem' }}>Existing Phases</h3>
            <div className="zp-table-wrap">
              <table className="zp-table" style={{ minWidth: 360 }}>
                <thead><tr><th>Code</th><th>Name</th><th>Action</th></tr></thead>
                <tbody>
                  {phases.map((p) => (
                    <tr key={p.id}>
                      <td className="zp-mono">{p.code}</td>
                      <td>{p.name}</td>
                      <td>
                        <button type="button" className="zp-btn zp-btn-outline" onClick={() => societiesApi.deletePhase(p.id).then(loadAll)}>
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      ) : null}

      {tab === 'members' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <section className="zp-card">
            <h3 className="zp-card-title" style={{ marginBottom: '1rem' }}>Add Staff / Member Directly</h3>
            <form onSubmit={handleAddMember} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div className="zp-form-grid">
                <input required type="email" placeholder="Email" className="zp-input" value={memberForm.email} onChange={(e) => setMemberForm({ ...memberForm, email: e.target.value })} />
                <input placeholder="Full Name (for new user)" className="zp-input" value={memberForm.full_name} onChange={(e) => setMemberForm({ ...memberForm, full_name: e.target.value })} />
                <input placeholder="Phone (+923001234567)" className="zp-input" value={memberForm.phone} onChange={(e) => setMemberForm({ ...memberForm, phone: e.target.value })} />
                <select className="zp-select" value={memberForm.role} onChange={(e) => setMemberForm({ ...memberForm, role: e.target.value })}>
                  <option value="ACCOUNTANT_STAFF">Accountant/Staff</option>
                  <option value="ADMIN_OWNER">Admin/Owner</option>
                  <option value="PLOT_BUYER">Plot Buyer</option>
                </select>
                <input type="password" placeholder="Initial Password (for new user)" className="zp-input" value={memberForm.password} onChange={(e) => setMemberForm({ ...memberForm, password: e.target.value })} />
              </div>
              <div><button type="submit" className="zp-btn zp-btn-primary">Create / Attach Member</button></div>
            </form>
          </section>

          <section className="zp-card">
            <h3 className="zp-card-title" style={{ marginBottom: '1rem' }}>Society Memberships</h3>
            <div className="zp-table-wrap">
              <table className="zp-table">
                <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {members.map((m) => (
                    <tr key={m.id}>
                      <td>{m.user_name}</td>
                      <td>{m.user_email}</td>
                      <td>
                        <select
                          className="zp-select"
                          value={m.role}
                          onChange={(e) => societiesApi.updateMember(m.id, { role: e.target.value }).then(loadAll).catch((er) => setErr(formatError(er)))}
                        >
                          <option value="ADMIN_OWNER">Admin/Owner</option>
                          <option value="ACCOUNTANT_STAFF">Accountant/Staff</option>
                          <option value="PLOT_BUYER">Plot Buyer</option>
                        </select>
                      </td>
                      <td><StatusBadge status={m.is_active ? 'ACTIVE' : 'CANCELLED'} label={m.is_active ? 'Active' : 'Inactive'} /></td>
                      <td>
                        <button
                          type="button"
                          className="zp-btn zp-btn-outline"
                          onClick={() => societiesApi.updateMember(m.id, { is_active: !m.is_active }).then(loadAll).catch((er) => setErr(formatError(er)))}
                        >
                          {m.is_active ? 'Deactivate' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      ) : null}

      {tab === 'invitations' ? (
        <div className="zp-grid-2">
          <section className="zp-card">
            <h3 className="zp-card-title" style={{ marginBottom: '1rem' }}>Issue Authorized Invitation</h3>
            <form onSubmit={handleSendInvite} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <input required type="email" placeholder="Invitee Email" className="zp-input" value={inviteForm.email} onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })} />
              <select className="zp-select" value={inviteForm.role} onChange={(e) => setInviteForm({ ...inviteForm, role: e.target.value })}>
                <option value="ACCOUNTANT_STAFF">Accountant/Staff</option>
                <option value="ADMIN_OWNER">Admin/Owner</option>
                <option value="PLOT_BUYER">Plot Buyer</option>
              </select>
              <button type="submit" className="zp-btn zp-btn-success">Generate Invite Token</button>
            </form>
            {createdToken ? (
              <div className="zp-alert zp-alert--info" style={{ marginTop: '1rem', wordBreak: 'break-all' }}>
                <strong>One-Time Invite Token:</strong> <span className="zp-mono">{createdToken}</span>
              </div>
            ) : null}
          </section>

          <section className="zp-card">
            <h3 className="zp-card-title" style={{ marginBottom: '1rem' }}>Invitation History</h3>
            <div className="zp-table-wrap">
              <table className="zp-table" style={{ minWidth: 420 }}>
                <thead><tr><th>Email</th><th>Role</th><th>Status</th><th>Action</th></tr></thead>
                <tbody>
                  {invitations.map((inv) => (
                    <tr key={inv.id}>
                      <td>{inv.email}</td>
                      <td>{inv.role_label}</td>
                      <td>
                        <StatusBadge
                          status={inv.accepted_at ? 'APPROVED' : inv.is_pending ? 'PENDING' : 'REJECTED'}
                          label={inv.accepted_at ? 'Accepted' : inv.is_pending ? 'Pending' : 'Expired'}
                        />
                      </td>
                      <td>
                        {inv.is_pending ? (
                          <button type="button" className="zp-btn zp-btn-outline" onClick={() => societiesApi.revokeInvitation(inv.id).then(loadAll)}>
                            Revoke
                          </button>
                        ) : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      ) : null}

      {tab === 'societies' ? (
        <div className="zp-grid-2">
          <section className="zp-card">
            <h3 className="zp-card-title" style={{ marginBottom: '1rem' }}>Launch Additional Housing Society</h3>
            <form onSubmit={handleCreateSociety} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <input required placeholder="Society Name" className="zp-input" value={newSocForm.name} onChange={(e) => setNewSocForm({ ...newSocForm, name: e.target.value })} />
              <input required placeholder="City" className="zp-input" value={newSocForm.city} onChange={(e) => setNewSocForm({ ...newSocForm, city: e.target.value })} />
              <input type="email" placeholder="Contact Email" className="zp-input" value={newSocForm.contact_email} onChange={(e) => setNewSocForm({ ...newSocForm, contact_email: e.target.value })} />
              <input placeholder="Contact Phone" className="zp-input" value={newSocForm.contact_phone} onChange={(e) => setNewSocForm({ ...newSocForm, contact_phone: e.target.value })} />
              <button type="submit" className="zp-btn zp-btn-primary">Create Society</button>
            </form>
          </section>
          <section className="zp-card">
            <h3 className="zp-card-title" style={{ marginBottom: '1rem' }}>My Societies</h3>
            <div className="zp-table-wrap">
              <table className="zp-table" style={{ minWidth: 380 }}>
                <thead><tr><th>Name</th><th>City</th><th>My Role</th><th>Action</th></tr></thead>
                <tbody>
                  {mySocieties.map((s) => (
                    <tr key={s.id}>
                      <td>{s.name}</td>
                      <td>{s.city}</td>
                      <td>{s.my_role_label}</td>
                      <td>
                        <button type="button" className="zp-btn zp-btn-outline" onClick={() => societiesApi.setDefault(s.id).then(refreshProfile).then(loadAll)}>
                          {s.is_default ? 'Default' : 'Set Default'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      ) : null}

      {tab === 'audit' ? (
        <section className="zp-card">
          <h3 className="zp-card-title" style={{ marginBottom: '1rem' }}>Security &amp; Financial Audit Trail</h3>
          <div className="zp-table-wrap">
            <table className="zp-table">
              <thead><tr><th>Timestamp</th><th>Action</th><th>Actor</th><th>Summary</th></tr></thead>
              <tbody>
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td>{new Date(log.created_at).toLocaleString()}</td>
                    <td className="zp-mono">{log.action}</td>
                    <td>{log.actor_email || 'System'}</td>
                    <td>{log.summary}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </div>
  );
}
