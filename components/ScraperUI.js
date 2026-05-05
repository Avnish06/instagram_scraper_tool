'use client';

import { useState } from 'react';
import { Search, Download, Loader2, Camera, Mail, MapPin, ExternalLink, Globe, Users } from 'lucide-react';
import * as XLSX from 'xlsx';
import { motion, AnimatePresence } from 'framer-motion';

export default function ScraperUI() {
    const [location, setLocation] = useState('');
    const [loading, setLoading] = useState(false);
    const [leads, setLeads] = useState([]);
    const [error, setError] = useState(null);

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!location) {
            setError('Please enter a location to search.');
            return;
        }

        setLoading(true);
        setError(null);
        setLeads([]);

        try {
            const response = await fetch('/api/scrape', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ location, limit: 15 }),
            });

            const data = await response.json();
            if (data.error) throw new Error(data.error);

            setLeads(data.leads || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const exportToExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet(leads.map(lead => ({
            'Business Name': lead.name,
            'Username': `@${lead.username}`,
            'Instagram URL': lead.url,
            'Has Website': lead.hasWebsite ? 'Yes' : 'No',
            'Website URL': lead.website || '',
            'Email': lead.email,
            'Location': lead.location,
            'Category': lead.category,
            'Followers': lead.followersCount || '',
            'Bio': lead.bio,
        })));

        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Leads');
        XLSX.writeFile(workbook, `instagram_leads_${location}.xlsx`);
    };

    return (
        <div className="animate-fade-in">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="card glass"
                style={{ maxWidth: '800px', margin: '0 auto 40px' }}
            >
                <form onSubmit={handleSearch} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
                            <MapPin size={16} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                            Target Location
                        </label>
                        <input
                            type="text"
                            className="input-field"
                            placeholder="e.g. New York, London, Mumbai..."
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                        />
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                            We&#39;ll find all types of small businesses in this location.
                        </p>
                    </div>
                    <button
                        type="submit"
                        className="btn-primary"
                        disabled={loading}
                        style={{ marginTop: '10px' }}
                    >
                        {loading ? <Loader2 className="animate-spin" size={20} /> : <Search size={20} />}
                        {loading ? 'Finding Leads...' : 'Find Potential Clients'}
                    </button>
                </form>
                {error && (
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        style={{ color: '#ef4444', marginTop: '16px', textAlign: 'center' }}
                    >
                        {error}
                    </motion.p>
                )}
            </motion.div>

            <AnimatePresence>
                {leads.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        style={{ marginTop: '60px' }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                            <h2 style={{ fontSize: '1.8rem' }}>Found {leads.length} Prospects</h2>
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={exportToExcel}
                                className="btn-primary"
                                style={{ background: 'var(--accent)', color: 'var(--foreground)' }}
                            >
                                <Download size={20} /> Download Excel
                            </motion.button>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '24px' }}>
                            {leads.map((lead, index) => (
                                <motion.div
                                    key={lead.id}
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: index * 0.05 }}
                                    className="card"
                                    style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
                                >
                                    {/* Header: name + website badge + Instagram link */}
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <div style={{ flex: 1, marginRight: '12px' }}>
                                            <h3 style={{ fontSize: '1.1rem', marginBottom: '6px' }}>{lead.name}</h3>
                                            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                                                <span style={{ fontSize: '0.75rem', background: 'var(--background)', padding: '2px 8px', borderRadius: '12px', color: 'var(--primary)' }}>
                                                    {lead.category}
                                                </span>
                                                <span style={{
                                                    fontSize: '0.75rem',
                                                    padding: '2px 8px',
                                                    borderRadius: '12px',
                                                    fontWeight: '600',
                                                    background: lead.hasWebsite ? '#dcfce7' : '#fee2e2',
                                                    color: lead.hasWebsite ? '#166534' : '#991b1b',
                                                }}>
                                                    {lead.hasWebsite ? '✓ Has Website' : '✗ No Website'}
                                                </span>
                                            </div>
                                        </div>
                                        <a href={lead.url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)', flexShrink: 0 }}>
                                            <Camera size={24} />
                                        </a>
                                    </div>

                                    {/* Bio */}
                                    <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', flexGrow: 1 }}>
                                        {lead.bio
                                            ? (lead.bio.length > 120 ? lead.bio.substring(0, 120) + '...' : lead.bio)
                                            : <em>No bio available</em>}
                                    </p>

                                    {/* Details */}
                                    <div style={{ borderTop: '1px solid var(--border)', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                        {lead.website && (
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem' }}>
                                                <Globe size={15} color="var(--primary)" />
                                                <a href={lead.website} target="_blank" rel="noopener noreferrer"
                                                    style={{ color: 'var(--primary)', textDecoration: 'none', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '260px' }}>
                                                    {lead.website.replace(/^https?:\/\//, '')}
                                                </a>
                                            </div>
                                        )}
                                        {lead.email !== 'N/A' && (
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem' }}>
                                                <Mail size={15} color="var(--primary)" />
                                                <span>{lead.email}</span>
                                            </div>
                                        )}
                                        {lead.location !== 'N/A' && (
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem' }}>
                                                <MapPin size={15} color="var(--primary)" />
                                                <span>{lead.location}</span>
                                            </div>
                                        )}
                                        {lead.followersCount != null && (
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem' }}>
                                                <Users size={15} color="var(--primary)" />
                                                <span>{lead.followersCount.toLocaleString()} followers</span>
                                            </div>
                                        )}
                                    </div>

                                    <motion.a
                                        whileHover={{ scale: 1.02 }}
                                        href={lead.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="btn-primary"
                                        style={{ background: 'transparent', border: '1px solid var(--primary)', color: 'var(--primary)' }}
                                    >
                                        View Profile <ExternalLink size={16} />
                                    </motion.a>
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
