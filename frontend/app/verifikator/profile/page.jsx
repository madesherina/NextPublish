"use client";

import { useState, useEffect, useRef } from "react";
import { User, Lock, Mail, Bell, Shield, CheckCircle, AlertCircle } from "lucide-react";
import { useSettings } from "@/components/SettingsContext";
import ProfileImageCropper from "@/components/ProfileImageCropper";

export default function VerifikatorProfilePage() {
    const { settings } = useSettings();
    const [activeTab, setActiveTab] = useState("profile");

    // Profile State
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [bio, setBio] = useState("");
    const [avatarFile, setAvatarFile] = useState(null);
    const [avatarPreview, setAvatarPreview] = useState(null);
    const [removeAvatar, setRemoveAvatar] = useState(false);
    const [profileLoading, setProfileLoading] = useState(false);
    const [profileMessage, setProfileMessage] = useState(null);
    const [cropImageSrc, setCropImageSrc] = useState(null);
    const [isCropping, setIsCropping] = useState(false);
    
    // Password State
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [passwordLoading, setPasswordLoading] = useState(false);
    const [passwordMessage, setPasswordMessage] = useState(null);

    const fileInputRef = useRef(null);

    const fetchUserData = async () => {
        const token = localStorage.getItem("token");
        if (!token) return;

        try {
            const res = await fetch("http://127.0.0.1:8000/api/v1/auth/user", {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });
            const data = await res.json();
            if (data.user) {
                setName(data.user.name || "");
                setEmail(data.user.email || "");
                setBio(data.user.bio || "");
                if (data.user.avatar) {
                    setAvatarPreview(`http://127.0.0.1:8000/storage/${data.user.avatar}`);
                } else {
                    setAvatarPreview(null);
                }
                setAvatarFile(null);
                setRemoveAvatar(false);
                
                // Update localStorage to keep in sync
                localStorage.setItem("user", JSON.stringify(data.user));
            } else if (data.success && data.data) {
                // Handle alternative API response format
                setName(data.data.name || "");
                setEmail(data.data.email || "");
                setBio(data.data.bio || "");
                if (data.data.avatar) {
                    setAvatarPreview(`http://127.0.0.1:8000/storage/${data.data.avatar}`);
                } else {
                    setAvatarPreview(null);
                }
                setAvatarFile(null);
                setRemoveAvatar(false);
                localStorage.setItem("user", JSON.stringify(data.data));
            }
        } catch (error) {
            console.error("Failed to fetch user", error);
        }
    };

    useEffect(() => {
        fetchUserData();
    }, []);

    useEffect(() => {
        document.title = "Pengaturan Akun - " + (settings?.site_name || "NexPublish");
    }, [settings]);

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.addEventListener('load', () => {
                setCropImageSrc(reader.result?.toString() || '');
                setIsCropping(true);
            });
            reader.readAsDataURL(file);
            
            // Reset input value so same file can be selected again
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    const handleCropComplete = (croppedFile, previewUrl) => {
        setAvatarFile(croppedFile);
        setAvatarPreview(previewUrl);
        setRemoveAvatar(false);
        setIsCropping(false);
        setCropImageSrc(null);
    };

    const handleCropCancel = () => {
        setIsCropping(false);
        setCropImageSrc(null);
    };

    const handleRemoveAvatar = async () => {
        if (!avatarPreview && !avatarFile) return;

        let storedUser = null;
        try {
            storedUser = JSON.parse(localStorage.getItem("user") || "null");
        } catch {
            storedUser = null;
        }

        setAvatarPreview(null);
        setAvatarFile(null);
        setRemoveAvatar(true);

        if (!storedUser?.avatar) {
            return;
        }

        const token = localStorage.getItem("token");
        if (!token) return;

        setProfileLoading(true);
        setProfileMessage(null);

        const formData = new FormData();
        formData.append("name", name || storedUser.name || "");
        formData.append("email", email || storedUser.email || "");
        formData.append("bio", bio ?? storedUser.bio ?? "");
        formData.append("remove_avatar", "1");

        try {
            const res = await fetch("http://127.0.0.1:8000/api/v1/auth/user/profile", {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Accept": "application/json"
                },
                body: formData
            });

            const data = await res.json();

            if (res.ok) {
                const updatedUser = data.user || data.data;
                setRemoveAvatar(false);
                setAvatarPreview(null);
                setProfileMessage({ type: 'success', text: 'Foto profil berhasil dihapus.' });
                localStorage.setItem("user", JSON.stringify(updatedUser));
                window.dispatchEvent(new Event("storage"));
            } else {
                if (storedUser.avatar) {
                    setAvatarPreview(`http://127.0.0.1:8000/storage/${storedUser.avatar}`);
                }
                setRemoveAvatar(false);
                setProfileMessage({ type: 'error', text: data.message || 'Gagal menghapus foto profil.' });
            }
        } catch {
            if (storedUser.avatar) {
                setAvatarPreview(`http://127.0.0.1:8000/storage/${storedUser.avatar}`);
            }
            setRemoveAvatar(false);
            setProfileMessage({ type: 'error', text: 'Terjadi kesalahan jaringan.' });
        } finally {
            setProfileLoading(false);
        }
    };

    const handleProfileSubmit = async (e) => {
        e.preventDefault();
        setProfileLoading(true);
        setProfileMessage(null);

        const token = localStorage.getItem("token");
        
        const formData = new FormData();
        formData.append("name", name);
        formData.append("email", email);
        formData.append("bio", bio);
        if (avatarFile) {
            formData.append("avatar", avatarFile);
        } else if (removeAvatar) {
            formData.append("remove_avatar", "1");
        }

        try {
            const res = await fetch("http://127.0.0.1:8000/api/v1/auth/user/profile", {
                method: "POST", // using POST because of FormData file upload
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Accept": "application/json"
                },
                body: formData
            });

            const data = await res.json();
            
            if (res.ok) {
                const updatedUser = data.user || data.data;
                setProfileMessage({ type: 'success', text: 'Profil berhasil diperbarui.' });
                setAvatarFile(null);
                setRemoveAvatar(false);
                if (updatedUser?.avatar) {
                    setAvatarPreview(`http://127.0.0.1:8000/storage/${updatedUser.avatar}`);
                } else {
                    setAvatarPreview(null);
                }
                // Update local storage
                localStorage.setItem("user", JSON.stringify(updatedUser));
                // Reload window to update header avatar
                window.dispatchEvent(new Event("storage"));
            } else {
                setProfileMessage({ type: 'error', text: data.message || 'Gagal memperbarui profil.' });
            }
        } catch (error) {
            setProfileMessage({ type: 'error', text: 'Terjadi kesalahan jaringan.' });
        } finally {
            setProfileLoading(false);
        }
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        setPasswordLoading(true);
        setPasswordMessage(null);

        const token = localStorage.getItem("token");
        
        try {
            const res = await fetch("http://127.0.0.1:8000/api/v1/auth/user/password", {
                method: "PUT",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    current_password: currentPassword,
                    new_password: newPassword,
                    new_password_confirmation: confirmPassword
                })
            });

            const data = await res.json();
            
            if (res.ok) {
                setPasswordMessage({ type: 'success', text: 'Kata sandi berhasil diperbarui.' });
                setCurrentPassword("");
                setNewPassword("");
                setConfirmPassword("");
            } else {
                const errorText = data.errors ? Object.values(data.errors)[0][0] : data.message;
                setPasswordMessage({ type: 'error', text: errorText || 'Gagal memperbarui kata sandi.' });
            }
        } catch (error) {
            setPasswordMessage({ type: 'error', text: 'Terjadi kesalahan jaringan.' });
        } finally {
            setPasswordLoading(false);
        }
    };

    const getInitial = (name) => {
        return name ? name.charAt(0).toUpperCase() : "U";
    };

    return (
        <div className="content-management-page">
            {isCropping && cropImageSrc && (
                <ProfileImageCropper 
                    imageSrc={cropImageSrc}
                    onCropComplete={handleCropComplete}
                    onCancel={handleCropCancel}
                />
            )}
            
            <section className="management-header">
                <div className="management-heading">
                    <span className="management-eyebrow">
                        PENGATURAN AKUN
                    </span>
                    <h2>Pengaturan Akun</h2>
                    <p>Kelola profil, keamanan, dan preferensi akun Anda.</p>
                </div>
            </section>

            <div style={{ display: 'grid', gridTemplateColumns: '250px 1fr', gap: '32px' }}>
                
                {/* SIDEBAR NAVIGATION */}
                <div style={{ background: 'var(--surface)', borderRadius: '16px', padding: '16px', border: '1px solid var(--border)', height: 'fit-content' }}>
                    <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <button 
                            onClick={() => setActiveTab("profile")}
                            style={{ 
                                display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', 
                                borderRadius: '10px', border: 'none', background: activeTab === 'profile' ? 'rgba(56, 179, 115, 0.1)' : 'transparent', 
                                color: activeTab === 'profile' ? 'var(--primary)' : 'var(--text-secondary)',
                                fontWeight: activeTab === 'profile' ? 600 : 500, cursor: 'pointer', textAlign: 'left',
                                transition: 'all 0.2s ease'
                            }}
                        >
                            <User size={18} /> Profil Pribadi
                        </button>
                        
                        <button 
                            onClick={() => setActiveTab("security")}
                            style={{ 
                                display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', 
                                borderRadius: '10px', border: 'none', background: activeTab === 'security' ? 'rgba(56, 179, 115, 0.1)' : 'transparent', 
                                color: activeTab === 'security' ? 'var(--primary)' : 'var(--text-secondary)',
                                fontWeight: activeTab === 'security' ? 600 : 500, cursor: 'pointer', textAlign: 'left',
                                transition: 'all 0.2s ease'
                            }}
                        >
                            <Lock size={18} /> Keamanan & Sandi
                        </button>

                        <button 
                            onClick={() => setActiveTab("notifications")}
                            style={{ 
                                display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', 
                                borderRadius: '10px', border: 'none', background: activeTab === 'notifications' ? 'rgba(56, 179, 115, 0.1)' : 'transparent', 
                                color: activeTab === 'notifications' ? 'var(--primary)' : 'var(--text-secondary)',
                                fontWeight: activeTab === 'notifications' ? 600 : 500, cursor: 'pointer', textAlign: 'left',
                                transition: 'all 0.2s ease'
                            }}
                        >
                            <Bell size={18} /> Notifikasi
                        </button>
                    </nav>
                </div>

                {/* MAIN CONTENT AREA */}
                <div style={{ background: 'var(--surface)', borderRadius: '16px', border: '1px solid var(--border)', overflow: 'hidden' }}>
                    
                    {activeTab === 'profile' && (
                        <div>
                            <div style={{ padding: '24px 32px', borderBottom: '1px solid var(--border)' }}>
                                <h2 style={{ fontSize: '18px', color: 'var(--text-primary)', margin: 0 }}>Profil Pribadi</h2>
                                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: '4px 0 0 0' }}>Perbarui foto profil dan detail pribadi Anda.</p>
                            </div>
                            
                            <form onSubmit={handleProfileSubmit} style={{ padding: '32px' }}>
                                
                                {profileMessage && (
                                    <div style={{ padding: '12px 16px', borderRadius: '8px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px', background: profileMessage.type === 'success' ? 'rgba(56, 179, 115, 0.1)' : 'rgba(239, 68, 68, 0.1)', color: profileMessage.type === 'success' ? 'var(--primary)' : '#ef4444', border: `1px solid ${profileMessage.type === 'success' ? 'rgba(56, 179, 115, 0.3)' : 'rgba(239, 68, 68, 0.3)'}` }}>
                                        {profileMessage.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
                                        <span style={{ fontSize: '13px', fontWeight: 500 }}>{profileMessage.text}</span>
                                    </div>
                                )}

                                {/* AVATAR UPLOAD */}
                                <div style={{ display: 'flex', alignItems: 'center', gap: '24px', marginBottom: '32px' }}>
                                    <div style={{ 
                                        width: '80px', height: '80px', borderRadius: '50%', 
                                        background: avatarPreview ? `url(${avatarPreview}) center/cover` : 'linear-gradient(135deg, #56a878, #2f7d57)', 
                                        color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        fontSize: '28px', fontWeight: 'bold', border: '2px solid var(--border)'
                                    }}>
                                        {!avatarPreview && getInitial(name)}
                                    </div>
                                    <div>
                                        <div style={{ display: 'flex', gap: '12px' }}>
                                            <input 
                                                type="file" 
                                                accept="image/*" 
                                                style={{ display: 'none' }} 
                                                ref={fileInputRef}
                                                onChange={handleFileChange}
                                            />
                                            <button type="button" onClick={() => fileInputRef.current?.click()} style={{ padding: '8px 16px', background: 'var(--primary)', color: 'white', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>Ubah Foto</button>
                                            <button type="button" onClick={handleRemoveAvatar} disabled={profileLoading || !avatarPreview} style={{ padding: '8px 16px', background: 'transparent', color: 'var(--text-secondary)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '13px', fontWeight: 600, cursor: (profileLoading || !avatarPreview) ? 'not-allowed' : 'pointer', opacity: (profileLoading || !avatarPreview) ? 0.5 : 1 }}>Hapus</button>
                                        </div>
                                        <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '8px 0 0 0' }}>Disarankan gambar berukuran 256x256px, max 2MB.</p>
                                    </div>
                                </div>

                                {/* FORM FIELDS */}
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '24px', marginBottom: '24px' }}>
                                    <div className="form-group">
                                        <label>Nama Lengkap</label>
                                        <input type="text" value={name} onChange={(e) => setName(e.target.value)} required style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid var(--border)', background: 'var(--background)' }} />
                                    </div>
                                </div>

                                <div className="form-group" style={{ marginBottom: '24px' }}>
                                    <label>Alamat Email</label>
                                    <div style={{ position: 'relative' }}>
                                        <Mail size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
                                        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required style={{ width: '100%', padding: '12px 16px 12px 42px', borderRadius: '10px', border: '1px solid var(--border)', background: 'var(--background)' }} />
                                    </div>
                                </div>

                                <div className="form-group" style={{ marginBottom: '32px' }}>
                                    <label>Bio (Opsional)</label>
                                    <textarea rows={4} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Tulis sedikit tentang diri Anda..." style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid var(--border)', background: 'var(--background)', resize: 'vertical' }}></textarea>
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                                    <button type="button" onClick={fetchUserData} style={{ padding: '10px 24px', background: 'transparent', color: 'var(--text-secondary)', border: '1px solid var(--border)', borderRadius: '10px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>Batal</button>
                                    <button type="submit" disabled={profileLoading} style={{ padding: '10px 24px', background: 'var(--primary)', color: 'white', border: 'none', borderRadius: '10px', fontSize: '13px', fontWeight: 600, cursor: profileLoading ? 'not-allowed' : 'pointer', opacity: profileLoading ? 0.7 : 1 }}>
                                        {profileLoading ? 'Menyimpan...' : 'Simpan Perubahan'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    {activeTab === 'security' && (
                        <div>
                            <div style={{ padding: '24px 32px', borderBottom: '1px solid var(--border)' }}>
                                <h2 style={{ fontSize: '18px', color: 'var(--text-primary)', margin: 0 }}>Keamanan & Sandi</h2>
                                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: '4px 0 0 0' }}>Pastikan akun Anda tetap aman dengan kata sandi yang kuat.</p>
                            </div>
                            
                            <form onSubmit={handlePasswordSubmit} style={{ padding: '32px' }}>
                                
                                {passwordMessage && (
                                    <div style={{ padding: '12px 16px', borderRadius: '8px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px', background: passwordMessage.type === 'success' ? 'rgba(56, 179, 115, 0.1)' : 'rgba(239, 68, 68, 0.1)', color: passwordMessage.type === 'success' ? 'var(--primary)' : '#ef4444', border: `1px solid ${passwordMessage.type === 'success' ? 'rgba(56, 179, 115, 0.3)' : 'rgba(239, 68, 68, 0.3)'}` }}>
                                        {passwordMessage.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
                                        <span style={{ fontSize: '13px', fontWeight: 500 }}>{passwordMessage.text}</span>
                                    </div>
                                )}

                                <div style={{ padding: '16px', background: 'rgba(56, 179, 115, 0.05)', border: '1px solid rgba(56, 179, 115, 0.2)', borderRadius: '12px', display: 'flex', gap: '16px', marginBottom: '32px' }}>
                                    <Shield size={24} color="var(--primary)" style={{ flexShrink: 0 }} />
                                    <div>
                                        <h3 style={{ fontSize: '14px', color: 'var(--primary)', margin: '0 0 4px 0' }}>Lindungi Akun Anda</h3>
                                        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 }}>Sebaiknya ganti kata sandi Anda secara berkala. Gunakan kombinasi huruf, angka, dan simbol untuk keamanan maksimal.</p>
                                    </div>
                                </div>

                                <div className="form-group" style={{ marginBottom: '24px' }}>
                                    <label>Kata Sandi Saat Ini</label>
                                    <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required placeholder="Masukkan kata sandi saat ini" style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid var(--border)', background: 'var(--background)' }} />
                                </div>

                                <div className="form-group" style={{ marginBottom: '24px' }}>
                                    <label>Kata Sandi Baru</label>
                                    <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required placeholder="Masukkan kata sandi baru" style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid var(--border)', background: 'var(--background)' }} />
                                </div>

                                <div className="form-group" style={{ marginBottom: '32px' }}>
                                    <label>Konfirmasi Kata Sandi Baru</label>
                                    <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required placeholder="Ulangi kata sandi baru" style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid var(--border)', background: 'var(--background)' }} />
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                                    <button type="submit" disabled={passwordLoading} style={{ padding: '10px 24px', background: 'var(--primary)', color: 'white', border: 'none', borderRadius: '10px', fontSize: '13px', fontWeight: 600, cursor: passwordLoading ? 'not-allowed' : 'pointer', opacity: passwordLoading ? 0.7 : 1 }}>
                                        {passwordLoading ? 'Memperbarui...' : 'Perbarui Kata Sandi'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    {activeTab === 'notifications' && (
                        <div>
                            <div style={{ padding: '24px 32px', borderBottom: '1px solid var(--border)' }}>
                                <h2 style={{ fontSize: '18px', color: 'var(--text-primary)', margin: 0 }}>Pengaturan Notifikasi</h2>
                                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: '4px 0 0 0' }}>Pilih notifikasi apa saja yang ingin Anda terima.</p>
                            </div>
                            <div style={{ padding: '60px 32px', textAlign: 'center', color: 'var(--text-muted)' }}>
                                <Bell size={48} style={{ opacity: 0.3, margin: '0 auto 16px auto' }} />
                                <p>Pengaturan notifikasi akan tersedia segera.</p>
                            </div>
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
}
