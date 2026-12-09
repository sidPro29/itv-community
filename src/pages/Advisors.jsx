import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Award,
  Briefcase,
  GraduationCap,
  MapPin,
  ExternalLink,
  Link as LinkIcon,
  Building,
  X,
  Users,
  Sparkles,
  Edit3
} from 'lucide-react';

export default function Advisors() {
  const { currentUser, isSubscribed, API_URL } = useAuth();
  const navigate = useNavigate();

  const [advisors, setAdvisors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAdvisor, setSelectedAdvisor] = useState(null);

  useEffect(() => {
    const fetchAdvisors = async () => {
      try {
        const res = await fetch(`${API_URL}/community/advisors`);
        if (res.ok) {
          const data = await res.json();
          setAdvisors(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error('Error fetching advisors:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAdvisors();
  }, [API_URL]);

  const handleOpenAdvisor = (advisor) => {
    if (currentUser && isSubscribed) {
      navigate(`/members/${advisor._id}`);
    } else {
      setSelectedAdvisor(advisor);
    }
  };

  return (
    <div style={{ maxWidth: '1240px', margin: '40px auto 80px auto', padding: '0 24px' }}>
      {/* Header Banner */}
      <div className="glass-panel" style={{
        padding: '44px 32px',
        borderRadius: '24px',
        marginBottom: '36px',
        textAlign: 'center',
        background: 'linear-gradient(135deg, rgba(0, 122, 255, 0.14) 0%, rgba(121, 40, 202, 0.16) 100%)',
        border: '1px solid rgba(0, 242, 254, 0.25)'
      }}>
        <span className="badge-category badge-entrepreneur" style={{ marginBottom: '12px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
          <Award size={14} /> ITV Space Community Leadership
        </span>
        <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '2.6rem', fontWeight: 800, margin: '8px 0 12px 0' }}>
          Advisory Board
        </h1>
        <p style={{ color: 'var(--text-muted)', maxWidth: '700px', margin: '0 auto', fontSize: '1.02rem', lineHeight: 1.6 }}>
          Meet the distinguished astronauts, aerospace scientists, industry pioneers, and space leaders guiding the Interplanetary Space Community.
        </p>
      </div>

      {/* Advisors Grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '80px 20px', color: 'var(--text-muted)' }}>
          Loading Advisory Board...
        </div>
      ) : advisors.length === 0 ? (
        <div className="glass-panel" style={{ padding: '60px 24px', borderRadius: '24px', textAlign: 'center' }}>
          <Users size={48} style={{ color: 'var(--text-muted)', margin: '0 auto 14px auto', display: 'block', opacity: 0.6 }} />
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '8px' }}>Advisory Board Coming Soon</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            Advisor profiles are being curated by our leadership team.
          </p>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
          gap: '24px'
        }}>
          {advisors.map((advisor) => (
            <div
              key={advisor._id}
              className="glass-panel"
              onClick={() => handleOpenAdvisor(advisor)}
              style={{
                padding: '32px 24px',
                borderRadius: '22px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                cursor: 'pointer',
                borderTop: '3px solid var(--accent-cyan)',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = '0 14px 36px rgba(0, 242, 254, 0.16)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '';
              }}
            >
              {/* Circular Photo */}
              <div style={{
                width: '112px',
                height: '112px',
                borderRadius: '50%',
                background: advisor.avatarUrl
                  ? `url(${advisor.avatarUrl}) center/cover`
                  : 'linear-gradient(135deg, #00f2fe, #7928ca)',
                border: '3px solid rgba(0, 242, 254, 0.45)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '2.4rem',
                fontWeight: 800,
                color: '#fff',
                marginBottom: '18px',
                boxShadow: '0 8px 24px rgba(0, 0, 0, 0.45)'
              }}>
                {!advisor.avatarUrl && (advisor.fullName ? advisor.fullName.charAt(0).toUpperCase() : 'A')}
              </div>

              {/* Name */}
              <h3 style={{
                fontSize: '1.22rem',
                fontWeight: 800,
                color: '#00f2fe',
                marginBottom: '6px',
                textDecoration: 'underline',
                textUnderlineOffset: '4px'
              }}>
                {advisor.fullName}
              </h3>

              {/* Designation / Company if present */}
              {advisor.businessDetails?.designation && (
                <p style={{ fontSize: '0.84rem', fontWeight: 700, color: '#e2e8f0', marginBottom: '6px' }}>
                  {advisor.businessDetails.designation}
                  {advisor.businessDetails.companyName ? ` • ${advisor.businessDetails.companyName}` : ''}
                </p>
              )}

              {advisor.location && (
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '4px', marginBottom: '12px' }}>
                  <MapPin size={12} /> {advisor.location}
                </span>
              )}

              {/* Full Bio */}
              <p style={{
                fontSize: '0.9rem',
                color: '#cbd5e0',
                lineHeight: 1.6,
                whiteSpace: 'pre-line',
                wordBreak: 'break-word',
                margin: '4px 0 18px 0'
              }}>
                {advisor.bio || 'Distinguished Advisor at Interplanetary Space Community.'}
              </p>

              <div style={{
                marginTop: 'auto',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                justifyContent: 'center'
              }}>
                <span style={{
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  color: '#00f2fe',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px'
                }}>
                  <Sparkles size={13} /> View Full Profile
                </span>
                {currentUser?.role === 'superAdmin' && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/edit-profile/${advisor._id}`);
                    }}
                    style={{
                      padding: '5px 12px',
                      borderRadius: '10px',
                      background: 'rgba(0, 242, 254, 0.14)',
                      border: '1px solid rgba(0, 242, 254, 0.35)',
                      color: '#00f2fe',
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    <Edit3 size={12} /> Edit
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Public Advisor Detail Modal (for visitors or unsubscribed users) */}
      {selectedAdvisor && (
        <div
          onClick={() => setSelectedAdvisor(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(2, 4, 12, 0.82)',
            backdropFilter: 'blur(14px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
            zIndex: 9999
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="glass-panel"
            style={{
              maxWidth: '680px',
              width: '100%',
              maxHeight: '88vh',
              overflowY: 'auto',
              borderRadius: '24px',
              padding: '32px',
              position: 'relative'
            }}
          >
            <button
              onClick={() => setSelectedAdvisor(null)}
              style={{
                position: 'absolute',
                top: '18px',
                right: '18px',
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.15)',
                color: '#fff',
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer'
              }}
            >
              <X size={18} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap', marginBottom: '20px' }}>
              <div style={{
                width: '88px',
                height: '88px',
                borderRadius: '50%',
                background: selectedAdvisor.avatarUrl
                  ? `url(${selectedAdvisor.avatarUrl}) center/cover`
                  : 'linear-gradient(135deg, #00f2fe, #7928ca)',
                border: '3px solid rgba(0, 242, 254, 0.45)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '2rem',
                fontWeight: 800,
                color: '#fff',
                flexShrink: 0
              }}>
                {!selectedAdvisor.avatarUrl && (selectedAdvisor.fullName?.charAt(0).toUpperCase() || 'A')}
              </div>
              <div>
                <span className="badge-category badge-entrepreneur" style={{ marginBottom: '6px' }}>
                  ADVISORY BOARD
                </span>
                <h2 style={{ fontSize: '1.6rem', fontWeight: 800, margin: '4px 0' }}>{selectedAdvisor.fullName}</h2>
                {selectedAdvisor.location && (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '5px', margin: 0 }}>
                    <MapPin size={14} /> {selectedAdvisor.location}
                  </p>
                )}
              </div>
            </div>

            {selectedAdvisor.bio && (
              <p style={{ color: '#e2e8f0', fontSize: '0.96rem', lineHeight: 1.65, marginBottom: '20px' }}>
                {selectedAdvisor.bio}
              </p>
            )}

            {selectedAdvisor.businessDetails?.companyName && (
              <div style={{ marginBottom: '18px', padding: '14px', borderRadius: '14px', background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border-glass)' }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Building size={16} color="#ffd700" /> Affiliation
                </h4>
                <p style={{ margin: 0, color: '#cbd5e0', fontSize: '0.9rem' }}>
                  <b>{selectedAdvisor.businessDetails.designation || 'Advisor'}</b> — {selectedAdvisor.businessDetails.companyName}
                </p>
              </div>
            )}

            {selectedAdvisor.workExperience?.length > 0 && (
              <div style={{ marginBottom: '18px' }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Briefcase size={16} color="#00f2fe" /> Experience
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {selectedAdvisor.workExperience.map((w, i) => (
                    <div key={i} style={{ borderLeft: '2px solid #00f2fe', paddingLeft: '12px' }}>
                      <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{w.role}</div>
                      <div style={{ color: '#00f2fe', fontSize: '0.84rem' }}>{w.company}</div>
                      {(w.startDate || w.endDate) && (
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>{w.startDate} - {w.endDate || 'Present'}</div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedAdvisor.education?.length > 0 && (
              <div style={{ marginBottom: '18px' }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <GraduationCap size={16} color="#a78bfa" /> Education
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {selectedAdvisor.education.map((e, i) => (
                    <div key={i} style={{ borderLeft: '2px solid #a78bfa', paddingLeft: '12px' }}>
                      <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{e.degree}</div>
                      <div style={{ color: '#cbd5e0', fontSize: '0.84rem' }}>{e.institution}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedAdvisor.skills?.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '18px' }}>
                {selectedAdvisor.skills.map((s, i) => (
                  <span key={i} style={{ background: 'rgba(0, 242, 254, 0.12)', border: '1px solid rgba(0, 242, 254, 0.3)', color: '#00f2fe', padding: '4px 12px', borderRadius: '16px', fontSize: '0.8rem', fontWeight: 600 }}>
                    {s}
                  </span>
                ))}
              </div>
            )}

            {(selectedAdvisor.linkedinUrl || selectedAdvisor.additionalLinks?.length > 0) && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                {selectedAdvisor.linkedinUrl && (
                  <a href={selectedAdvisor.linkedinUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary" style={{ fontSize: '0.84rem', textDecoration: 'none' }}>
                    <LinkIcon size={14} /> LinkedIn <ExternalLink size={12} />
                  </a>
                )}
                {selectedAdvisor.additionalLinks?.map((l, i) => l.url && (
                  <a key={i} href={l.url} target="_blank" rel="noopener noreferrer" className="btn-secondary" style={{ fontSize: '0.84rem', textDecoration: 'none' }}>
                    <LinkIcon size={14} /> {l.label || 'Website'} <ExternalLink size={12} />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
