import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Shield, Lock, MessageSquare, PhoneCall, Video, Briefcase, GraduationCap, Award, Link as LinkIcon, Building, ChevronLeft, Sparkles, AlertCircle, UserPlus, UserCheck, Clock, Check, UserMinus, Mail, Phone, ExternalLink, Edit3 } from 'lucide-react';

export default function MemberDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { verificationStatus, API_URL, currentUser } = useAuth();

  const [member, setMember] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [friendship, setFriendship] = useState({ status: 'none', friendshipId: null });
  const [friendshipLoading, setFriendshipLoading] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState('');

  const fetchMemberDetail = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/community/members/${id}`, {
        headers: { 'x-auth-token': token }
      });
      if (!res.ok) {
        throw new Error('Member profile not found or permission denied');
      }
      const data = await res.json();
      setMember(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchFriendshipStatus = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/community/friends/status/${id}`, {
        headers: { 'x-auth-token': token }
      });
      if (res.ok) {
        const data = await res.json();
        setFriendship(data);
      }
    } catch (err) {
      console.warn('Error fetching friendship status:', err);
    }
  };

  useEffect(() => {
    fetchMemberDetail();
    fetchFriendshipStatus();
  }, [id]);

  const handleSendFriendRequest = async () => {
    setFriendshipLoading(true);
    setFeedbackMsg('');
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/community/friends/request/${id}`, {
        method: 'POST',
        headers: { 'x-auth-token': token }
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.requiresPlan) {
          if (window.confirm(`${data.msg}\n\nWould you like to upgrade your plan now?`)) {
            navigate('/upgrade');
          }
          return;
        }
        alert(data.msg || 'Unable to send friend request');
        return;
      }
      setFriendship({ status: data.status, friendshipId: data.friendship?._id });
      setFeedbackMsg(data.msg || 'Friend request sent!');
    } catch (err) {
      console.error(err);
      alert('Error sending friend request');
    } finally {
      setFriendshipLoading(false);
    }
  };

  const handleRespondFriendRequest = async (action) => {
    if (!friendship.friendshipId) return;
    setFriendshipLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/community/friends/respond/${friendship.friendshipId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'x-auth-token': token },
        body: JSON.stringify({ action })
      });
      const data = await res.json();
      if (res.ok) {
        setFriendship({ status: data.status, friendshipId: data.friendship?._id });
        setFeedbackMsg(data.msg);
      } else {
        alert(data.msg || 'Error updating friend request');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setFriendshipLoading(false);
    }
  };

  const handleRemoveFriend = async () => {
    if (!friendship.friendshipId) return;
    const isPending = friendship.status === 'pending_sent';
    const confirmPrompt = isPending 
      ? 'Cancel this friend request?' 
      : 'Are you sure you want to remove this connection from your friends?';
    if (!window.confirm(confirmPrompt)) return;

    setFriendshipLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/community/friends/${friendship.friendshipId}`, {
        method: 'DELETE',
        headers: { 'x-auth-token': token }
      });
      if (res.ok) {
        setFriendship({ status: 'none', friendshipId: null });
        setFeedbackMsg(isPending ? 'Friend request cancelled' : 'Friend connection removed');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setFriendshipLoading(false);
    }
  };

  const handleToggleBlock = async () => {
    try {
      const token = localStorage.getItem('token');
      const endpoint = member.isBlockedByMe ? `/community/unblock/${id}` : `/community/block/${id}`;
      const res = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'x-auth-token': token }
      });
      if (res.ok) {
        setMember(prev => ({ ...prev, isBlockedByMe: !prev.isBlockedByMe }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleConnectAction = (actionType) => {
    if (friendship.status !== 'friends') {
      alert('Messaging and calls are only allowed between accepted friends. Please connect as friends first by sending a friend request.');
      return;
    }
    navigate(`/?recipient=${id}&action=${actionType}`);
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '100px', color: 'var(--text-muted)' }}>Loading Profile...</div>;
  }

  if (error || !member) {
    return (
      <div style={{ maxWidth: '600px', margin: '80px auto', padding: '0 20px', textAlign: 'center' }}>
        <div className="glass-panel" style={{ padding: '40px' }}>
          <AlertCircle size={40} style={{ color: '#ff4d4d', marginBottom: '12px' }} />
          <h3>Member Profile Unavailable</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '8px' }}>{error}</p>
          <button className="btn-secondary" style={{ marginTop: '20px' }} onClick={() => navigate('/members')}>
            <ChevronLeft size={16} /> Back to Directory
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '960px', margin: '40px auto', padding: '0 20px' }}>
      
      {/* Back Button */}
      <button className="btn-secondary" style={{ marginBottom: '20px' }} onClick={() => navigate('/members')}>
        <ChevronLeft size={16} /> Back to Directory
      </button>

      {/* Profile Header Banner */}
      <div className="glass-panel" style={{ borderRadius: '24px', overflow: 'hidden', marginBottom: '30px' }}>
        {/* Cover Graphic */}
        <div style={{
          height: '160px',
          background: member.coverUrl ? `url(${member.coverUrl}) center/cover` : 'linear-gradient(135deg, rgba(0, 242, 254, 0.25) 0%, rgba(121, 40, 202, 0.3) 100%)',
          position: 'relative'
        }} />

        <div style={{ padding: '0 32px 32px 32px', position: 'relative', marginTop: '-50px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: '20px' }}>
            
            {/* Avatar & Title */}
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '20px' }}>
              <div style={{
                width: '100px',
                height: '100px',
                borderRadius: '50%',
                background: member.avatarUrl ? `url(${member.avatarUrl}) center/cover` : 'linear-gradient(135deg, #00f2fe, #7928ca)',
                border: '4px solid var(--bg-dark)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '2.5rem',
                fontWeight: 800,
                color: '#fff',
                boxShadow: '0 10px 25px rgba(0,0,0,0.5)'
              }}>
                {!member.avatarUrl && member.fullName.charAt(0).toUpperCase()}
              </div>

              <div style={{ marginBottom: '6px' }}>
                <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.8rem', fontWeight: 800 }}>
                  {member.fullName}
                </h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '4px', flexWrap: 'wrap' }}>
                  {member.category && (
                    <span className={`badge-category badge-${member.category}`}>
                      🚀 {member.category.toUpperCase()}
                    </span>
                  )}
                  {member.location && (
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>📍 {member.location}</span>
                  )}
                </div>
              </div>
            </div>

            {/* Interactive Buttons */}
            {!member.isLocked && (
              member._id === currentUser?._id ? (
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                  <button className="btn-primary" onClick={() => navigate('/')}>
                    Edit My Profile
                  </button>
                </div>
              ) : (
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                
                {/* Friendship Action Button / Status Badge */}
                {friendship.status === 'none' && (
                  <button 
                    className="btn-primary" 
                    onClick={handleSendFriendRequest} 
                    disabled={friendshipLoading || member.isBlockedByMe}
                    style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                  >
                    <UserPlus size={16} /> Add Friend
                  </button>
                )}

                {friendship.status === 'pending_sent' && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{
                      padding: '8px 14px',
                      borderRadius: '12px',
                      background: 'rgba(255, 170, 0, 0.15)',
                      border: '1px solid rgba(255, 170, 0, 0.4)',
                      color: '#ffb822',
                      fontSize: '0.85rem',
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}>
                      <Clock size={15} /> Request Sent (Pending)
                    </span>
                    <button 
                      className="btn-secondary" 
                      onClick={handleRemoveFriend}
                      disabled={friendshipLoading}
                      style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                      title="Cancel friend request"
                    >
                      Cancel
                    </button>
                  </div>
                )}

                {friendship.status === 'pending_received' && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <button 
                      className="btn-primary" 
                      onClick={() => handleRespondFriendRequest('accept')}
                      disabled={friendshipLoading}
                      style={{ background: '#38ef7d', color: '#000', display: 'flex', alignItems: 'center', gap: '6px' }}
                    >
                      <UserCheck size={16} /> Accept Friend Request
                    </button>
                    <button 
                      className="btn-secondary" 
                      onClick={() => handleRespondFriendRequest('reject')}
                      disabled={friendshipLoading}
                      style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                    >
                      Decline
                    </button>
                  </div>
                )}

                {friendship.status === 'friends' && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{
                      padding: '8px 14px',
                      borderRadius: '12px',
                      background: 'rgba(56, 239, 125, 0.15)',
                      border: '1px solid rgba(56, 239, 125, 0.4)',
                      color: '#38ef7d',
                      fontSize: '0.85rem',
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}>
                      <UserCheck size={16} /> Friends
                    </span>
                    <button 
                      className="btn-secondary" 
                      onClick={handleRemoveFriend}
                      disabled={friendshipLoading}
                      style={{ padding: '6px 12px', fontSize: '0.78rem', opacity: 0.75 }}
                      title="Remove Friend"
                    >
                      Remove
                    </button>
                  </div>
                )}

                {/* Private Message Button (Active only when Friends) */}
                {friendship.status === 'friends' ? (
                  <button className="btn-secondary" onClick={() => handleConnectAction('text')} disabled={member.isBlockedByMe}>
                    <MessageSquare size={16} /> Private Message
                  </button>
                ) : (
                  <button 
                    className="btn-secondary" 
                    onClick={() => handleConnectAction('text')} 
                    disabled={member.isBlockedByMe}
                    style={{ opacity: 0.55, cursor: 'not-allowed' }}
                    title="Only accepted friends can engage in chat"
                  >
                    <MessageSquare size={16} /> Private Message (Friends Only)
                  </button>
                )}

                {/* Audio & Video Call Buttons (Active only when Friends) */}
                {friendship.status === 'friends' ? (
                  <>
                    <button className="btn-secondary" onClick={() => handleConnectAction('audio')} disabled={member.isBlockedByMe}>
                      <PhoneCall size={16} /> Audio Call
                    </button>
                    <button className="btn-secondary" onClick={() => handleConnectAction('video')} disabled={member.isBlockedByMe}>
                      <Video size={16} /> Video Call
                    </button>
                  </>
                ) : (
                  <>
                    <button 
                      className="btn-secondary" 
                      onClick={() => handleConnectAction('audio')} 
                      disabled={member.isBlockedByMe}
                      style={{ opacity: 0.55, cursor: 'not-allowed' }}
                      title="Only accepted friends can engage in voice calls"
                    >
                      <PhoneCall size={16} /> Audio Call (Friends Only)
                    </button>
                    <button 
                      className="btn-secondary" 
                      onClick={() => handleConnectAction('video')} 
                      disabled={member.isBlockedByMe}
                      style={{ opacity: 0.55, cursor: 'not-allowed' }}
                      title="Only accepted friends can engage in video calls"
                    >
                      <Video size={16} /> Video Call (Friends Only)
                    </button>
                  </>
                )}

                {/* Block / Unblock Button */}
                <button 
                  className="btn-secondary" 
                  style={{ color: member.isBlockedByMe ? '#38ef7d' : '#ff4d4d', borderColor: member.isBlockedByMe ? '#38ef7d' : '#ff4d4d' }}
                  onClick={handleToggleBlock}
                >
                  {member.isBlockedByMe ? 'Unblock Member' : 'Block Member'}
                </button>

                {currentUser?.role === 'superAdmin' && (
                  <button
                    className="btn-primary"
                    onClick={() => navigate(`/edit-profile/${member._id}`)}
                    style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                  >
                    <Edit3 size={16} /> Edit Profile
                  </button>
                )}
              </div>
              )
            )}
          </div>

          {feedbackMsg && (
            <div style={{ marginTop: '12px', padding: '8px 16px', borderRadius: '8px', background: 'rgba(0, 242, 254, 0.12)', border: '1px solid rgba(0, 242, 254, 0.3)', color: '#00f2fe', fontSize: '0.88rem' }}>
              {feedbackMsg}
            </div>
          )}

          {member.bio && (
            <p style={{ marginTop: '20px', color: '#e2e8f0', fontSize: '1rem', lineHeight: 1.6 }}>
              {member.bio}
            </p>
          )}

          {(member.email || member.mobile || member.linkedinUrl || (member.additionalLinks && member.additionalLinks.length > 0)) && !member.isLocked && (
            <div style={{ marginTop: '18px', display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              {member.email && (
                <a href={`mailto:${member.email}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 12px', borderRadius: '10px', background: 'rgba(255,255,255,0.06)', border: '1px solid var(--border-glass)', color: '#e2e8f0', fontSize: '0.85rem', textDecoration: 'none' }}>
                  <Mail size={14} style={{ color: 'var(--accent-cyan)' }} /> {member.email}
                </a>
              )}
              {member.mobile && (
                <a href={`tel:${member.mobile}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 12px', borderRadius: '10px', background: 'rgba(255,255,255,0.06)', border: '1px solid var(--border-glass)', color: '#e2e8f0', fontSize: '0.85rem', textDecoration: 'none' }}>
                  <Phone size={14} style={{ color: '#38ef7d' }} /> {member.mobile}
                </a>
              )}
              {member.linkedinUrl && (
                <a href={member.linkedinUrl} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 12px', borderRadius: '10px', background: 'rgba(0, 242, 254, 0.08)', border: '1px solid rgba(0, 242, 254, 0.25)', color: '#00f2fe', fontSize: '0.85rem', textDecoration: 'none' }}>
                  <LinkIcon size={14} /> LinkedIn <ExternalLink size={12} />
                </a>
              )}
              {member.additionalLinks && member.additionalLinks.map((lnk, idx) => lnk.url && (
                <a key={idx} href={lnk.url} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 12px', borderRadius: '10px', background: 'rgba(255,255,255,0.06)', border: '1px solid var(--border-glass)', color: '#e2e8f0', fontSize: '0.85rem', textDecoration: 'none' }}>
                  <LinkIcon size={14} /> {lnk.label || lnk.url} <ExternalLink size={12} />
                </a>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Privacy Gate Warning if Locked */}
      {member.isLocked ? (
        <div className="glass-panel" style={{ padding: '40px', borderRadius: '20px', textAlign: 'center' }}>
          <Lock size={48} style={{ color: '#ff007f', margin: '0 auto 16px auto', display: 'block' }} />
          <h3 style={{ fontSize: '1.4rem', fontWeight: 800 }}>Full Profile Locked</h3>
          <p style={{ color: 'var(--text-muted)', maxWidth: '500px', margin: '8px auto 24px auto', fontSize: '0.95rem' }}>
            To protect community members, full career experience, degrees, skills, and business profiles are accessible to verified members only.
          </p>
          <button className="btn-primary" onClick={() => navigate('/profile')}>
            <Shield size={18} /> Complete & Verify Your Profile
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
          
          {/* Section 1: Work Experience */}
          {member.workExperience && member.workExperience.length > 0 && (
            <div className="glass-panel" style={{ padding: '30px' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Briefcase size={20} style={{ color: 'var(--accent-cyan)' }} /> Work Experience
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {member.workExperience.map((exp, idx) => (
                  <div key={idx} style={{ borderLeft: '2px solid var(--accent-cyan)', paddingLeft: '16px' }}>
                    <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#fff' }}>{exp.role}</h4>
                    <p style={{ color: 'var(--accent-cyan)', fontSize: '0.9rem', fontWeight: 600 }}>{exp.company}</p>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>{exp.startDate} - {exp.endDate || 'Present'}</span>
                    {exp.description && <p style={{ marginTop: '6px', color: '#cbd5e0', fontSize: '0.9rem' }}>{exp.description}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Section 2: Education */}
          {member.education && member.education.length > 0 && (
            <div className="glass-panel" style={{ padding: '30px' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <GraduationCap size={20} style={{ color: 'var(--accent-cyan)' }} /> Education & Degrees
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {member.education.map((edu, idx) => (
                  <div key={idx} style={{ borderLeft: '2px solid var(--accent-purple)', paddingLeft: '16px' }}>
                    <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#fff' }}>{edu.degree}</h4>
                    <p style={{ color: '#cbd5e0', fontSize: '0.9rem' }}>{edu.institution}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Section 3: Skills & Expertise */}
          {member.skills && member.skills.length > 0 && (
            <div className="glass-panel" style={{ padding: '30px' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Award size={20} style={{ color: 'var(--accent-gold)' }} /> Verified Skills & Expertise
              </h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                {member.skills.map((skill, i) => (
                  <span key={i} style={{ background: 'rgba(0, 242, 254, 0.12)', border: '1px solid rgba(0, 242, 254, 0.3)', color: '#00f2fe', padding: '6px 14px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 600 }}>
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Section 4: Business Details */}
          {member.businessDetails && member.businessDetails.companyName && (
            <div className="glass-panel" style={{ padding: '30px' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Building size={20} style={{ color: 'var(--accent-gold)' }} /> Business & Company Details
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>Company Name</span>
                  <p style={{ fontWeight: 700, fontSize: '1rem', color: '#fff' }}>{member.businessDetails.companyName}</p>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>Designation</span>
                  <p style={{ fontWeight: 700, fontSize: '1rem', color: '#fff' }}>{member.businessDetails.designation || 'Founder / Executive'}</p>
                </div>
              </div>
            </div>
          )}

        </div>
      )}

    </div>
  );
}
