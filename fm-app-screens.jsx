// FriendMarket prototype — screens.

// ---------- AUTH ----------
const FM_PW_RULES = [
  { label: 'At least 8 characters',         test: (p) => p.length >= 8 },
  { label: 'At least one uppercase letter',  test: (p) => /[A-Z]/.test(p) },
  { label: 'At least one lowercase letter',  test: (p) => /[a-z]/.test(p) },
  { label: 'At least one number',            test: (p) => /[0-9]/.test(p) },
  { label: 'At least one special character', test: (p) => /[^A-Za-z0-9]/.test(p) },
];

function PasswordRules({ password }) {
  if (!password) return null;
  return (
    <ul style={{ margin: '6px 0 0', padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 3 }}>
      {FM_PW_RULES.map((r) => {
        const ok = r.test(password);
        return (
          <li key={r.label} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12,
            color: ok ? 'var(--accent-2)' : 'var(--muted)' }}>
            <span style={{ fontSize: 10, lineHeight: 1 }}>{ok ? '✔' : '○'}</span>
            {r.label}
          </li>
        );
      })}
    </ul>
  );
}

function PasswordInput({ value, onChange, placeholder }) {
  const [show, setShow] = React.useState(false);
  return (
    <div style={{ position: 'relative' }}>
      <input className="fm-input" type={show ? 'text' : 'password'} value={value}
        placeholder={placeholder} style={{ paddingRight: 38 }}
        onChange={onChange} />
      <button type="button" onClick={() => setShow((s) => !s)}
        style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
          background: 'none', border: 'none', cursor: 'pointer', padding: 0,
          color: 'var(--muted)', fontSize: 15, lineHeight: 1 }}
        aria-label={show ? 'Hide password' : 'Show password'}>
        {show ? '🙈' : '👁'}
      </button>
    </div>
  );
}

function AuthScreen({ onAuth }) {
  const [mode, setMode] = React.useState('register');
  const [step, setStep] = React.useState('form'); // 'form' | 'check-email' | 'forgot' | 'forgot-sent'
  const [username, setUsername] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [err, setErr] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  const pwValid = FM_PW_RULES.every((r) => r.test(password));

  const submitForm = async (e) => {
    e.preventDefault();
    setErr('');
    const u = username.trim();
    const em = email.trim();

    if (mode === 'signin') {
      if (!em || !password) { setErr('Enter your email and password.'); return; }
      setLoading(true);
      const { data, error } = await window.FM_SB.auth.signInWithPassword({ email: em, password });
      setLoading(false);
      if (error) { setErr(error.status === 429 ? 'Too many attempts — please wait a few minutes and try again.' : error.message); return; }
      const meta = data.user.user_metadata;
      onAuth({ username: meta.username || em, email: em, presence: 'online', status: meta.status || '', isAdmin: !!meta.isAdmin });
      return;
    }

    // register
    if (!u) { setErr('Pick a username.'); return; }
    if (/\s/.test(u)) { setErr('No spaces — use letters, numbers or _'); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { setErr('Enter a valid email address.'); return; }
    if (!pwValid) { setErr('Please meet all password requirements.'); return; }

    setLoading(true);
    const { error } = await window.FM_SB.auth.signUp({
      email: em, password,
      options: {
        data: { username: u, status: '' },
        emailRedirectTo: 'https://konekote.github.io/friendmarket',
      },
    });
    setLoading(false);
    if (error) { setErr(error.message); return; }
    setStep('check-email');
  };

  const resend = async () => {
    setErr('');
    await window.FM_SB.auth.resend({ type: 'signup', email: email.trim() });
    setErr('Resent! Check your inbox.');
  };

  const sendReset = async (e) => {
    e.preventDefault();
    setErr('');
    const em = email.trim();
    if (!em) { setErr('Enter your email address.'); return; }
    setLoading(true);
    await window.FM_SB.auth.resetPasswordForEmail(em, {
      redirectTo: 'https://konekote.github.io/friendmarket',
    });
    setLoading(false);
    setStep('forgot-sent');
  };

  return (
    <div className="fm-auth fm-win">
      <div className="fm-titlebar">
        <span className="fm-tb-title"><Hug size={15} /> FriendMarket</span>
        <WinButtons variant="main" />
      </div>
      <div className="fm-auth-body">
        <div className="fm-auth-hero">
          <div className="mark"><Hug size={40} /></div>
          <h1>Friend<b>Market</b></h1>
          <p>Find someone to talk to about anything.</p>
        </div>

        {step === 'forgot-sent' ? (
          <div className="fm-fields" style={{ textAlign: 'center', gap: 12 }}>
            <h2 style={{ margin: '0 0 4px', fontSize: 16 }}>Check your email</h2>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)' }}>
              We sent a password reset link to <b style={{ color: 'var(--ink)' }}>{email}</b>.<br />
              Click it to choose a new password.
            </p>
            <button type="button" className="fm-linkbtn" onClick={() => { setStep('form'); setMode('signin'); setErr(''); }}>Back to sign in</button>
          </div>
        ) : step === 'forgot' ? (
          <form className="fm-fields" onSubmit={sendReset}>
            <p style={{ margin: '0 0 4px', fontSize: 13, color: 'var(--muted)' }}>Enter your email and we will send you a reset link.</p>
            <div>
              <label>Email</label>
              <input className="fm-input" type="email" value={email} autoFocus placeholder="you@email.com"
                onChange={(e) => { setEmail(e.target.value); setErr(''); }} />
            </div>
            {err && <p className="fm-err">{err}</p>}
            <button className="fm-btn fm-btn--primary" type="submit" disabled={loading}>
              {loading ? 'Sending…' : 'Send reset link'}
            </button>
            <button type="button" className="fm-linkbtn" style={{ textAlign: 'center' }}
              onClick={() => { setStep('form'); setMode('signin'); setErr(''); }}>Back to sign in</button>
          </form>
        ) : step === 'check-email' ? (
          <div className="fm-fields" style={{ textAlign: 'center', gap: 12 }}>
            <h2 style={{ margin: '0 0 4px', fontSize: 16 }}>Check your email</h2>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)' }}>
              We sent a confirmation link to <b style={{ color: 'var(--ink)' }}>{email}</b>.<br />
              Click it to activate your account, then come back and sign in.
            </p>
            {err && <p className="fm-err" style={{ textAlign: 'center' }}>{err}</p>}
            <button type="button" className="fm-linkbtn" onClick={resend}>Resend email</button>
            <span style={{ color: 'var(--muted)', fontSize: 12 }}> · </span>
            <button type="button" className="fm-linkbtn" onClick={() => { setStep('form'); setMode('signin'); setErr(''); }}>Back to sign in</button>
          </div>
        ) : (
          <React.Fragment>
            {window.location.hostname === 'localhost' && (
              <button type="button" className="fm-btn fm-btn--primary" style={{ marginBottom: 12, width: '100%', background: '#1e3a1e', borderColor: '#2d6a2d', color: '#6fcf6f' }}
                onClick={() => onAuth({ username: 'demo_user', email: 'demo@localhost', presence: 'online', status: 'just testing things', isAdmin: true })}>
                Demo login (localhost only)
              </button>
            )}
            <div className="fm-tabs">
              <button className={mode === 'register' ? 'is-on' : ''} onClick={() => { setMode('register'); setErr(''); }}>Create account</button>
              <button className={mode === 'signin' ? 'is-on' : ''} onClick={() => { setMode('signin'); setErr(''); }}>Sign in</button>
            </div>
            <form className="fm-fields" onSubmit={submitForm}>
              {mode === 'register' && (
                <div>
                  <label>Username</label>
                  <input className="fm-input" value={username} autoFocus placeholder="e.g. dialup_dusk"
                    onChange={(e) => { setUsername(e.target.value); setErr(''); }} />
                </div>
              )}
              <div>
                <label>Email</label>
                <input className="fm-input" type="email" value={email} autoFocus={mode === 'signin'} placeholder="you@email.com"
                  onChange={(e) => { setEmail(e.target.value); setErr(''); }} />
              </div>
              <div>
                <label>Password</label>
                <PasswordInput value={password} placeholder={mode === 'register' ? 'create a password' : 'your password'}
                  onChange={(e) => { setPassword(e.target.value); setErr(''); }} />
                {mode === 'register' && <PasswordRules password={password} />}
              </div>
              {err && <p className="fm-err">{err}</p>}
              <button className="fm-btn fm-btn--primary" type="submit" disabled={loading} style={{ marginTop: 4 }}>
                {loading ? 'Please wait…' : (mode === 'register' ? 'Create account' : 'Sign in')}
              </button>
              {mode === 'signin' && (
                <button type="button" className="fm-linkbtn" style={{ textAlign: 'center', marginTop: 2 }}
                  onClick={() => { setStep('forgot'); setErr(''); }}>Forgot password?</button>
              )}
            </form>
          </React.Fragment>
        )}
      </div>
    </div>
  );
}

// ---------- ME BAR ----------
function MeBar({ account, onSetStatus, onSetPresence }) {
  const [val, setVal] = React.useState(account.status || '');
  const [editing, setEditing] = React.useState(false);
  const inputRef = React.useRef(null);
  React.useEffect(() => { setVal(account.status || ''); }, [account.status]);
  React.useEffect(() => { if (editing && inputRef.current) inputRef.current.focus(); }, [editing]);
  const commit = () => { onSetStatus(val.trim()); setEditing(false); };
  return (
    <div className="fm-mebar">
      <PresenceDropdown presence={account.presence} onChange={onSetPresence} />
      <span className="fm-me-name" style={{ color: window.fmColorFor(account.username) }}>{account.username}</span>
      {editing ? (
        <div className="fm-status-wrap is-editing">
          <input ref={inputRef} className="fm-status-edit" value={val} maxLength={50} placeholder="share a status message…"
            onChange={(e) => setVal(e.target.value)}
            onBlur={() => commit()}
            onKeyDown={(e) => { if (e.key === 'Enter') e.target.blur(); if (e.key === 'Escape') { setVal(account.status || ''); e.target.blur(); } }} />
          <button className="fm-status-go fm-btn fm-btn--primary fm-btn--sm"
            onPointerDown={(e) => { e.preventDefault(); commit(); }}>Post</button>
        </div>
      ) : (
        <button className={'fm-status-show' + (val ? '' : ' is-empty')} onClick={() => setEditing(true)}>
          {val || 'share a status message…'}
        </button>
      )}
    </div>
  );
}

// ---------- COMPOSE MODAL ----------
function ComposeModal({ onPost, onClose, hidden, onMinimize }) {
  const [title, setTitle] = React.useState('');
  const [desc, setDesc] = React.useState('');
  const [format, setFormat] = React.useState('written');
  const [category, setCategory] = React.useState('');
  const post = () => {
    const t = title.trim();
    if (!t || !category) return;
    onPost({ title: t, desc: desc.trim() || 'Reach out if this sounds like your kind of chat.', format, category });
    onClose();
  };

  return (
    <div className={'fm-backdrop' + (hidden ? ' is-hidden' : '')}>
      <div className="fm-modal fm-win">
        <div className="fm-titlebar">
          <span className="fm-tb-title"><Hug size={15} /> Post a new topic</span>
          <WinButtons variant="popup" onMinimize={onMinimize} onClose={onClose} />
        </div>
        <div className="fm-modal-body">
          <div className="fm-compose-fields">
            <div>
              <label className="fm-clabel">What do you want to talk about? <i className="req">*</i></label>
              <input className="fm-input" value={title} autoFocus placeholder="Give your topic a clear title" onChange={(e) => setTitle(e.target.value)} />
            </div>
            <input className="fm-input" value={desc} placeholder="Add a little detail (optional)" onChange={(e) => setDesc(e.target.value)} />
          </div>
          <div className="fm-compose-foot">
            <FmtToggle value={format} onChange={setFormat} />
            <select className="fm-native fm-native--accent" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="">Pick a category… *</option>
              {window.FM_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="fm-modal-foot">
            <button className="fm-btn fm-btn--primary" onClick={post} disabled={!title.trim() || !category}>Post it</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------- REPORT MODAL ----------
const FM_REPORT_REASONS = [
  { id: 'illegal',    label: 'Illegal content',                severity: 'high' },
  { id: 'violence',  label: 'Violence or hate speech',         severity: 'high' },
  { id: 'sexual',    label: 'Sexual content',                  severity: 'high' },
  { id: 'harassment',label: 'Harassment or unwanted contact',  severity: 'high' },
  { id: 'spam',      label: 'Spam or scam',                    severity: 'low'  },
  { id: 'dislike',   label: "I just don't like it",            severity: 'low'  },
];

function ReportModal({ target, onClose, onReport, onBlock }) {
  const [step, setStep] = React.useState('reason');
  const [reason, setReason] = React.useState('');

  const submit = () => {
    const r = FM_REPORT_REASONS.find((x) => x.id === reason);
    onReport(r.id, r.severity);
    setStep('thanks');
  };

  return (
    <div className="fm-backdrop">
      <div className="fm-modal fm-win" style={{ maxWidth: 380 }}>
        <div className="fm-titlebar">
          <span className="fm-tb-title">Report</span>
          <WinButtons variant="popup" onClose={onClose} />
        </div>
        <div className="fm-modal-body">
          {step === 'reason' ? (
            <React.Fragment>
              <p style={{ margin: '0 0 14px', color: 'var(--text)' }}>Why are you reporting this?</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {FM_REPORT_REASONS.map((r) => (
                  <label key={r.id} style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: 14 }}>
                    <input type="radio" name="report-reason" value={r.id} checked={reason === r.id} onChange={() => setReason(r.id)} />
                    {r.label}
                  </label>
                ))}
              </div>
              <button className="fm-btn fm-btn--primary" disabled={!reason} onClick={submit} style={{ marginTop: 18, width: '100%' }}>Submit report</button>
            </React.Fragment>
          ) : (
            <React.Fragment>
              <p style={{ margin: '0 0 6px', color: 'var(--text)', fontWeight: 600 }}>Thanks for letting us know.</p>
              <p style={{ margin: '0 0 18px', color: 'var(--muted)', fontSize: 13 }}>We will review this as soon as possible.</p>
              <p style={{ margin: '0 0 12px', color: 'var(--text)', fontSize: 14 }}>Would you also like to block <b style={{ color: window.fmColorFor(target.name) }}>{target.name}</b>?</p>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="fm-btn fm-btn--danger" onClick={() => { onBlock(target.name); onClose(); }}>Block {target.name}</button>
                <button className="fm-btn fm-btn--ghost" onClick={onClose}>No thanks</button>
              </div>
            </React.Fragment>
          )}
        </div>
      </div>
    </div>
  );
}

// ---------- TOPIC ROW ----------
function TopicMenu({ topic, onReport, onBlock }) {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef(null);
  React.useEffect(() => {
    if (!open) return;
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [open]);
  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button type="button" aria-label="More options"
        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', fontSize: 17, lineHeight: 1, padding: '2px 5px', borderRadius: 4 }}
        onClick={(e) => { e.stopPropagation(); setOpen((o) => !o); }}>
        {'⋯'}
      </button>
      {open && (
        <div style={{ position: 'absolute', right: 0, top: '100%', background: 'var(--panel)', border: '1px solid var(--line)', borderRadius: 8, padding: '4px 0', minWidth: 148, zIndex: 20, boxShadow: '0 4px 14px rgba(0,0,0,0.13)' }}>
          {onReport && (
            <button type="button" style={{ display: 'block', width: '100%', textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer', padding: '8px 14px', fontSize: 13, color: 'var(--danger, #c0392b)' }}
              onClick={() => { setOpen(false); onReport({ type: 'topic', id: topic.id, name: topic.name, title: topic.title }); }}>
              Report
            </button>
          )}
          {onBlock && (
            <button type="button" style={{ display: 'block', width: '100%', textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer', padding: '8px 14px', fontSize: 13, color: 'var(--danger, #c0392b)' }}
              onClick={() => { setOpen(false); onBlock(topic.name); }}>
              Block
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function TopicRow({ topic, onReach, onDelete, requested, compact, onReport, onBlock }) {
  const mine = topic.mine;
  const r = topic.replies || 0;
  return (
    <article className={'fm-row' + (mine ? ' is-mine' : '')}>
      <div className="fm-im-side">
        {!compact && <HugAva />}
        <Badge format={topic.format} />
        <span className="fm-im-time">{window.fmTimeLabel(topic.ts)}</span>
      </div>
      <div className="fm-body-c">
        <div className="fm-meta">
          <IDot presence={topic.presence} />
          <UserName name={topic.name} />
          <span className="fm-mstatus">{topic.status}</span>
        </div>
        <h3 className="fm-title">{topic.title}</h3>
        {!compact && <p className="fm-desc">{topic.desc}</p>}
        <div className="fm-foot">
          <Badge format={topic.format} />
          <span className="fm-replies"><b>{r}</b> {r === 1 ? 'friend reached out' : 'friends reached out'}</span>
        </div>
      </div>
      <div style={{ position: 'absolute', top: 10, right: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
        <span className="fm-time" style={{ position: 'static' }}>{window.fmTimeLabel(topic.ts)}</span>
        {!mine && (onReport || onBlock) && <TopicMenu topic={topic} onReport={onReport} onBlock={onBlock} />}
      </div>
      {mine && onDelete && (
        <button type="button" className="fm-btn fm-btn--ghost fm-btn--sm fm-btn--danger fm-cta" onClick={() => onDelete(topic.id)}>Delete</button>
      )}
      {!mine && (
        requested
          ? <span className="fm-cta fm-status-pill fm-status-pill--accepted">{'✔'} requested</span>
          : <button className="fm-btn fm-btn--primary fm-cta" onClick={() => onReach(topic)}>Let's talk!</button>
      )}
    </article>
  );
}

// ---------- PAGINATION ----------
function Pager({ page, pages, onPage }) {
  if (pages <= 1) return null;
  // windowed page numbers with ellipsis
  const nums = [];
  const push = (n) => nums.push(n);
  const win = 1;
  for (let i = 1; i <= pages; i++) {
    if (i === 1 || i === pages || (i >= page - win && i <= page + win)) push(i);
    else if (nums[nums.length - 1] !== '…') push('…');
  }
  return (
    <div className="fm-pager">
      <button className="nav" disabled={page === 1} onClick={() => onPage(page - 1)}>{'‹'} Prev</button>
      {nums.map((n, i) => n === '…'
        ? <span key={'e' + i} className="gap">…</span>
        : <button key={n} className={n === page ? 'is-on' : ''} onClick={() => onPage(n)}>{n}</button>)}
      <button className="nav" disabled={page === pages} onClick={() => onPage(page + 1)}>Next {'›'}</button>
    </div>
  );
}

function PagedList({ items, perPage, render, empty, containerClass, resetKey }) {
  const size = perPage || 10;
  const [page, setPage] = React.useState(1);
  const pages = Math.max(1, Math.ceil(items.length / size));
  React.useEffect(() => { setPage(1); }, [resetKey]);
  React.useEffect(() => { if (page > pages) setPage(pages); }, [pages, page]);
  if (items.length === 0) return empty;
  const slice = items.slice((page - 1) * size, page * size);
  return (
    <React.Fragment>
      <div className={containerClass || 'fm-reqs tail'}>{slice.map(render)}</div>
      <Pager page={page} pages={pages} onPage={setPage} />
    </React.Fragment>
  );
}

// ---------- BROWSE ----------
const FM_SORTS = [['newest', 'Newest first'], ['oldest', 'Oldest first'], ['most', 'Most replies'], ['least', 'Least replies']];
const FM_PER_PAGE = 10;

function BrowseScreen({ topics, recentMine, requestedIds, onReach, onDelete, onReport, onBlock }) {
  const [q, setQ] = React.useState('');
  const [cat, setCat] = React.useState('All');
  const [sort, setSort] = React.useState('newest');
  const [showFilters, setShowFilters] = React.useState(false);
  const filtered = cat !== 'All' || sort !== 'newest';
  const recent = new Set(recentMine || []);

  let list = topics.filter((t) => (!t.mine || recent.has(t.id)) && window.fmDaysAgo(t.ts) <= window.FM_MAX_DAYS);
  if (cat !== 'All') list = list.filter((t) => t.category === cat);
  if (q.trim()) {
    const s = q.toLowerCase();
    list = list.filter((t) => (t.title + ' ' + t.desc + ' ' + t.name + ' ' + t.category).toLowerCase().includes(s));
  }
  list = [...list].sort((a, b) => {
    if (sort === 'newest') return b.ts - a.ts;
    if (sort === 'oldest') return a.ts - b.ts;
    if (sort === 'most') return (b.replies || 0) - (a.replies || 0);
    return (a.replies || 0) - (b.replies || 0);
  });

  return (
    <div className="fm-body">
      <div className="fm-scroll">
        <div className="fm-toolbar">
          <div className="fm-search">
            <span className="ic">{'🔍'}</span>
            <input value={q} placeholder="Search topics, people, anything…" onChange={(e) => setQ(e.target.value)} />
          </div>
          <button className={'fm-filter-toggle' + (filtered ? ' has-filters' : '')} onClick={() => setShowFilters((f) => !f)} aria-expanded={showFilters}>
            <span className="ic">{'≡'}</span> Filters{filtered && <span className="dot"></span>}
          </button>
          <div className={'fm-filters' + (showFilters ? ' is-open' : '')}>
            <select className="fm-native" value={cat} onChange={(e) => setCat(e.target.value)}>
              <option value="All">All categories</option>
              {window.FM_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select className="fm-native" value={sort} onChange={(e) => setSort(e.target.value)}>
              {FM_SORTS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
          </div>
        </div>
        <PagedList items={list} perPage={FM_PER_PAGE} containerClass="fm-feed"
          resetKey={q + '|' + cat + '|' + sort}
          empty={<div className="fm-empty"><div className="big"><Hug /></div>No topics match. Try a different search or category.</div>}
          render={(t) => <TopicRow key={t.id} topic={t} onReach={onReach} onDelete={onDelete} requested={requestedIds && requestedIds.has(t.id)} onReport={onReport} onBlock={onBlock} />} />
      </div>
    </div>
  );
}

// ---------- REACH-OUT MODAL ----------
function ReachOutModal({ topic, hidden, onMinimize, onClose, onSend }) {
  const [msg, setMsg] = React.useState('');
  const [also, setAlso] = React.useState('');
  const send = () => { if (!msg.trim()) return; onSend({ message: msg.trim(), also: also.trim() }); };
  return (
    <div className={'fm-backdrop' + (hidden ? ' is-hidden' : '')}>
      <div className="fm-modal fm-win">
        <div className="fm-titlebar">
          <span className="fm-tb-title"><Hug size={15} /> Reach out to {topic.name}</span>
          <WinButtons variant="popup" onMinimize={onMinimize} onClose={onClose} />
        </div>
        <div className="fm-modal-body">
          <div className="fm-modal-topic">
            <HugAva />
            <div>
              <h3 className="fm-title">{topic.title}</h3>
              <div style={{ fontSize: 12, color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: 7, marginTop: 3 }}>
                by <span style={{ color: window.fmColorFor(topic.name), fontWeight: 700 }}>{topic.name}</span>
                <Badge format={topic.format} />
              </div>
            </div>
          </div>

          <label className="fm-field-label">Your message</label>
          <textarea className="fm-textarea" rows={3} autoFocus value={msg}
            placeholder={"Hi " + topic.name + "! I'd love to talk about this because…"}
            onChange={(e) => setMsg(e.target.value)} />

          <label className="fm-field-label" style={{ marginTop: 14 }}>I also want to talk about… <span className="opt">(optional)</span></label>
          <input className="fm-input" value={also} placeholder="anything else you'd like to chat about"
            onChange={(e) => setAlso(e.target.value)} />

          <div className="fm-modal-foot">
            <button className="fm-btn fm-btn--ghost" onClick={onClose}>Cancel</button>
            <button className="fm-btn fm-btn--accent" onClick={send} disabled={!msg.trim()}>Let's talk!</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------- CHATS (tabbed) ----------
// Incoming request — styled like a Yahoo Messenger conversation snippet.
function IncomingCard({ req, onAccept, onDelete }) {
  return (
    <div className="fm-req fm-im">
      <div className="fm-im-side">
        <HugAva />
        <Badge format={req.format} />
        <span className="fm-im-time">{window.fmTimeLabel(req.ts)}</span>
      </div>
      <div className="fm-im-body">
        <span className="fm-time">{window.fmTimeLabel(req.ts)}</span>
        <div className="fm-meta">
          <IDot presence={req.presence} />
          <UserName name={req.name} />
          {req.senderStatus && <span className="fm-mstatus">{req.senderStatus}</span>}
        </div>
        <h3 className="fm-title">{req.topicTitle}</h3>

        <div className="fm-speech">{req.message}</div>

        {req.also && <div className="fm-im-also">I also want to talk about: <b>{req.also}</b></div>}

        <div className="fm-req-foot">
          <Badge format={req.format} />
          <span className="spacer"></span>
          <button className="fm-btn fm-btn--ghost fm-btn--sm fm-btn--danger" onClick={() => onDelete(req.id)}>Delete</button>
          <button className="fm-btn fm-btn--accent fm-btn--sm" onClick={() => onAccept(req.id)}>Accept &amp; chat</button>
        </div>
      </div>
    </div>
  );
}

function SentCard({ req, onOpenChat }) {
  return (
    <div className="fm-req fm-im">
      <div className="fm-im-side">
        <HugAva />
        <Badge format={req.format} />
        <span className="fm-im-time">{window.fmTimeLabel(req.ts)}</span>
      </div>
      <div className="fm-im-body">
        <span className="fm-time">{window.fmTimeLabel(req.ts)}</span>
        <div className="fm-meta">
          <IDot presence={req.presence} />
          <UserName name={req.name} />
        </div>
        <h3 className="fm-title">{req.topicTitle}</h3>

        <div className="fm-speech fm-speech--mine">{req.message}</div>

        {req.also && <div className="fm-im-also">I also want to talk about: <b>{req.also}</b></div>}

        <div className="fm-req-foot">
          <Badge format={req.format} />
          <span className="spacer"></span>
          {req.status === 'pending' && <span className="fm-status-pill fm-status-pill--pending">{'○'} waiting for reply</span>}
          {req.status === 'accepted' && req.convId && (
            <React.Fragment>
              <span className="fm-status-pill fm-status-pill--accepted">{'✔'} accepted</span>
              <button className="fm-btn fm-btn--primary fm-btn--sm" onClick={() => onOpenChat(req.convId)}>Open chat</button>
            </React.Fragment>
          )}
        </div>
      </div>
    </div>
  );
}

function ChatCard({ c, onOpenChat, past }) {
  const unread = !past && c.unread > 0;
  const last = c.messages[c.messages.length - 1];
  return (
    <div className={'fm-req fm-im' + (unread ? ' is-unread' : '')}>
      <HugAva />
      <div className="fm-im-body">
        <div className="fm-meta fm-meta--wrap">
          <IDot presence={c.presence} />
          <UserName name={c.name} />
          {last && last.ts && <span className="fm-time">{window.fmTimeLabel(last.ts)}</span>}
          {unread && <span className="fm-unread-badge">{c.unread} new {c.unread === 1 ? 'reply' : 'replies'}</span>}
          {c.outcome === 'success' && <span className="fm-status-pill fm-status-pill--accepted">{'✔'} connected</span>}
          {c.outcome === 'no' && <span className="fm-status-pill fm-status-pill--declined">didn't work out</span>}
        </div>
        <h3 className="fm-title">{c.topicTitle}</h3>
        {last && (
          <div className={'fm-lastmsg' + (unread ? ' is-unread' : '')}>
            <span className="who">{last.mine ? 'You' : c.name}:</span> {last.text}
          </div>
        )}
        <div className="fm-req-foot">
          <span className="spacer"></span>
          <button className={'fm-btn fm-btn--sm ' + (past ? 'fm-btn--ghost' : 'fm-btn--primary')} onClick={() => onOpenChat(c.id)}>
            {past ? 'View chat' : 'Open chat'}
          </button>
        </div>
      </div>
    </div>
  );
}

function ChatsScreen({ requests, conversations, tab, setTab, onAccept, onDelete, onOpenChat }) {
  const incoming = requests.filter((r) => r.dir === 'incoming' && r.status === 'pending');
  const sent = requests.filter((r) => r.dir === 'outgoing' && r.status === 'pending');
  const convs = Object.values(conversations);
  const lastTs = (c) => { const m = c.messages[c.messages.length - 1]; return (m && m.ts) || 0; };
  const active = convs.filter((c) => !c.outcome).sort((a, b) => {
    const unreadA = a.unread > 0 ? 1 : 0;
    const unreadB = b.unread > 0 ? 1 : 0;
    if (unreadB !== unreadA) return unreadB - unreadA;
    return lastTs(b) - lastTs(a);
  });
  const past = convs.filter((c) => c.outcome).sort((a, b) => lastTs(b) - lastTs(a));

  const activeUnread = active.filter((c) => c.unread > 0).length;

  const tabs = [
    ['incoming', 'Incoming', incoming.length],
    ['active', 'Active', activeUnread],
    ['past', 'Past', past.length],
    ['sent', 'Sent', sent.length],
  ];

  return (
    <div className="fm-body">
      <div className="fm-scroll">
        <div className="fm-rtabs">
          {tabs.map(([k, label, count]) => (
            <button key={k} className={'fm-rtab' + (tab === k ? ' is-on' : '')} onClick={() => setTab(k)}>
              {label}{(k === 'incoming' || k === 'active') && count > 0 && <span className="fm-count">{count}</span>}
            </button>
          ))}
        </div>

        <div style={{ paddingTop: 14 }}>
          {tab === 'incoming' && (
            <PagedList items={incoming} resetKey="incoming"
              empty={<div className="fm-empty"><div className="big"><Hug /></div>No incoming requests right now.</div>}
              render={(r) => <IncomingCard key={r.id} req={r} onAccept={onAccept} onDelete={onDelete} />} />
          )}
          {tab === 'active' && (
            <PagedList items={active} resetKey="active"
              empty={<div className="fm-empty"><div className="big"><Hug /></div>No active chats yet. Accept a request or reach out from Browse.</div>}
              render={(c) => <ChatCard key={c.id} c={c} onOpenChat={onOpenChat} />} />
          )}
          {tab === 'past' && (
            <PagedList items={past} resetKey="past"
              empty={<div className="fm-empty"><div className="big"><Hug /></div>No past chats yet — mark a conversation when you're done.</div>}
              render={(c) => <ChatCard key={c.id} c={c} onOpenChat={onOpenChat} past />} />
          )}
          {tab === 'sent' && (
            <PagedList items={sent} resetKey="sent"
              empty={<div className="fm-empty"><div className="big"><Hug /></div>You haven't reached out to anyone yet — head to Browse.</div>}
              render={(r) => <SentCard key={r.id} req={r} onOpenChat={onOpenChat} />} />
          )}
        </div>
      </div>
    </div>
  );
}

// ---------- PROFILE ----------
function ProfileScreen({ account, topics, conversations, onReach, onDelete, theme, onSetTheme, onLogout, onDeleteAccount, blocked, onUnblock, hiddenTopics, onAppeal }) {
  const mine = topics.filter((t) => t.mine);
  const hiddenSet = new Set(hiddenTopics || []);
  const convs = Object.values(conversations);
  const success = convs.filter((c) => c.outcome === 'success').length;
  const [confirmDeleteAccount, setConfirmDeleteAccount] = React.useState(false);
  const [blockedOpen, setBlockedOpen] = React.useState(false);
  const blockedList = blocked || [];
  return (
    <div className="fm-body">
      <div className="fm-scroll">
        <div className="fm-section">
          <div className="fm-profile-card" style={{ marginTop: 6 }}>
            <div className="fm-up-stats" style={{ borderBottom: 'none', paddingBottom: 4 }}>
              <Stat n={mine.length} label="topics posted" />
              <Stat n={convs.length} label="conversations" />
              <Stat n={success} label="successful" />
            </div>
          </div>
        </div>
        <div className="fm-section"><h3>Appearance</h3></div>
        <div className="fm-section">
          <div className="fm-appearance">
            <div>
              <div className="fm-appearance-title">Light / dark mode</div>
              <div className="fm-appearance-sub">Choose Light, Dark, or Auto (follows your system).</div>
            </div>
            <ThemeToggle theme={theme} onChange={onSetTheme} inNav />
          </div>
        </div>
        <div className="fm-section"><h3>Account</h3></div>
        <div className="fm-section">
          <div className="fm-appearance">
            <div>
              <div className="fm-appearance-title">Log out</div>
              <div className="fm-appearance-sub">Sign out of FriendMarket on this device.</div>
            </div>
            <button type="button" className="fm-btn fm-btn--danger" onClick={onLogout}>Log out</button>
          </div>
        </div>
        <div className="fm-section"><h3>Your topics</h3></div>
        <PagedList items={mine} perPage={5} containerClass="fm-feed" resetKey="mine"
          empty={<div className="fm-empty" style={{ padding: 20 }}>You haven't posted a topic yet.</div>}
          render={(t) => (
            <div key={t.id}>
              <TopicRow topic={{ ...t, status: account.status }} onReach={onReach || (() => {})} onDelete={onDelete} />
              {hiddenSet.has(t.id) && (
                <div style={{ margin: '-6px 12px 10px', padding: '8px 12px', background: 'rgba(255,180,0,0.12)', border: '1px solid rgba(255,180,0,0.3)', borderRadius: 6, fontSize: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span style={{ color: 'var(--muted)' }}>This topic was hidden following a report.</span>
                  {onAppeal && <button className="fm-btn fm-btn--sm" onClick={() => onAppeal(t.id)}>Appeal</button>}
                </div>
              )}
            </div>
          )} />
        {blockedList.length > 0 && (
          <>
            <div className="fm-section"><h3>Blocked users</h3></div>
            <div className="fm-section">
              <div className="fm-appearance">
                <div>
                  <div className="fm-appearance-title">Blocked users</div>
                  <div className="fm-appearance-sub">{blockedList.length} {blockedList.length === 1 ? 'person' : 'people'} blocked</div>
                </div>
                <button type="button" className="fm-btn" onClick={() => setBlockedOpen(true)}>View</button>
              </div>
            </div>
          </>
        )}
        <div className="fm-section fm-section--danger">
          <div className="fm-appearance fm-appearance--danger">
            <div>
              <div className="fm-appearance-title">Delete account</div>
              <div className="fm-appearance-sub">Permanently remove your account and all your data.</div>
            </div>
            <button type="button" className="fm-btn fm-btn--danger" onClick={() => setConfirmDeleteAccount(true)}>Delete account</button>
          </div>
        </div>
      </div>
      {confirmDeleteAccount && (
        <ConfirmModal
          message="This will permanently delete your account and all your data. This cannot be undone."
          confirmLabel="Delete account"
          onConfirm={() => { setConfirmDeleteAccount(false); onDeleteAccount(); }}
          onCancel={() => setConfirmDeleteAccount(false)} />
      )}
      {blockedOpen && (
        <BlockedUsersModal blocked={blockedList} onUnblock={(name) => { if (blockedList.length === 1) setBlockedOpen(false); onUnblock && onUnblock(name); }} onClose={() => setBlockedOpen(false)} />
      )}
    </div>
  );
}

function BlockedUsersModal({ blocked, onUnblock, onClose }) {
  return (
    <div className="fm-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="fm-modal fm-win" style={{ maxWidth: 360 }}>
        <div className="fm-titlebar">
          <span className="fm-tb-title"><Hug size={15} /> Blocked users</span>
          <WinButtons variant="popup" onClose={onClose} />
        </div>
        <div className="fm-modal-body" style={{ padding: 0 }}>
          <div style={{ maxHeight: 360, overflowY: 'auto', padding: '8px 16px' }}>
            {blocked.map((name, i) => (
              <div key={name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderTop: i > 0 ? '1px solid var(--line)' : 'none' }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: window.fmColorFor(name) }}>{name}</span>
                <button type="button" className="fm-btn" onClick={() => onUnblock && onUnblock(name)}>Unblock</button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({ n, label }) {
  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--accent)' }}>{n}</div>
      <div style={{ fontSize: 11, color: 'var(--muted)' }}>{label}</div>
    </div>
  );
}

// ---------- USER PROFILE (someone else's) ----------
function UserProfileModal({ name, topics, requests, conversations, account, onReach, onClose, hidden, onMinimize, blocked, onBlock, isAdmin, onDeactivate }) {
  const isMe = account && account.username === name;
  const theirTopics = topics.filter((t) => t.name === name && (isMe || !t.mine));
  const fromTopic = topics.find((t) => t.name === name);
  const fromReq = requests.find((r) => r.name === name);
  const fromConv = Object.values(conversations).find((c) => c.name === name);
  const presence = (fromTopic && fromTopic.presence) || (fromReq && fromReq.presence) || (fromConv && fromConv.presence) || 'offline';
  const status = isMe ? (account.status || '') : ((fromTopic && fromTopic.status) || (fromReq && fromReq.senderStatus) || '');
  const convCount = Object.values(conversations).filter((c) => c.name === name).length;
  const [confirmBlock, setConfirmBlock] = React.useState(false);
  const [confirmDeactivate, setConfirmDeactivate] = React.useState(false);

  return (
    <div className={'fm-backdrop' + (hidden ? ' is-hidden' : '')} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="fm-modal fm-win fm-userprofile">
        <div className="fm-titlebar">
          <span className="fm-tb-title"><Hug size={15} /> {isMe ? 'Your profile' : name + "'s profile"}</span>
          <WinButtons variant="popup" onMinimize={onMinimize} onClose={onClose} />
        </div>
        <div className="fm-modal-body">
          <div className="fm-up-head">
            <div className="fm-up-who">
              <div className="fm-up-name">
                <IDot presence={presence} />
                <span className="fm-name" style={{ color: window.fmColorFor(name), fontSize: 'var(--fs-h2)' }}>{name}</span>
              </div>
              {status && <div className="fm-up-status fm-quoted">{status}</div>}
            </div>
          </div>
          <div className="fm-up-stats">
            <Stat n={theirTopics.length} label={theirTopics.length === 1 ? 'topic posted' : 'topics posted'} />
            <Stat n={isMe ? Object.values(conversations).length : convCount} label={isMe ? 'conversations' : (convCount === 1 ? 'chat with you' : 'chats with you')} />
            <Stat n={isMe ? Object.values(conversations).filter((c) => c.outcome === 'success').length : Object.values(conversations).filter((c) => c.name === name && c.outcome === 'success').length} label="successful" />
          </div>

          <div className="fm-up-section">{isMe ? 'Your topics' : 'Topics ' + name + ' posted'}</div>
          <div className="fm-up-topics-scroll">
            {theirTopics.length === 0 ? (
              <div className="fm-empty" style={{ padding: '14px 4px' }}>No open topics right now.</div>
            ) : (
              <PagedList items={theirTopics} perPage={5} containerClass="fm-feed" resetKey={name}
                render={(t) => (
                  <TopicRow key={t.id} topic={isMe ? { ...t, mine: true } : t}
                    compact={true}
                    onReach={(tp) => { onClose(); onReach(tp); }} />
                )} />
            )}
          </div>
          {!isMe && (
            <div style={{ borderTop: '1px solid var(--border)', marginTop: 8, paddingTop: 10, display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              {isAdmin && (
                <button type="button" className="fm-btn fm-btn--danger" style={{ fontSize: 12, background: 'linear-gradient(#fff,#ffeae6)', color: '#b23a2a' }}
                  onClick={() => setConfirmDeactivate(true)}>
                  Deactivate {name}
                </button>
              )}
              <button type="button" className="fm-btn fm-btn--danger" style={{ fontSize: 12 }}
                onClick={() => setConfirmBlock(true)}>
                Block {name}
              </button>
            </div>
          )}
        </div>
        {confirmBlock && (
          <ConfirmModal
            message={'Block ' + name + '? Their topics and conversations will be hidden. You can unblock them from My Account.'}
            confirmLabel={'Block ' + name}
            onConfirm={() => { setConfirmBlock(false); onBlock && onBlock(name); }}
            onCancel={() => setConfirmBlock(false)} />
        )}
        {confirmDeactivate && (
          <ConfirmModal
            message={'Deactivate ' + name + '? This will immediately lock the account. The user will see a deactivation notice.'}
            confirmLabel={'Deactivate ' + name}
            onConfirm={() => { setConfirmDeactivate(false); onDeactivate && onDeactivate(name); onClose(); }}
            onCancel={() => setConfirmDeactivate(false)} />
        )}
      </div>
    </div>
  );
}

// ---------- RESET PASSWORD ----------
function ResetPasswordScreen({ onDone }) {
  const [password, setPassword] = React.useState('');
  const [confirm, setConfirm] = React.useState('');
  const [err, setErr] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const pwValid = FM_PW_RULES.every((r) => r.test(password));

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    if (!pwValid) { setErr('Please meet all password requirements.'); return; }
    if (password !== confirm) { setErr("Passwords don't match."); return; }
    setLoading(true);
    const { error } = await window.FM_SB.auth.updateUser({ password });
    setLoading(false);
    if (error) { setErr(error.message); return; }
    setDone(true);
    setTimeout(onDone, 2000);
  };

  return (
    <div className="fm-auth fm-win">
      <div className="fm-titlebar">
        <span className="fm-tb-title"><Hug size={15} /> FriendMarket</span>
        <WinButtons variant="main" />
      </div>
      <div className="fm-auth-body">
        <div className="fm-auth-hero">
          <div className="mark"><Hug size={40} /></div>
          <h1>Friend<b>Market</b></h1>
        </div>
        {done ? (
          <div className="fm-fields" style={{ textAlign: 'center' }}>
            <p style={{ color: 'var(--accent-2)', fontWeight: 600 }}>Password updated! Signing you in…</p>
          </div>
        ) : (
          <form className="fm-fields" onSubmit={submit}>
            <h2 style={{ margin: '0 0 4px', fontSize: 16 }}>Choose a new password</h2>
            <div>
              <label>New password</label>
              <PasswordInput value={password} placeholder="create a password"
                onChange={(e) => { setPassword(e.target.value); setErr(''); }} />
              <PasswordRules password={password} />
            </div>
            <div>
              <label>Confirm password</label>
              <PasswordInput value={confirm} placeholder="repeat your password"
                onChange={(e) => { setConfirm(e.target.value); setErr(''); }} />
            </div>
            {err && <p className="fm-err">{err}</p>}
            <button className="fm-btn fm-btn--primary" type="submit" disabled={loading}>
              {loading ? 'Saving…' : 'Set new password'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

// ---------- ADMIN QUEUE ----------
function AdminScreen({ reports, topics, onDismiss, onRemove }) {
  const [tab, setTab] = React.useState('pending');

  const reasonLabel = (id) => {
    const r = FM_REPORT_REASONS.find((x) => x.id === id);
    return r ? r.label : id;
  };

  const getTopicInfo = (report) => {
    const t = (topics || []).find((x) => x.id === report.targetId);
    return { title: report.title || (t ? t.title : report.targetId), creator: t ? t.name : null };
  };

  const all = reports || [];
  const pending = all.filter((r) => r.status === 'pending' || r.status === 'appealed');
  const resolved = all.filter((r) => r.status === 'dismissed' || r.status === 'removed');
  const list = tab === 'pending' ? pending : resolved;

  const statusColor = { high: '#c0392b', low: 'var(--muted)' };
  const statusLabel = { pending: 'Pending', appealed: 'Appealed', dismissed: 'Dismissed', removed: 'Removed' };

  return (
    <div className="fm-screen">
      <div className="fm-feed-head">
        <h2>Reports</h2>
      </div>
      <div style={{ padding: '0 20px 16px' }}>
        <div className="fm-tabs">
          <button className={tab === 'pending' ? 'is-on' : ''} onClick={() => setTab('pending')}>
            Pending {pending.length > 0 && <span className="fm-count" style={{ marginLeft: 4 }}>{pending.length}</span>}
          </button>
          <button className={tab === 'resolved' ? 'is-on' : ''} onClick={() => setTab('resolved')}>
            Resolved
          </button>
        </div>
      </div>
      {list.length === 0 ? (
        <div className="fm-empty" style={{ marginTop: 32 }}>
          <div className="big"><Hug /></div>
          {tab === 'pending' ? 'No pending reports.' : 'Nothing resolved yet.'}
        </div>
      ) : (
        <div className="fm-reqs tail" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {list.map((report) => {
            const { title: topicTitle, creator } = getTopicInfo(report);
            const openUser = (name) => window.fmOpenUser && window.fmOpenUser(name);
            return (
            <div key={report.id} className="fm-admin-card">
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.4px', textTransform: 'uppercase',
                      color: statusColor[report.severity] || 'var(--muted)',
                      background: report.severity === 'high' ? '#fde8e8' : 'var(--line-2)',
                      borderRadius: 4, padding: '2px 6px' }}>
                      {report.severity}
                    </span>
                    <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink)' }}>{reasonLabel(report.reason)}</span>
                    <span style={{ fontSize: 11, color: 'var(--muted)', marginLeft: 'auto' }}>{window.fmTimeLabel(report.ts)}</span>
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--ink)', marginBottom: 4 }}>
                    <span style={{ color: 'var(--muted)', fontSize: 12 }}>{report.type}: </span>
                    <b>{topicTitle}</b>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--muted)', display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                    {creator && (
                      <span>Posted by <button type="button" onClick={() => openUser(creator)}
                        style={{ font: 'inherit', fontSize: 12, fontWeight: 700, color: 'var(--accent)', background: 'none', border: 'none', padding: 0, cursor: 'pointer', textDecoration: 'underline' }}>
                        {creator}
                      </button></span>
                    )}
                    <span>Reported by <button type="button" onClick={() => openUser(report.name)}
                      style={{ font: 'inherit', fontSize: 12, fontWeight: 700, color: 'var(--accent)', background: 'none', border: 'none', padding: 0, cursor: 'pointer', textDecoration: 'underline' }}>
                      {report.name}
                    </button>
                    {report.status !== 'pending' && (
                      <span style={{ marginLeft: 8, fontStyle: 'italic', color: 'var(--muted)', fontWeight: 400 }}>· {statusLabel[report.status] || report.status}</span>
                    )}
                    </span>
                  </div>
                </div>
                {(report.status === 'pending' || report.status === 'appealed') && (
                  <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                    <button type="button" className="fm-btn fm-btn--ghost fm-btn--sm"
                      onClick={() => onDismiss(report.id)}>
                      Dismiss
                    </button>
                    <button type="button" className="fm-btn fm-btn--sm"
                      style={{ background: 'var(--danger, #c0392b)', color: '#fff', border: 'none' }}
                      onClick={() => onRemove(report.id)}>
                      Remove
                    </button>
                  </div>
                )}
              </div>
            </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ---------- DEACTIVATION NOTICE ----------
function DeactivationNotice({ name, onDismiss }) {
  return (
    <div className="fm-deact-overlay">
      <div className="fm-deact-card">
        <div style={{ fontSize: 36, marginBottom: 12 }}>🔒</div>
        <h2>Account deactivated</h2>
        <p>Following our review of a report about one of your topics, your account has been deactivated.</p>
        <p>If you believe this is a mistake, please reach out to us at <a href="mailto:support@friendmarket.app">support@friendmarket.app</a> and we will look into it.</p>
        <div className="fm-deact-ok">
          <button type="button" className="fm-btn fm-btn--ghost" style={{ fontSize: 13 }} onClick={onDismiss}>Dismiss (admin preview)</button>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { AuthScreen, MeBar, ComposeModal, TopicRow, Pager, PagedList, BrowseScreen, ReachOutModal, ChatsScreen, ProfileScreen, Stat, UserProfileModal, ResetPasswordScreen, ReportModal, AdminScreen, DeactivationNotice });
