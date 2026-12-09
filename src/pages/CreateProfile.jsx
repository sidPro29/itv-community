import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  UserPlus,
  Upload,
  Plus,
  Trash2,
  X,
  CheckCircle2,
  AlertTriangle,
  Award,
  Camera
} from 'lucide-react';

export default function CreateProfile() {
  const { currentUser, API_URL } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = Boolean(id);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [category, setCategory] = useState('entrepreneur');
  const [location, setLocation] = useState('');
  const [bio, setBio] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [isAdvisor, setIsAdvisor] = useState(true);

  const [workExperience, setWorkExperience] = useState([]);
  const [education, setEducation] = useState([]);
  const [skills, setSkills] = useState([]);
  const [skillInput, setSkillInput] = useState('');
  const [businessDetails, setBusinessDetails] = useState({ companyName: '', designation: '', website: '' });

  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [loadingExisting, setLoadingExisting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isEditMode || currentUser?.role !== 'superAdmin') return;
    const loadProfile = async () => {
      setLoadingExisting(true);
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_URL}/community/members/${id}`, {
          headers: { 'x-auth-token': token }
        });
        if (!res.ok) throw new Error('Failed to load profile details');
        const data = await res.json();
        setFullName(data.fullName || '');
        setEmail(data.email || '');
        setMobile(data.mobile || '');
        setCategory(data.category || data.verificationBadge || 'entrepreneur');
        setLocation(data.location || '');
        setBio(data.bio || '');
        setAvatarUrl(data.avatarUrl || '');
        setCoverUrl(data.coverUrl || '');
        setLinkedinUrl(data.linkedinUrl || '');
        setWorkExperience(Array.isArray(data.workExperience) ? data.workExperience : []);
        setEducation(Array.isArray(data.education) ? data.education : []);
        setSkills(Array.isArray(data.skills) ? data.skills : []);
        setBusinessDetails(data.businessDetails || { companyName: '', designation: '', website: '' });
        setIsAdvisor(data.isAdvisor !== false);
      } catch (err) {
        setErrorMsg(err.message);
      } finally {
        setLoadingExisting(false);
      }
    };
    loadProfile();
  }, [id, isEditMode, currentUser?.role, API_URL]);

  if (currentUser?.role !== 'superAdmin') {
    return (
      <div style={{ maxWidth: '600px', margin: '80px auto', padding: '0 20px', textAlign: 'center' }}>
        <div className="glass-panel" style={{ padding: '40px', borderRadius: '24px' }}>
          <AlertTriangle size={42} color="#ff4d4d" style={{ margin: '0 auto 12px auto', display: 'block' }} />
          <h3>SuperAdmin Access Required</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '8px' }}>
            Only SuperAdmins can create VIP & Advisory Board profiles.
          </p>
        </div>
      </div>
    );
  }

  const uploadFileToServer = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const token = localStorage.getItem('token');
    const res = await fetch(`${API_URL}/upload`, {
      method: 'POST',
      headers: { 'x-auth-token': token },
      body: formData
    });
    if (!res.ok) throw new Error('Upload failed');
    const data = await res.json();
    const baseUrl = API_URL.replace(/\/api$/, '');
    return data.url.startsWith('http') ? data.url : `${baseUrl}${data.url}`;
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const url = await uploadFileToServer(file);
      setAvatarUrl(url);
    } catch (err) {
      setErrorMsg('Avatar upload error: ' + err.message);
    } finally {
      setUploadingAvatar(false);
      e.target.value = '';
    }
  };

  const handleCoverUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadingCover(true);
    try {
      const url = await uploadFileToServer(file);
      setCoverUrl(url);
    } catch (err) {
      setErrorMsg('Cover upload error: ' + err.message);
    } finally {
      setUploadingCover(false);
      e.target.value = '';
    }
  };

  const addSkill = () => {
    if (skillInput.trim() && !skills.includes(skillInput.trim())) {
      setSkills([...skills, skillInput.trim()]);
      setSkillInput('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const token = localStorage.getItem('token');
      const endpoint = isEditMode
        ? `${API_URL}/community/admin/update-profile/${id}`
        : `${API_URL}/community/admin/create-profile`;
      const res = await fetch(endpoint, {
        method: isEditMode ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': token
        },
        body: JSON.stringify({
          fullName,
          email,
          mobile,
          category,
          location,
          bio,
          avatarUrl,
          coverUrl,
          linkedinUrl,
          workExperience,
          education,
          skills,
          businessDetails,
          isAdvisor
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.msg || (isEditMode ? 'Failed to update profile' : 'Failed to create profile'));

      if (isEditMode) {
        setSuccessMsg(`Profile for "${fullName}" updated successfully!`);
      } else {
        setSuccessMsg(`Profile for "${fullName}" created and published successfully!`);
        setFullName('');
        setEmail('');
        setMobile('');
        setLocation('');
        setBio('');
        setAvatarUrl('');
        setCoverUrl('');
        setLinkedinUrl('');
        setWorkExperience([]);
        setEducation([]);
        setSkills([]);
        setBusinessDetails({ companyName: '', designation: '', website: '' });
      }
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: '900px', margin: '40px auto 80px auto', padding: '0 24px' }}>
      <div className="glass-panel" style={{ padding: '32px', borderRadius: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '24px' }}>
          <div>
            <span className="badge-category badge-entrepreneur" style={{ marginBottom: '8px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <Award size={14} /> SuperAdmin Tool
            </span>
            <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem', fontWeight: 800, margin: 0 }}>
              {isEditMode ? 'Edit Advisor / VIP Profile' : 'Create Advisor / VIP Profile'}
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '6px' }}>
              {isEditMode
                ? 'Update profile details, photo, bio, experience, and Advisory Board visibility.'
                : 'Create profiles on behalf of distinguished space figures. Published profiles appear in Directory & Advisory Board.'}
            </p>
          </div>
          <button type="button" className="btn-secondary" onClick={() => navigate('/advisors')}>
            View Advisory Board
          </button>
        </div>

        {successMsg && (
          <div style={{ background: 'rgba(56, 239, 125, 0.14)', border: '1px solid #38ef7d', color: '#38ef7d', padding: '14px 18px', borderRadius: '12px', marginBottom: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><CheckCircle2 size={18} /> {successMsg}</span>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button type="button" className="btn-secondary" style={{ padding: '6px 12px', fontSize: '0.82rem' }} onClick={() => navigate('/advisors')}>Go to Advisors</button>
              <button type="button" className="btn-secondary" style={{ padding: '6px 12px', fontSize: '0.82rem' }} onClick={() => navigate('/members')}>Go to Directory</button>
            </div>
          </div>
        )}

        {errorMsg && (
          <div style={{ background: 'rgba(255, 77, 77, 0.14)', border: '1px solid #ff4d4d', color: '#ff6b6b', padding: '14px 18px', borderRadius: '12px', marginBottom: '20px' }}>
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Photo & Cover */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', padding: '18px', borderRadius: '16px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-glass)' }}>
            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '8px' }}>
                <Camera size={14} style={{ display: 'inline', marginRight: 6 }} /> Profile Photo
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: avatarUrl ? `url(${avatarUrl}) center/cover` : 'linear-gradient(135deg, #00f2fe, #7928ca)', border: '2px solid rgba(0,242,254,0.4)' }} />
                <label className="btn-secondary" style={{ padding: '8px 14px', fontSize: '0.85rem', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <Upload size={14} /> {uploadingAvatar ? 'Uploading...' : 'Upload Photo'}
                  <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleAvatarUpload} disabled={uploadingAvatar} />
                </label>
              </div>
            </div>
            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '8px' }}>Cover Banner (Optional)</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '90px', height: '48px', borderRadius: '10px', background: coverUrl ? `url(${coverUrl}) center/cover` : 'rgba(255,255,255,0.06)', border: '1px solid var(--border-glass)' }} />
                <label className="btn-secondary" style={{ padding: '8px 14px', fontSize: '0.85rem', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <Upload size={14} /> {uploadingCover ? 'Uploading...' : 'Upload Banner'}
                  <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleCoverUpload} disabled={uploadingCover} />
                </label>
              </div>
            </div>
          </div>

          {/* Basic Details */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label>Full Name *</label>
              <input type="text" required className="form-input" placeholder="e.g. Scott J. Kelly" value={fullName} onChange={(e) => setFullName(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Community Plan & Verified Badge (Granted Free)</label>
              <select className="form-select" value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="enthusiast">Space Enthusiast (Verified + Plan Active) 🚀</option>
                <option value="professional">Space Professional (Verified + Plan Active) 🧑‍🚀</option>
                <option value="entrepreneur">Space Entrepreneur (Verified + Plan Active) 💼</option>
              </select>
            </div>
            <div className="form-group">
              <label>Email (Optional — leave blank if none)</label>
              <input type="email" className="form-input" placeholder="advisor@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Mobile Number (Optional)</label>
              <input type="text" className="form-input" placeholder="+1 555..." value={mobile} onChange={(e) => setMobile(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Location</label>
              <input type="text" className="form-input" placeholder="e.g. Houston, TX, USA" value={location} onChange={(e) => setLocation(e.target.value)} />
            </div>
            <div className="form-group">
              <label>LinkedIn / Profile Link</label>
              <input type="text" className="form-input" placeholder="https://linkedin.com/in/..." value={linkedinUrl} onChange={(e) => setLinkedinUrl(e.target.value)} />
            </div>
          </div>

          <div className="form-group">
            <label>Bio / Advisory Summary</label>
            <textarea className="form-textarea" rows={3} placeholder="Short biography, achievements, and role..." value={bio} onChange={(e) => setBio(e.target.value)} />
          </div>

          {/* Company / Affiliation */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label>Organization / Company</label>
              <input type="text" className="form-input" placeholder="e.g. NASA / SpaceX" value={businessDetails.companyName} onChange={(e) => setBusinessDetails({ ...businessDetails, companyName: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Title / Designation</label>
              <input type="text" className="form-input" placeholder="e.g. Retired Astronaut / Advisor" value={businessDetails.designation} onChange={(e) => setBusinessDetails({ ...businessDetails, designation: e.target.value })} />
            </div>
          </div>

          {/* Skills */}
          <div>
            <label style={{ fontSize: '0.88rem', fontWeight: 600, display: 'block', marginBottom: '8px' }}>Expertise / Skills</label>
            <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
              <input type="text" className="form-input" placeholder="e.g. Orbital Mechanics" value={skillInput} onChange={(e) => setSkillInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } }} />
              <button type="button" className="btn-secondary" onClick={addSkill}>Add</button>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {skills.map((s, idx) => (
                <span key={idx} style={{ background: 'rgba(0, 242, 254, 0.12)', border: '1px solid rgba(0, 242, 254, 0.3)', color: '#00f2fe', padding: '4px 12px', borderRadius: '14px', fontSize: '0.82rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  {s} <X size={13} style={{ cursor: 'pointer' }} onClick={() => setSkills(skills.filter(sk => sk !== s))} />
                </span>
              ))}
            </div>
          </div>

          {/* Experience */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <label style={{ fontSize: '0.88rem', fontWeight: 600 }}>Work Experience</label>
              <button type="button" className="btn-secondary" style={{ fontSize: '0.8rem', padding: '5px 12px' }} onClick={() => setWorkExperience([...workExperience, { company: '', role: '', startDate: '', endDate: '' }])}>
                <Plus size={14} /> Add Role
              </button>
            </div>
            {workExperience.map((w, idx) => (
              <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '10px', marginBottom: '10px' }}>
                <input type="text" className="form-input" placeholder="Role / Title" value={w.role} onChange={(e) => { const u = [...workExperience]; u[idx].role = e.target.value; setWorkExperience(u); }} />
                <input type="text" className="form-input" placeholder="Organization" value={w.company} onChange={(e) => { const u = [...workExperience]; u[idx].company = e.target.value; setWorkExperience(u); }} />
                <button type="button" onClick={() => setWorkExperience(workExperience.filter((_, i) => i !== idx))} style={{ background: 'none', border: 'none', color: '#ff4d4d', cursor: 'pointer' }}><Trash2 size={16} /></button>
              </div>
            ))}
          </div>

          {/* Education */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <label style={{ fontSize: '0.88rem', fontWeight: 600 }}>Education</label>
              <button type="button" className="btn-secondary" style={{ fontSize: '0.8rem', padding: '5px 12px' }} onClick={() => setEducation([...education, { degree: '', institution: '' }])}>
                <Plus size={14} /> Add Education
              </button>
            </div>
            {education.map((ed, idx) => (
              <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '10px', marginBottom: '10px' }}>
                <input type="text" className="form-input" placeholder="Degree" value={ed.degree} onChange={(e) => { const u = [...education]; u[idx].degree = e.target.value; setEducation(u); }} />
                <input type="text" className="form-input" placeholder="Institution" value={ed.institution} onChange={(e) => { const u = [...education]; u[idx].institution = e.target.value; setEducation(u); }} />
                <button type="button" onClick={() => setEducation(education.filter((_, i) => i !== idx))} style={{ background: 'none', border: 'none', color: '#ff4d4d', cursor: 'pointer' }}><Trash2 size={16} /></button>
              </div>
            ))}
          </div>

          {/* Advisory Board Checkbox */}
          <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', padding: '12px 16px', borderRadius: '12px', background: 'rgba(0, 242, 254, 0.07)', border: '1px solid rgba(0, 242, 254, 0.25)' }}>
            <input type="checkbox" checked={isAdvisor} onChange={(e) => setIsAdvisor(e.target.checked)} style={{ width: '18px', height: '18px', accentColor: '#00f2fe' }} />
            <span style={{ fontWeight: 700, fontSize: '0.92rem' }}>
              Show on Advisory Board (<code style={{ color: '#00f2fe' }}>/advisors</code>) & Directory
            </span>
          </label>

          <button type="submit" disabled={submitting || loadingExisting} className="btn-primary" style={{ padding: '14px 24px', fontSize: '1rem', fontWeight: 700 }}>
            <UserPlus size={18} /> {submitting ? (isEditMode ? 'Saving Changes...' : 'Creating Profile...') : (isEditMode ? 'Save Profile Changes' : 'Create & Publish Profile')}
          </button>
        </form>
      </div>
    </div>
  );
}
