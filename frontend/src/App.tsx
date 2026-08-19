import { useState, useEffect } from 'react';
import './index.css';

// SVG Icons as React Components
const SearchIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
);

const MapPinIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
);

const GlobeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>
);

const CalendarIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
);

const ClockIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
);

const ChevronLeftIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
);

const ChevronRightIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
);

const BriefcaseIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>
);

const DatabaseIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path><path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3"></path></svg>
);

const RefreshIcon = ({ className = "" }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 4 23 10 17 10"></polyline><polyline points="1 20 1 14 7 14"></polyline><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path></svg>
);

const TrashIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
);

const TerminalIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="4 17 10 11 4 5"></polyline><line x1="12" y1="19" x2="20" y2="19"></line></svg>
);

// Star Bookmark icons
const StarEmptyIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
);

const StarFilledIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#fbbf24' }}><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
);

const SunIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>
);

const MoonIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>
);

interface Job {
  id: string;
  title: string;
  company: string;
  location: string | null;
  description: string | null;
  url: string;
  source: string;
  published_at: string | null;
  employment_type: string | null;
  remote: number;
  fetched_at: string;
  content_hash: string;
  bookmarked: number;
  notes: string;
}

interface IngestionLog {
  provider: string;
  success: boolean;
  jobsFetched: number;
  jobsSaved: number;
  error?: string;
  skipped?: boolean;
}

interface APIStats {
  totalJobs: number;
  realJobs: number;
  mockJobs: number;
  lastIngestedAt: string | null;
  config: {
    maxRetries: number;
    initialBackoff: number;
    requestTimeout: number;
    cacheTtl: number;
    ingestionDisabled: boolean;
  };
  circuitBreakers: Record<string, {
    status: 'CLOSED' | 'OPEN' | 'HALF_OPEN';
    consecutiveFailures: number;
    lastFailureTime: number | null;
  }>;
}

interface RawPayload {
  id: number;
  providerName: string;
  fetchedAt: string;
  payloadLength: number;
  payload: any;
}

const BACKEND_URL = 'http://localhost:5000';

// Company logo utilities
const getCompanyInitials = (name: string) => {
  return name.trim().charAt(0).toUpperCase();
};

const getCompanyColorClass = (name: string) => {
  const code = name.charCodeAt(0) % 5;
  const colors = [
    'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)', // Blue
    'linear-gradient(135deg, #10b981 0%, #047857 100%)', // Green
    'linear-gradient(135deg, #ec4899 0%, #be185d 100%)', // Pink
    'linear-gradient(135deg, #f59e0b 0%, #b45309 100%)', // Amber
    'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)', // Purple
  ];
  return colors[code];
};

function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    return (localStorage.getItem('theme') as 'dark' | 'light') || 'dark';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const [activeTab, setActiveTab] = useState<'jobs' | 'diagnostics' | 'payloads'>('jobs');
  
  // Job Board States
  const [jobs, setJobs] = useState<Job[]>([]);
  const [totalJobsCount, setTotalJobsCount] = useState(0);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [selectedJobNotesOriginal, setSelectedJobNotesOriginal] = useState<string>('');
  const [loadingJobs, setLoadingJobs] = useState(false);
  
  // Filter States
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [remoteOnly, setRemoteOnly] = useState(false);
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [source, setSource] = useState('all');
  const [page, setPage] = useState(1);
  const limit = 10;

  // Stats / Breaker States
  const [stats, setStats] = useState<APIStats | null>(null);

  // Ingestion Log States
  const [ingesting, setIngesting] = useState(false);
  const [ingestionLogs, setIngestionLogs] = useState<IngestionLog[]>([]);
  const [ingestionRunTime, setIngestionRunTime] = useState<string | null>(null);

  // Payloads States
  const [payloads, setPayloads] = useState<RawPayload[]>([]);
  const [loadingPayloads, setLoadingPayloads] = useState(false);
  const [expandedPayloadId, setExpandedPayloadId] = useState<number | null>(null);

  // Notepad Save Status
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

  // Greeting State
  const [greeting, setGreeting] = useState('');
  

  // 1. Dynamic Greeting based on time of day
  useEffect(() => {
    const hours = new Date().getHours();
    let greetText = '';
    if (hours >= 5 && hours < 12) {
      greetText = 'Good morning, Prashant! Let\'s find your next role. ☕';
    } else if (hours >= 12 && hours < 17) {
      greetText = 'Good afternoon, Prashant! Ready to explore new career horizons? 🌟';
    } else if (hours >= 17 && hours < 22) {
      greetText = 'Good evening, Prashant! Time for a friendly job check-in. ✨';
    } else {
      greetText = 'Burning the midnight oil, Prashant? 💡 Let\'s track down that perfect gig.';
    }
    setGreeting(greetText);
  }, []);

  // 2. Debounced filters triggers fetch
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchJobsList();
    }, 300); // 300ms debounce
    return () => clearTimeout(timer);
  }, [search, location, remoteOnly, bookmarkedOnly, source, page]);

  useEffect(() => {
    fetchStats();
    if (activeTab === 'payloads') {
      fetchPayloads();
    }
  }, [activeTab]);

  // 3. Debounced notes auto-saver
  useEffect(() => {
    if (!selectedJob) return;
    
    // Notes only save if they are different from what was loaded on selection
    if (selectedJob.notes === selectedJobNotesOriginal) return;

    const delayDebounce = setTimeout(async () => {
      setSaveStatus('saving');
      try {
        const res = await fetch(`${BACKEND_URL}/api/jobs/${selectedJob.id}/notes`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ notes: selectedJob.notes })
        });
        const data = await res.json();
        if (data.success) {
          setSaveStatus('saved');
          setSelectedJobNotesOriginal(selectedJob.notes);
          // Sync changes in job list state
          setJobs(prevJobs => prevJobs.map(j => j.id === selectedJob.id ? { ...j, notes: selectedJob.notes } : j));
          setTimeout(() => setSaveStatus('idle'), 2000);
        } else {
          setSaveStatus('error');
        }
      } catch (err) {
        console.error('Error saving notes:', err);
        setSaveStatus('error');
      }
    }, 800); // 800ms debounce

    return () => clearTimeout(delayDebounce);
  }, [selectedJob?.notes]);

  const fetchJobsList = async () => {
    setLoadingJobs(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (location) params.append('location', location);
      if (remoteOnly) params.append('remote', 'true');
      if (bookmarkedOnly) params.append('bookmarked', 'true');
      if (source !== 'all') params.append('source', source);
      params.append('page', String(page));
      params.append('limit', String(limit));

      const res = await fetch(`${BACKEND_URL}/api/jobs?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setJobs(data.jobs);
        setTotalJobsCount(data.total);
        if (data.jobs.length > 0) {
          // If no job is selected, select the first one
          if (!selectedJob) {
            setSelectedJob(data.jobs[0]);
            setSelectedJobNotesOriginal(data.jobs[0].notes || '');
          } else {
            // Keep same job selected if it is in the list, but sync it
            const found = data.jobs.find((j: Job) => j.id === selectedJob.id);
            if (found) {
              // Only update if notes or bookmark changed from outside
              if (found.bookmarked !== selectedJob.bookmarked || found.notes !== selectedJob.notes) {
                setSelectedJob(found);
                setSelectedJobNotesOriginal(found.notes || '');
              }
            }
          }
        } else {
          setSelectedJob(null);
          setSelectedJobNotesOriginal('');
        }
      }
    } catch (err) {
      console.error('Error fetching jobs:', err);
    } finally {
      setLoadingJobs(false);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/jobs/stats`);
      const data = await res.json();
      if (data.success) {
        setStats(data.stats);
      }
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  };

  const fetchPayloads = async () => {
    setLoadingPayloads(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/payloads`);
      const data = await res.json();
      if (data.success) {
        setPayloads(data.payloads);
      }
    } catch (err) {
      console.error('Error fetching payloads:', err);
    } finally {
      setLoadingPayloads(false);
    }
  };

  const handleToggleBookmark = async (e: React.MouseEvent, jobId: string) => {
    e.stopPropagation(); // prevent card selection trigger
    try {
      const res = await fetch(`${BACKEND_URL}/api/jobs/${jobId}/bookmark`, { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        const isBookmarked = data.bookmarked;
        // Update job states in UI
        setJobs(prevJobs => prevJobs.map(j => j.id === jobId ? { ...j, bookmarked: isBookmarked ? 1 : 0 } : j));
        if (selectedJob && selectedJob.id === jobId) {
          setSelectedJob(prev => prev ? { ...prev, bookmarked: isBookmarked ? 1 : 0 } : null);
        }
        fetchStats();
      }
    } catch (err) {
      console.error('Error toggling bookmark:', err);
    }
  };

  const handleTriggerIngestion = async () => {
    setIngesting(true);
    setIngestionLogs([]);
    setIngestionRunTime(null);
    try {
      const res = await fetch(`${BACKEND_URL}/api/ingest`, { method: 'POST' });
      const data = await res.json();
      if (data.success && data.summary) {
        setIngestionLogs(data.summary.details);
        setIngestionRunTime(new Date().toLocaleTimeString());
        // Refresh stats and jobs list
        fetchStats();
        fetchJobsList();
      }
    } catch (err) {
      console.error('Error triggering ingestion:', err);
    } finally {
      setIngesting(false);
    }
  };

  const handleResetDatabase = async () => {
    if (!window.confirm('Are you sure you want to clear all jobs and raw payloads from the database?')) {
      return;
    }
    try {
      const res = await fetch(`${BACKEND_URL}/api/reset`, { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        alert(data.message);
        setSelectedJob(null);
        setSelectedJobNotesOriginal('');
        setJobs([]);
        setTotalJobsCount(0);
        fetchStats();
        if (activeTab === 'payloads') {
          fetchPayloads();
        }
      }
    } catch (err) {
      console.error('Error resetting database:', err);
    }
  };

  // 4. Human-readable relative time-ago formatter
  const getRelativeTimeAgo = (isoString: string | null): string => {
    if (!isoString) return 'N/A';
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHr = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHr / 24);

    if (diffSec < 60) return 'Just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffHr < 24) return `${diffHr}h ago`;
    if (diffDay === 1) return 'Yesterday';
    if (diffDay < 7) return `${diffDay} days ago`;
    
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  };

  // 5. Estimated read time indicator
  const estimateReadingTime = (text: string | null): string => {
    if (!text) return '1 min read';
    // Remove HTML tags to count actual words
    const plainText = text.replace(/<[^>]*>/g, ' ');
    const words = plainText.trim().split(/\s+/).length;
    const minutes = Math.max(1, Math.ceil(words / 220)); // Average human reading speed: 220 wpm
    return `${minutes} min read`;
  };

  // 6. Conversational fit prep advice parser
  const getInterviewPrepTips = (title: string, desc: string | null): string[] => {
    const tips: string[] = [];
    const fullText = `${title} ${desc || ''}`.toLowerCase();

    if (fullText.includes('typescript')) {
      tips.push('🔧 TypeScript AST, strict type guards, and generics are key. Review utility types and structural typing compiler configurations!');
    }
    if (fullText.includes('react')) {
      tips.push('⚛️ Expect hook optimization questions (useCallback, useMemo) and custom context state architecture patterns.');
    }
    if (fullText.includes('database') || fullText.includes('sqlite') || fullText.includes('sql') || fullText.includes('postgres')) {
      tips.push('🗄️ SQLite indexes, transaction safety, and WAL mode are central. Prepare to talk about database schema normalization & query optimization.');
    }
    if (fullText.includes('performance') || fullText.includes('latency') || fullText.includes('memory')) {
      tips.push('⚡ Latency profiles and node profiling diagnostics are mentioned. Highlight memory leak trace analysis & native event-loop structures.');
    }
    if (fullText.includes('security') || fullText.includes('cryptography') || fullText.includes('auth')) {
      tips.push('🔒 Focus is on securing API endpoints and TLS audits. Highlight OWASP Top 10 mitigation strategies & session persistence configs.');
    }
    if (fullText.includes('python')) {
      tips.push('🐍 Script automation and reliable ingestion pipeline designs are valued. Practice explaining modular scripting & logging structures.');
    }
    
    // Add default tip if none matched
    if (tips.length === 0) {
      tips.push('💡 Preparation Tip: Review this company\'s core product lines. Practice explaining your latest major system design project and tech stack trade-offs.');
    }

    return tips;
  };

  const handleSelectJob = (job: Job) => {
    setSelectedJob(job);
    setSelectedJobNotesOriginal(job.notes || '');
    setSaveStatus('idle'); // Reset note save status
  };

  const totalPages = Math.ceil(totalJobsCount / limit);

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <div className="header-content">
          <div className="logo-section">
            <div className="logo-icon">A</div>
            <span className="logo-text">Acdyon Jobs</span>
            <span className="logo-badge">Ingestion Hub</span>
          </div>
          <nav className="header-nav">
            <button 
              className={`nav-btn ${activeTab === 'jobs' ? 'active' : ''}`}
              onClick={() => setActiveTab('jobs')}
            >
              <BriefcaseIcon /> Job Board
            </button>
            <button 
              className={`nav-btn ${activeTab === 'diagnostics' ? 'active' : ''}`}
              onClick={() => setActiveTab('diagnostics')}
            >
              <TerminalIcon /> Ingestion Panel
            </button>
            <button 
              className={`nav-btn ${activeTab === 'payloads' ? 'active' : ''}`}
              onClick={() => setActiveTab('payloads')}
            >
              <DatabaseIcon /> Audits & Logs
            </button>
            
            <button 
              className="theme-toggle-btn nav-btn"
              onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}
              title={theme === 'dark' ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
              <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Main content body */}
      <main className="main-content">
        
        {/* Tab 1: Job Board */}
        {activeTab === 'jobs' && (
          <>
            {/* Dynamic Greeting */}
            {greeting && (
              <div className="welcome-greeting">
                {greeting}
              </div>
            )}

            {/* Search Filters with Sentinel Grid borders */}
            <div className="grid-container-tech" style={{ background: 'transparent', border: 'none' }}>
              <span className="grid-corner-plus tl">+</span>
              <span className="grid-corner-plus tr">+</span>
              <span className="grid-corner-plus bl">+</span>
              <span className="grid-corner-plus br">+</span>
              <div className="filter-bar">
                <div className="filter-input-group">
                  <SearchIcon />
                  <input 
                    type="text" 
                    className="filter-input" 
                    placeholder="Search job title, company, description..." 
                    value={search}
                    onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                  />
                </div>
                <div className="filter-input-group">
                  <MapPinIcon />
                  <input 
                    type="text" 
                    className="filter-input" 
                    placeholder="Location (e.g. SF, Remote, Berlin)..." 
                    value={location}
                    onChange={(e) => { setLocation(e.target.value); setPage(1); }}
                  />
                </div>
                <select 
                  className="filter-select"
                  value={source}
                  onChange={(e) => { setSource(e.target.value); setPage(1); }}
                >
                  <option value="all">All Sources</option>
                  <option value="real">Real (Arbeitnow)</option>
                  <option value="mock">Mock Listings</option>
                </select>
                <label className="filter-toggle">
                  <input 
                    type="checkbox" 
                    className="filter-checkbox"
                    checked={remoteOnly}
                    onChange={(e) => { setRemoteOnly(e.target.checked); setPage(1); }}
                  />
                  <div className="toggle-switch"></div>
                  <span>Remote Only</span>
                </label>
                
                {/* Humanised Bookmark Filter */}
                <label className="filter-toggle" style={{ borderLeft: '1px solid var(--border-color)', paddingLeft: '1rem' }}>
                  <input 
                    type="checkbox" 
                    className="filter-checkbox"
                    checked={bookmarkedOnly}
                    onChange={(e) => { setBookmarkedOnly(e.target.checked); setPage(1); }}
                  />
                  <div className="toggle-switch" style={{ background: bookmarkedOnly ? '#fbbf24' : '#374151' }}></div>
                  <span style={{ color: bookmarkedOnly ? '#fbbf24' : 'var(--text-secondary)' }}>Bookmarked Starred</span>
                </label>
              </div>
            </div>

            {/* Job Board Split Layout */}
            <div className="board-grid">
              
              {/* Left Jobs List */}
              <div className="list-panel">
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  <span>Showing {jobs.length} of {totalJobsCount} jobs</span>
                  {stats && stats.circuitBreakers.real.status === 'OPEN' && (
                    <span style={{ color: 'var(--error-color)', fontWeight: 'bold' }}>⚠️ Ingestion Paused</span>
                  )}
                </div>
                
                <div className="jobs-list-scroll">
                  {loadingJobs ? (
                    <div className="loader-container">
                      <RefreshIcon className="spinner" />
                      <span>Loading listings...</span>
                    </div>
                  ) : jobs.length === 0 ? (
                    <div className="detail-empty">
                      <BriefcaseIcon />
                      <p>{bookmarkedOnly ? "You haven't bookmarked any jobs yet. Star some jobs to track them!" : "No job listings found matching filters."}</p>
                    </div>
                  ) : (
                    jobs.map((job) => (
                      <div 
                        key={job.id} 
                        className={`job-card ${selectedJob?.id === job.id ? 'selected' : ''}`}
                        onClick={() => handleSelectJob(job)}
                      >
                        <div className="card-top-layout">
                          <div 
                            className="company-logo-badge"
                            style={{ background: getCompanyColorClass(job.company) }}
                          >
                            {getCompanyInitials(job.company)}
                          </div>
                          <div className="card-header-content">
                            <div className="card-header">
                              <h3 className="card-title">{job.title}</h3>
                              <div className="card-actions">
                                <button 
                                  onClick={(e) => handleToggleBookmark(e, job.id)}
                                  className="bookmark-btn"
                                >
                                  {job.bookmarked === 1 ? <StarFilledIcon /> : <StarEmptyIcon />}
                                </button>
                                <span className={`source-badge ${job.source}`}>
                                  {job.source}
                                </span>
                              </div>
                            </div>
                            <div className="card-company">{job.company}</div>
                          </div>
                        </div>
                        
                        <div className="card-meta">
                          <div className="meta-item">
                            <MapPinIcon />
                            <span>{job.location || 'Remote'}</span>
                          </div>
                          {job.remote === 1 && (
                            <div className="meta-item remote">
                              <GlobeIcon />
                              <span>Remote</span>
                            </div>
                          )}
                          <div className="meta-item">
                            <CalendarIcon />
                            <span>{getRelativeTimeAgo(job.published_at)}</span>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Pagination Controls */}
                {totalPages > 1 && (
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', alignItems: 'center', marginTop: '0.5rem' }}>
                    <button 
                      className="nav-btn" 
                      disabled={page === 1}
                      onClick={() => setPage(p => Math.max(1, p - 1))}
                      style={{ padding: '0.35rem 0.75rem' }}
                    >
                      <ChevronLeftIcon />
                    </button>
                    <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                      Page {page} of {totalPages}
                    </span>
                    <button 
                      className="nav-btn" 
                      disabled={page === totalPages}
                      onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                      style={{ padding: '0.35rem 0.75rem' }}
                    >
                      <ChevronRightIcon />
                    </button>
                  </div>
                )}
              </div>

              {/* Right Detail Viewer */}
              <div className="detail-panel">
                <span className="grid-corner-plus tl">+</span>
                <span className="grid-corner-plus tr">+</span>
                <span className="grid-corner-plus bl">+</span>
                <span className="grid-corner-plus br">+</span>
                {selectedJob ? (
                  <div className="detail-container">
                    <div className="detail-header">
                      <div className="detail-title-section">
                        <h1 className="detail-title">{selectedJob.title}</h1>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <button 
                            onClick={(e) => handleToggleBookmark(e, selectedJob.id)}
                            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', cursor: 'pointer', display: 'flex', padding: '0.5rem', borderRadius: '0.5rem', transition: 'all 0.2s' }}
                            title={selectedJob.bookmarked === 1 ? "Remove from starred watchlist" : "Add to starred watchlist"}
                          >
                            {selectedJob.bookmarked === 1 ? <StarFilledIcon /> : <StarEmptyIcon />}
                          </button>
                          <span className={`source-badge ${selectedJob.source}`} style={{ fontSize: '0.8rem', padding: '0.25rem 0.6rem' }}>
                            {selectedJob.source}
                          </span>
                        </div>
                      </div>
                      <div className="detail-company">{selectedJob.company}</div>
                      <div className="detail-meta-grid">
                        <div className="meta-item">
                          <MapPinIcon />
                          <span>{selectedJob.location || 'Remote'}</span>
                        </div>
                        {selectedJob.employment_type && (
                          <div className="meta-item">
                            <BriefcaseIcon />
                            <span>{selectedJob.employment_type}</span>
                          </div>
                        )}
                        <div className="meta-item">
                          <CalendarIcon />
                          <span>Published {getRelativeTimeAgo(selectedJob.published_at)}</span>
                        </div>
                        <div className="meta-item">
                          <ClockIcon />
                          <span>{estimateReadingTime(selectedJob.description)}</span>
                        </div>
                        <a 
                          href={selectedJob.url} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="apply-btn"
                          style={{ marginLeft: 'auto' }}
                        >
                          Open Original Job Board <ChevronRightIcon />
                        </a>
                      </div>
                    </div>

                    {/* Humanised Personal Notepad section */}
                    <div className="notepad-card">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                        <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '0.95rem', fontWeight: '600', color: 'var(--notepad-text)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                          ✍️ Personal Job Diary & Interview Notes
                        </h4>
                        <span style={{ fontSize: '0.75rem', color: saveStatus === 'error' ? 'var(--error-color)' : 'var(--text-muted)' }}>
                          {saveStatus === 'saving' && 'Saving notes...'}
                          {saveStatus === 'saved' && 'Saved! (Auto-persisted to SQLite)'}
                          {saveStatus === 'error' && 'Error saving notes'}
                          {saveStatus === 'idle' && 'Saved'}
                        </span>
                      </div>
                      <textarea
                        className="notepad-textarea"
                        placeholder="Write down personal notes for this application (e.g. Salary expectations, Interview dates, Contact details, Follow-up notes)..."
                        value={selectedJob.notes || ''}
                        onChange={(e) => setSelectedJob(prev => prev ? { ...prev, notes: e.target.value } : null)}
                      />
                    </div>

                    {/* Interview Prep tips section */}
                    <div className="prep-card">
                      <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '0.95rem', fontWeight: '600', color: 'var(--prep-title-color)', marginBottom: '0.5rem' }}>
                        💡 Custom Interview Prep & Fit Tips
                      </h4>
                      <ul>
                        {getInterviewPrepTips(selectedJob.title, selectedJob.description).map((tip, idx) => (
                          <li key={idx}>{tip}</li>
                        ))}
                      </ul>
                    </div>
                    
                    <div className="detail-section">
                      <h3 className="detail-section-title">Job Description</h3>
                      {selectedJob.description ? (
                        <div 
                          className="detail-description"
                          dangerouslySetInnerHTML={{ __html: selectedJob.description }}
                        />
                      ) : (
                        <p style={{ color: 'var(--text-muted)' }}>No description provided for this job listing.</p>
                      )}
                    </div>

                    <div className="detail-section" style={{ marginTop: '1rem', borderTop: '1px dashed var(--border-color)', paddingTop: '1.5rem' }}>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        <div><strong>Content Hash:</strong> <code style={{ fontSize: '0.75rem', padding: '2px 4px' }}>{selectedJob.content_hash.substring(0, 16)}...</code></div>
                        <div><strong>Fetched:</strong> {getRelativeTimeAgo(selectedJob.fetched_at)} ({formatDateTime(selectedJob.fetched_at)})</div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="detail-empty">
                    <BriefcaseIcon />
                    <h2>No Job Selected</h2>
                    <p>Select a job from the list on the left to read its complete description, prep tips, and personal application diaries.</p>
                  </div>
                )}
              </div>

            </div>
          </>
        )}

        {/* Tab 2: Control / Diagnostics Panel */}
        {activeTab === 'diagnostics' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            
            {/* System Status Indicators */}
            {stats ? (
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-info">
                    <span className="stat-label">Total Listings</span>
                    <span className="stat-value">{stats.totalJobs}</span>
                  </div>
                  <div className="stat-icon indigo">
                    <BriefcaseIcon />
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-info">
                    <span className="stat-label">Real Ingests</span>
                    <span className="stat-value">{stats.realJobs}</span>
                  </div>
                  <div className="stat-icon blue">
                    <GlobeIcon />
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-info">
                    <span className="stat-label">Mock Listings</span>
                    <span className="stat-value">{stats.mockJobs}</span>
                  </div>
                  <div className="stat-icon purple">
                    <DatabaseIcon />
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-info">
                    <span className="stat-label">Last Ingest Run</span>
                    <span className="stat-value" style={{ fontSize: stats.lastIngestedAt ? '0.95rem' : '1.75rem', marginTop: '0.25rem' }}>
                      {stats.lastIngestedAt ? getRelativeTimeAgo(stats.lastIngestedAt) : 'Never'}
                    </span>
                  </div>
                  <div className="stat-icon green">
                    <ClockIcon />
                  </div>
                </div>
              </div>
            ) : (
              <div className="loader-container">
                <RefreshIcon className="spinner" />
                <span>Loading system stats...</span>
              </div>
            )}

            {/* Circuit Breaker Status Grid */}
            <div className="breaker-section">
              <h2 style={{ fontFamily: 'var(--font-heading)', fontWeight: '600' }}>Circuit Breaker Health</h2>
              {stats ? (
                <div className="breaker-grid">
                  {Object.entries(stats.circuitBreakers).map(([providerName, breaker]) => (
                    <div key={providerName} className="breaker-card">
                      <div className="breaker-header">
                        <span className="breaker-title">{providerName} Provider</span>
                        <span className={`breaker-status-badge ${breaker.status.toLowerCase()}`}>
                          {breaker.status}
                        </span>
                      </div>
                      <div className="breaker-details">
                        <div className="breaker-detail-row">
                          <span>Consecutive Failures:</span>
                          <strong>{breaker.consecutiveFailures} / {stats.config.maxRetries + 1}</strong>
                        </div>
                        <div className="breaker-detail-row">
                          <span>Last Failure Time:</span>
                          <strong>{breaker.lastFailureTime ? formatDateTime(new Date(breaker.lastFailureTime).toISOString()) : 'None'}</strong>
                        </div>
                        <div className="breaker-detail-row">
                          <span>Cooldown Threshold:</span>
                          <strong>{stats.config.requestTimeout} ms</strong>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p>Breaker details unavailable.</p>
              )}
            </div>

            {/* Manual Admin Control Panel */}
            <div className="control-container">
              
              <div className="control-card">
                <h3 className="control-title">Ingestion Control</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  Trigger an on-demand job crawling cycle. This iterates over the providers, obeys target robots.txt configurations, performs fetches, and filters duplicates.
                </p>
                <div className="control-btn-group">
                  <button 
                    className="action-btn primary"
                    onClick={handleTriggerIngestion}
                    disabled={ingesting || (stats?.config.ingestionDisabled)}
                  >
                    {ingesting ? (
                      <>
                        <RefreshIcon className="spinner" />
                        <span>Running crawl...</span>
                      </>
                    ) : (
                      <>
                        <ClockIcon />
                        <span>Run Ingestion Crawl</span>
                      </>
                    )}
                  </button>
                  <button 
                    className="action-btn danger"
                    onClick={handleResetDatabase}
                  >
                    <TrashIcon />
                    <span>Wipe Database</span>
                  </button>
                </div>
                {stats?.config.ingestionDisabled && (
                  <div style={{ color: 'var(--error-color)', fontSize: '0.8rem', display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
                    <span>⚠️ Global Kill Switch (INGESTION_DISABLED) is active. Inbound fetches are blocked.</span>
                  </div>
                )}
              </div>

              <div className="control-card">
                <h3 className="control-title">Crawl Execution Log {ingestionRunTime && <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>({ingestionRunTime})</span>}</h3>
                <div className="ingest-log">
                  {ingesting ? (
                    <div className="log-entry">
                      [INFO] Ingestion orchestrator started. Running politeness jitter delays and loading UA profiles...
                    </div>
                  ) : ingestionLogs.length === 0 ? (
                    <div className="log-entry" style={{ color: 'var(--text-muted)' }}>
                      [READY] Logs are empty. Trigger a crawl run to view execution audits.
                    </div>
                  ) : (
                    ingestionLogs.map((log, idx) => (
                      <div key={idx} className={`log-entry ${log.success ? 'success' : 'error'}`}>
                        {log.skipped ? (
                          <span>[SKIPPED] Provider "{log.provider}": {log.error}</span>
                        ) : log.success ? (
                          <span>[SUCCESS] Provider "{log.provider}": Fetched {log.jobsFetched} jobs, saved {log.jobsSaved} new listings.</span>
                        ) : (
                          <span>[FAILURE] Provider "{log.provider}": Ingest failed. Error: {log.error}</span>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>

          </div>
        )}

        {/* Tab 3: Audits & Raw Payloads */}
        {activeTab === 'payloads' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 style={{ fontFamily: 'var(--font-heading)', fontWeight: '600' }}>Raw API Payload Audit</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  Auditing raw HTTP response bodies stored from the latest API crawls for troubleshooting schema shifts.
                </p>
              </div>
              <button className="nav-btn" onClick={fetchPayloads} style={{ padding: '0.5rem 1rem' }}>
                <RefreshIcon /> Refresh logs
              </button>
            </div>

            {loadingPayloads ? (
              <div className="loader-container">
                <RefreshIcon className="spinner" />
                <span>Loading payload archive...</span>
              </div>
            ) : payloads.length === 0 ? (
              <div className="detail-empty">
                <DatabaseIcon />
                <h2>No Payloads Archived</h2>
                <p>Run Ingestion crawls to download and log raw crawler payloads from real sources.</p>
              </div>
            ) : (
              <div className="payloads-list">
                {payloads.map((p) => {
                  const isExpanded = expandedPayloadId === p.id;
                  return (
                    <div key={p.id} className="payload-card">
                      <div 
                        className="payload-header"
                        onClick={() => setExpandedPayloadId(isExpanded ? null : p.id)}
                      >
                        <div className="payload-provider">
                          <span className={`source-badge ${p.providerName}`}>
                            {p.providerName}
                          </span>
                          <span>Payload ID: #{p.id}</span>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>({(p.payloadLength / 1024).toFixed(1)} KB)</span>
                        </div>
                        <span className="payload-time">{getRelativeTimeAgo(p.fetchedAt)} ({new Date(p.fetchedAt).toLocaleTimeString()})</span>
                      </div>
                      {isExpanded && (
                        <div className="payload-body-wrapper">
                          <pre className="payload-code">
                            {typeof p.payload === 'object' 
                              ? JSON.stringify(p.payload, null, 2) 
                              : p.payload}
                          </pre>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

      </main>
    </div>
  );
}

const formatDateTime = (isoString: string | null) => {
  if (!isoString) return 'N/A';
  return new Date(isoString).toLocaleString();
};

export default App;
