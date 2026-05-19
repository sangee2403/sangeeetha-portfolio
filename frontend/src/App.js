import { useState, useEffect, useRef } from "react";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Mono:ital,wght@0,300;0,400;1,300&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --bg: #050508; --surface: #0d0d14; --accent: #7b5ea7;
    --accent2: #e8c547; --accent3: #4fc3a1;
    --text: #e8e4f0; --muted: #6b6580;
    --border: rgba(123,94,167,0.2); --glow: rgba(123,94,167,0.4);
  }
  html { scroll-behavior: smooth; }
  body { background: var(--bg); color: var(--text); font-family: 'DM Mono', monospace; overflow-x: hidden; cursor: none; }

  /* CURSOR */
  .cursor-dot { width:8px;height:8px;background:var(--accent2);border-radius:50%;position:fixed;top:0;left:0;pointer-events:none;z-index:9999;transform:translate(-50%,-50%);mix-blend-mode:difference; }
  .cursor-ring { width:36px;height:36px;border:1.5px solid var(--accent);border-radius:50%;position:fixed;top:0;left:0;pointer-events:none;z-index:9998;transform:translate(-50%,-50%);transition:width .3s,height .3s,border-color .3s; }
  .cursor-ring.hover { width:60px;height:60px;border-color:var(--accent2); }

  #three-canvas { position:fixed;top:0;left:0;width:100%;height:100%;z-index:0;pointer-events:none; }

  /* NAV */
  nav { position:fixed;top:0;left:0;right:0;z-index:100;padding:28px 48px;display:flex;justify-content:space-between;align-items:center;background:linear-gradient(to bottom,rgba(5,5,8,0.95),transparent); }
  .nav-logo { font-family:'Syne',sans-serif;font-size:1.1rem;font-weight:800;letter-spacing:.15em;color:var(--accent2);text-transform:uppercase; }
  .nav-links { display:flex;gap:40px;list-style:none;align-items:center; }
  .nav-links a { font-size:.72rem;letter-spacing:.12em;color:var(--muted);text-decoration:none;text-transform:uppercase;transition:color .3s;position:relative; }
  .nav-links a::after { content:'';position:absolute;bottom:-4px;left:0;width:0;height:1px;background:var(--accent2);transition:width .3s; }
  .nav-links a:hover { color:var(--text); }
  .nav-links a:hover::after { width:100%; }
  .nav-social { display:flex;gap:16px;align-items:center; }
  .nav-social a { color:var(--muted);text-decoration:none;transition:color .3s;display:flex;align-items:center;cursor:none; }
  .nav-social a:hover { color:var(--accent2); }
  .nav-social svg { width:18px;height:18px;fill:currentColor; }

  /* HERO */
  .hero { position:relative;z-index:10;min-height:100vh;display:flex;flex-direction:column;justify-content:center;padding:0 10vw;overflow:hidden; }
  .hero-inner { display:flex;align-items:center;justify-content:space-between;gap:60px;width:100%; }
  .hero-left { flex:1;min-width:0; }
  .hero-right { flex-shrink:0;display:flex;align-items:center;justify-content:center;opacity:0;animation:fadeUp .9s .7s forwards; }

  /* PHOTO FRAME — circle */
  .photo-frame-wrap {
    position: relative;
    width: 300px;
    height: 300px;
  }
  /* Spinning dashed ring */
  .photo-frame-wrap::before {
    content: '';
    position: absolute;
    inset: -8px;
    border-radius: 50%;
    border: 2px dashed rgba(123,94,167,0.5);
    animation: spinRing 12s linear infinite;
    z-index: 2;
  }
  /* Solid accent ring */
  .photo-frame-wrap::after {
    content: '';
    position: absolute;
    inset: -3px;
    border-radius: 50%;
    border: 2px solid rgba(232,197,71,0.35);
    z-index: 2;
  }
  @keyframes spinRing {
    from { transform: rotate(0deg); }
    to   { transform: rotate(360deg); }
  }
  /* Glow blob */
  .photo-glow {
    position: absolute;
    inset: -30px;
    border-radius: 50%;
    background: radial-gradient(ellipse at center, rgba(123,94,167,0.4) 0%, transparent 70%);
    filter: blur(24px);
    z-index: 0;
    animation: glowPulse 4s ease-in-out infinite;
  }
  @keyframes glowPulse {
    0%,100% { opacity:.5; transform:scale(1); }
    50% { opacity:1; transform:scale(1.08); }
  }
  /* Floating accent dots */
  .photo-dot1 {
    position:absolute;top:10px;right:-14px;width:10px;height:10px;
    border-radius:50%;background:var(--accent2);z-index:5;
    animation:floatDot 3s ease-in-out infinite;
  }
  .photo-dot2 {
    position:absolute;bottom:10px;left:-14px;width:7px;height:7px;
    border-radius:50%;background:var(--accent3);z-index:5;
    animation:floatDot 3.5s ease-in-out infinite reverse;
  }
  @keyframes floatDot {
    0%,100%{transform:translateY(0)} 50%{transform:translateY(-10px)}
  }
  .photo-scan { display:none; }
  .photo-grid-bg { display:none; }
  .photo-badge { display:none; }
  .badge-dot { display:none; }

  .photo-main {
    position:relative;z-index:1;
    width:300px;height:300px;
    object-fit:cover;
    object-position: top center;
    display:block;
    border-radius:50%;
    border:3px solid rgba(123,94,167,0.6);
    transition: transform .4s ease, box-shadow .4s ease;
  }
  .photo-frame-wrap:hover .photo-main {
    transform: scale(1.04);
    box-shadow: 0 0 40px rgba(123,94,167,0.6), 0 0 80px rgba(123,94,167,0.2);
  }

  .hero-eyebrow { font-size:.72rem;letter-spacing:.3em;color:var(--accent3);text-transform:uppercase;margin-bottom:24px;opacity:0;animation:slideInLeft .8s .3s forwards;display:flex;align-items:center;gap:16px; }
  .hero-eyebrow::before { content:'';display:block;width:40px;height:1px;background:var(--accent3); }

  .hero-name { font-family:'Syne',sans-serif;font-size:clamp(3.0rem,8vw,6rem);font-weight:800;line-height:.9;letter-spacing:-.03em;opacity:0;animation:fadeUp .9s .5s forwards; }
  .hero-name .line1 { display:block;background:linear-gradient(90deg,var(--text),rgba(232,228,240,.55),var(--text));background-size:200% auto;-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;animation:shimmer 5s 1.4s linear infinite; }
  .hero-name .line2 { display:block;-webkit-text-stroke:1.5px var(--accent);color:transparent; }

  .hero-sub { margin-top:32px;font-size:.88rem;color:var(--muted);max-width:480px;line-height:1.8;opacity:0;animation:fadeUp .8s .8s forwards; }
  .hero-cta { margin-top:48px;display:flex;gap:20px;flex-wrap:wrap;opacity:0;animation:fadeUp .8s 1s forwards; }
  .hero-social { margin-top:32px;display:flex;gap:16px;flex-wrap:wrap;opacity:0;animation:fadeUp .8s 1.15s forwards; }
  .hero-social a { display:flex;align-items:center;gap:8px;font-size:.72rem;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);text-decoration:none;border:1px solid var(--border);padding:10px 18px;transition:all .3s;cursor:none; }
  .hero-social a:hover { color:var(--accent2);border-color:var(--accent2); }
  .hero-social a svg { width:16px;height:16px;fill:currentColor;flex-shrink:0; }
  .hero-social a.mail-link svg { fill:none;stroke:currentColor;stroke-width:2; }

  .btn-primary { padding:14px 32px;background:var(--accent);color:white;border:none;font-family:'DM Mono',monospace;font-size:.78rem;letter-spacing:.12em;text-transform:uppercase;cursor:none;transition:transform .2s,box-shadow .3s;text-decoration:none;display:inline-block;clip-path:polygon(8px 0%,100% 0%,calc(100% - 8px) 100%,0% 100%); }
  .btn-primary:hover { transform:translateY(-3px);box-shadow:0 20px 40px var(--glow); }
  .btn-outline { padding:14px 32px;background:transparent;color:var(--text);border:1px solid var(--border);font-family:'DM Mono',monospace;font-size:.78rem;letter-spacing:.12em;text-transform:uppercase;cursor:none;transition:border-color .3s,color .3s;text-decoration:none;display:inline-block; }
  .btn-outline:hover { border-color:var(--accent);color:var(--accent); }

  .hero-scroll-hint { position:absolute;bottom:40px;left:10vw;display:flex;align-items:center;gap:12px;font-size:.68rem;letter-spacing:.2em;color:var(--muted);text-transform:uppercase;opacity:0;animation:fadeUp .8s 1.4s forwards; }
  .scroll-arrow { display:flex;flex-direction:column;gap:3px; }
  .scroll-arrow span { display:block;width:1px;height:12px;background:var(--muted);margin:0 auto;animation:scrollBounce 1.5s ease-in-out infinite; }
  .scroll-arrow span:nth-child(2) { animation-delay:.15s;opacity:.7; }
  .scroll-arrow span:nth-child(3) { animation-delay:.3s;opacity:.4; }

  section { position:relative;z-index:10;padding:120px 10vw; }
  .section-label { font-size:.68rem;letter-spacing:.35em;color:var(--accent);text-transform:uppercase;margin-bottom:16px;display:flex;align-items:center;gap:12px; }
  .section-label::before { content:'';display:block;width:28px;height:1px;background:var(--accent); }
  .section-title { font-family:'Syne',sans-serif;font-size:clamp(2.2rem,5vw,3.8rem);font-weight:800;line-height:1.05;letter-spacing:-.02em;margin-bottom:64px; }

  /* ABOUT */
  .about-grid { display:grid;grid-template-columns:1fr 1fr;gap:80px;align-items:start; }
  .about-text { font-size:.9rem;line-height:2;color:var(--muted); }
  .about-text strong { color:var(--text); }
  .about-stats { display:grid;grid-template-columns:1fr 1fr;gap:24px; }
  .stat-card { border:1px solid var(--border);padding:28px 24px;background:var(--surface);position:relative;overflow:hidden;transition:border-color .3s,transform .3s; }
  .stat-card::before { content:'';position:absolute;top:0;left:0;width:3px;height:100%;background:var(--accent);transform:scaleY(0);transform-origin:top;transition:transform .3s; }
  .stat-card:hover { border-color:var(--accent);transform:translateY(-4px); }
  .stat-card:hover::before { transform:scaleY(1); }
  .stat-num { font-family:'Syne',sans-serif;font-size:2.4rem;font-weight:800;color:var(--accent2);line-height:1; }
  .stat-label { font-size:.72rem;color:var(--muted);margin-top:8px;letter-spacing:.1em; }

  /* SKILLS */
  .skills-section { background:var(--surface); }
  .skills-grid { display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:16px; }
  .skill-pill { padding:16px 24px;border:1px solid var(--border);display:flex;align-items:center;gap:12px;transition:all .3s;position:relative;overflow:hidden;cursor:none; }
  .skill-pill::before { content:'';position:absolute;inset:0;background:linear-gradient(135deg,var(--accent),transparent);opacity:0;transition:opacity .3s; }
  .skill-pill:hover { border-color:var(--accent);transform:translateY(-3px) scale(1.02); }
  .skill-pill:hover::before { opacity:.12; }
  .skill-dot { width:8px;height:8px;border-radius:50%;flex-shrink:0; }
  .skill-name { font-size:.82rem;letter-spacing:.08em;z-index:1; }

  /* EXPERIENCE */
  .exp-card { border:1px solid var(--border);padding:40px 48px;background:var(--surface);position:relative;overflow:hidden;transition:border-color .4s;margin-bottom:24px; }
  .exp-card::after { content:'';position:absolute;top:0;left:0;width:100%;height:3px;background:linear-gradient(to right,var(--accent),var(--accent3));transform:scaleX(0);transform-origin:left;transition:transform .5s; }
  .exp-card:hover::after { transform:scaleX(1); }
  .exp-card:hover { border-color:var(--accent); }
  .exp-top { display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:20px; }
  .exp-title { font-family:'Syne',sans-serif;font-size:1.3rem;font-weight:700;color:var(--text); }
  .exp-company { color:var(--accent);font-size:.82rem;margin-top:6px; }
  .exp-date { font-size:.72rem;letter-spacing:.1em;color:var(--muted);background:rgba(123,94,167,.1);padding:6px 14px;border:1px solid var(--border); }
  .exp-bullets { list-style:none; }
  .exp-bullets li { font-size:.84rem;color:var(--muted);padding:8px 0 8px 20px;position:relative;line-height:1.7;border-bottom:1px solid rgba(255,255,255,.03); }
  .exp-bullets li::before { content:'▸';position:absolute;left:0;color:var(--accent3); }

  /* PROJECTS */
  .projects-grid { display:grid;grid-template-columns:1fr 1fr;gap:24px; }
  .project-card { border:1px solid var(--border);background:var(--surface);overflow:hidden;position:relative;transition:transform .4s,border-color .4s;cursor:none; }
  .project-img { width:100%;height:200px;overflow:hidden;position:relative; }
  .project-img svg { width:100%;height:100%; }
  .project-img::after { content:'';position:absolute;bottom:0;left:0;right:0;height:60px;background:linear-gradient(to top,var(--surface),transparent); }
  .project-body { padding:28px 32px 32px; }
  .project-card:hover { transform:translateY(-8px);border-color:var(--accent); }
  .project-num { font-family:'Syne',sans-serif;font-size:3.5rem;font-weight:800;color:rgba(123,94,167,.12);line-height:1;margin-bottom:12px; }
  .project-title { font-family:'Syne',sans-serif;font-size:1.15rem;font-weight:700;color:var(--text);margin-bottom:12px;line-height:1.3; }
  .project-stack { display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px; }
  .stack-tag { font-size:.68rem;letter-spacing:.1em;padding:4px 12px;border:1px solid var(--border);color:var(--accent3);text-transform:uppercase; }
  .project-desc { font-size:.82rem;color:var(--muted);line-height:1.8; }

  /* EDUCATION */
  .edu-timeline { position:relative;padding-left:32px; }
  .edu-timeline::before { content:'';position:absolute;left:0;top:12px;bottom:12px;width:1px;background:linear-gradient(to bottom,var(--accent),var(--accent3),transparent); }
  .edu-item { position:relative;padding:32px 40px;border:1px solid var(--border);background:var(--surface);margin-bottom:20px;transition:border-color .3s; }
  .edu-item::before { content:'';position:absolute;left:-38px;top:50%;transform:translateY(-50%);width:12px;height:12px;border-radius:50%;background:var(--accent);border:2px solid var(--bg);box-shadow:0 0 12px var(--glow); }
  .edu-item:hover { border-color:var(--accent); }
  .edu-degree { font-family:'Syne',sans-serif;font-size:1.15rem;font-weight:700;color:var(--text);margin-bottom:6px; }
  .edu-school { color:var(--accent);font-size:.82rem;margin-bottom:6px; }
  .edu-location { color:var(--muted);font-size:.75rem;margin-bottom:8px; }
  .edu-year { font-size:.7rem;letter-spacing:.12em;color:var(--accent2);background:rgba(232,197,71,.08);padding:4px 12px;display:inline-block;border:1px solid rgba(232,197,71,.2); }

  /* CONTACT */
  .contact-section { background:var(--surface); }
  .contact-inner { display:grid;grid-template-columns:1fr 1fr;gap:80px;align-items:start; }
  .contact-item { display:flex;align-items:center;gap:20px;padding:20px 0;border-bottom:1px solid var(--border); }
  .contact-icon { width:44px;height:44px;border:1px solid var(--border);display:flex;align-items:center;justify-content:center;font-size:1.1rem;flex-shrink:0;transition:border-color .3s,background .3s; }
  .contact-item:hover .contact-icon { border-color:var(--accent);background:rgba(123,94,167,.1); }
  .contact-detail { font-size:.82rem;color:var(--text); }
  .contact-detail small { display:block;font-size:.68rem;color:var(--muted);margin-bottom:4px;letter-spacing:.1em;text-transform:uppercase; }
  .contact-detail a { color:var(--text);text-decoration:none;transition:color .3s; }
  .contact-detail a:hover { color:var(--accent2); }
  .contact-social-row { display:flex;gap:12px;margin-top:24px; }
  .social-btn { display:flex;align-items:center;gap:8px;padding:12px 20px;border:1px solid var(--border);font-family:'DM Mono',monospace;font-size:.72rem;letter-spacing:.1em;color:var(--muted);text-decoration:none;text-transform:uppercase;transition:all .3s;cursor:none; }
  .social-btn:hover { border-color:var(--accent2);color:var(--accent2); }
  .social-btn svg { width:16px;height:16px;fill:currentColor;flex-shrink:0; }
  .form-group { margin-bottom:20px; }
  .form-group label { display:block;font-size:.7rem;letter-spacing:.15em;color:var(--muted);text-transform:uppercase;margin-bottom:10px; }
  .form-group input, .form-group textarea { width:100%;background:rgba(255,255,255,.03);border:1px solid var(--border);color:var(--text);font-family:'DM Mono',monospace;font-size:.84rem;padding:14px 18px;outline:none;transition:border-color .3s;resize:none; }
  .form-group input:focus, .form-group textarea:focus { border-color:var(--accent); }
  .form-group textarea { height:120px; }

  footer { z-index:10;position:relative;padding:40px 10vw;border-top:1px solid var(--border);display:flex;justify-content:space-between;align-items:center; }
  .footer-copy { font-size:.72rem;color:var(--muted);letter-spacing:.1em; }
  .footer-made { font-size:.72rem;color:var(--muted); }
  .footer-made span { color:var(--accent2); }

  @keyframes slideInLeft { from{opacity:0;transform:translateX(-40px)} to{opacity:1;transform:translateX(0)} }
  @keyframes fadeUp { from{opacity:0;transform:translateY(28px)} to{opacity:1;transform:translateY(0)} }
  @keyframes shimmer { 0%{background-position:-200% center} 100%{background-position:200% center} }
  @keyframes scrollBounce { 0%,100%{transform:translateY(0);opacity:1} 50%{transform:translateY(8px);opacity:.3} }
  @keyframes glitchX {
    0%,100%{clip-path:inset(0 0 95% 0);transform:translateX(0)}
    10%{clip-path:inset(10% 0 60% 0);transform:translateX(-4px)}
    20%{clip-path:inset(40% 0 30% 0);transform:translateX(4px)}
    30%{clip-path:inset(80% 0 5% 0);transform:translateX(-2px)}
    40%{clip-path:inset(20% 0 70% 0);transform:translateX(2px)}
    50%{clip-path:inset(0 0 0 0);transform:translateX(0)}
  }

  .reveal { opacity:0;transform:translateY(40px);transition:opacity .8s ease,transform .8s ease; }
  .reveal.visible { opacity:1;transform:translateY(0); }
  .reveal-left { opacity:0;transform:translateX(-40px);transition:opacity .8s ease,transform .8s ease; }
  .reveal-left.visible { opacity:1;transform:translateX(0); }
  .reveal-right { opacity:0;transform:translateX(40px);transition:opacity .8s ease,transform .8s ease; }
  .reveal-right.visible { opacity:1;transform:translateX(0); }
  .reveal-scale { opacity:0;transform:scale(.9);transition:opacity .8s ease,transform .8s ease; }
  .reveal-scale.visible { opacity:1;transform:scale(1); }
  .stagger > * { opacity:0;transform:translateY(20px);transition:opacity .5s ease,transform .5s ease; }
  .stagger.visible > *:nth-child(1){opacity:1;transform:none;transition-delay:.05s}
  .stagger.visible > *:nth-child(2){opacity:1;transform:none;transition-delay:.10s}
  .stagger.visible > *:nth-child(3){opacity:1;transform:none;transition-delay:.15s}
  .stagger.visible > *:nth-child(4){opacity:1;transform:none;transition-delay:.20s}
  .stagger.visible > *:nth-child(5){opacity:1;transform:none;transition-delay:.25s}
  .stagger.visible > *:nth-child(6){opacity:1;transform:none;transition-delay:.30s}
  .stagger.visible > *:nth-child(7){opacity:1;transform:none;transition-delay:.35s}
  .stagger.visible > *:nth-child(8){opacity:1;transform:none;transition-delay:.40s}
  .stagger.visible > *:nth-child(n+9){opacity:1;transform:none;transition-delay:.45s}

  .hero-name .line1 { position:relative;display:block; }
  .hero-name .line1::before,.hero-name .line1::after { content:attr(data-text);position:absolute;top:0;left:0;width:100%;overflow:hidden; }
  .hero-name .line1::before { color:var(--accent3);animation:glitchX 6s 2s infinite; }
  .hero-name .line1::after { color:var(--accent);animation:glitchX 6s 2.5s infinite;animation-direction:reverse; }

  @media(max-width:900px){
    .hero-inner { flex-direction:column-reverse;gap:40px;padding-top:100px; }
    .hero-right { margin:0 auto; }
    .photo-frame-wrap { width:220px;height:220px; }
    .photo-main { width:220px;height:220px; }
  }
  @media(max-width:768px){
    nav{padding:20px 24px} .nav-links{display:none}
    section{padding:80px 6vw} .hero{padding:0 6vw}
    .about-grid,.projects-grid,.contact-inner{grid-template-columns:1fr;gap:40px}
    .hero-name{font-size:clamp(3rem,15vw,5rem)}
    footer{flex-direction:column;gap:12px;text-align:center}
    .exp-card{padding:28px 24px}
  }
`;

// ── Project SVG Images ──────────────────────────────────────────────────────
const SkillExchangeSVG = () => (
  <svg viewBox="0 0 600 200" xmlns="http://www.w3.org/2000/svg" style={{width:'100%',height:'100%'}}>
    <defs>
      <linearGradient id="bg1" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#1a0f2e"/>
        <stop offset="100%" stopColor="#0d0820"/>
      </linearGradient>
    </defs>
    <rect width="600" height="200" fill="url(#bg1)"/>
    {[0,40,80,120,160].map(y=><line key={y} x1="0" y1={y} x2="600" y2={y} stroke="#7b5ea7" strokeWidth="0.4" strokeOpacity="0.25"/>)}
    {[0,80,160,240,320,400,480,560].map(x=><line key={x} x1={x} y1="0" x2={x} y2="200" stroke="#7b5ea7" strokeWidth="0.4" strokeOpacity="0.25"/>)}
    <circle cx="140" cy="90" r="32" fill="#7b5ea7" fillOpacity="0.18" stroke="#7b5ea7" strokeWidth="1.5"/>
    <circle cx="140" cy="78" r="12" fill="#7b5ea7" fillOpacity="0.9"/>
    <path d="M115 104 Q140 90 165 104" fill="#7b5ea7" fillOpacity="0.7"/>
    <text x="140" y="140" textAnchor="middle" fontFamily="DM Mono,monospace" fontSize="10" fill="#e8c547">React Dev</text>
    <circle cx="460" cy="90" r="32" fill="#4fc3a1" fillOpacity="0.18" stroke="#4fc3a1" strokeWidth="1.5"/>
    <circle cx="460" cy="78" r="12" fill="#4fc3a1" fillOpacity="0.9"/>
    <path d="M435 104 Q460 90 485 104" fill="#4fc3a1" fillOpacity="0.7"/>
    <text x="460" y="140" textAnchor="middle" fontFamily="DM Mono,monospace" fontSize="10" fill="#e8c547">UI Designer</text>
    <path d="M176 80 L424 80" fill="none" stroke="#e8c547" strokeWidth="1.5" markerEnd="url(#ae1)"/>
    <path d="M424 102 L176 102" fill="none" stroke="#e8c547" strokeWidth="1.5" markerEnd="url(#ae2)"/>
    <defs>
      <marker id="ae1" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M2 1L8 5L2 9" fill="none" stroke="#e8c547" strokeWidth="1.5"/>
      </marker>
      <marker id="ae2" viewBox="0 0 10 10" refX="2" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M8 1L2 5L8 9" fill="none" stroke="#e8c547" strokeWidth="1.5"/>
      </marker>
    </defs>
    <text x="300" y="72" textAnchor="middle" fontFamily="DM Mono,monospace" fontSize="9" fill="#e8c547" opacity="0.8">skill</text>
    <text x="300" y="118" textAnchor="middle" fontFamily="DM Mono,monospace" fontSize="9" fill="#e8c547" opacity="0.8">skill</text>
    {[["Auth","#7b5ea7","#c4aef0",80],["Listing","#4fc3a1","#4fc3a1",180],["P2P","#e8c547","#e8c547",270]].map(([label,bc,tc,x])=>(
      <g key={label}>
        <rect x={x} y="158" width={label.length*9+20} height="20" rx="10" fill={bc} fillOpacity="0.2" stroke={bc} strokeWidth="0.8"/>
        <text x={x+(label.length*9+20)/2} y="173" textAnchor="middle" fontFamily="DM Mono,monospace" fontSize="9" fill={tc}>{label}</text>
      </g>
    ))}
  </svg>
);

const FoodOrderSVG = () => (
  <svg viewBox="0 0 600 200" xmlns="http://www.w3.org/2000/svg" style={{width:'100%',height:'100%'}}>
    <defs>
      <linearGradient id="bg2" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#0a1f14"/>
        <stop offset="100%" stopColor="#050e08"/>
      </linearGradient>
    </defs>
    <rect width="600" height="200" fill="url(#bg2)"/>
    {[50,100,150].map(y=><line key={y} x1="0" y1={y} x2="600" y2={y} stroke="#4fc3a1" strokeWidth="0.4" strokeOpacity="0.2"/>)}
    <rect x="60" y="20" width="80" height="140" rx="10" fill="#071008" stroke="#4fc3a1" strokeWidth="1.2"/>
    <rect x="68" y="36" width="64" height="108" rx="4" fill="#040a05"/>
    {[["Pizza",52],["Burger",72],["Noodles",92]].map(([item,y])=>(
      <g key={item}>
        <rect x="72" y={y} width="56" height="14" rx="3" fill="#4fc3a1" fillOpacity="0.2"/>
        <text x="100" y={y+10} textAnchor="middle" fontFamily="DM Mono,monospace" fontSize="8" fill="#4fc3a1">{item}</text>
      </g>
    ))}
    <rect x="72" y="116" width="56" height="18" rx="4" fill="#e8c547" fillOpacity="0.9"/>
    <text x="100" y="129" textAnchor="middle" fontFamily="DM Mono,monospace" fontSize="9" fill="#1a1200" fontWeight="700">ORDER</text>
    <path d="M145 90 L200 90" fill="none" stroke="#e8c547" strokeWidth="1.5" strokeDasharray="5,3"/>
    <polygon points="198,85 208,90 198,95" fill="#e8c547"/>
    <rect x="210" y="20" width="160" height="140" rx="6" fill="#071008" stroke="#4fc3a1" strokeWidth="1"/>
    <text x="222" y="40" fontFamily="DM Mono,monospace" fontSize="8" fill="#4fc3a1" opacity="0.8">ADMIN PANEL</text>
    <line x1="210" y1="48" x2="370" y2="48" stroke="#4fc3a1" strokeWidth="0.5" opacity="0.4"/>
    {[["Order #1","₹240",58],["Order #2","₹180",76],["Order #3","₹320",94]].map(([o,p,y])=>(
      <g key={o}>
        <rect x="220" y={y} width="8" height="8" rx="1" fill="#4fc3a1" fillOpacity="0.7"/>
        <rect x="234" y={y+2} width="55" height="4" rx="2" fill="#4fc3a1" fillOpacity="0.3"/>
        <text x="358" y={y+8} textAnchor="end" fontFamily="DM Mono,monospace" fontSize="8" fill="#4fc3a1">{p}</text>
      </g>
    ))}
    {[[0,40],[20,60],[40,75],[60,55],[80,85]].map(([xo,h],i)=>(
      <rect key={i} x={220+xo*1.2} y={115+(85-h)} width="18" height={h} rx="2" fill={i===4?"#e8c547":"#4fc3a1"} fillOpacity="0.6"/>
    ))}
    {[["🛵","Delivery",430],["💳","COD",510],["✅","Validate",576]].map(([icon,label,cx])=>(
      <g key={label}>
        <circle cx={cx} cy="80" r="28" fill="#4fc3a1" fillOpacity="0.08" stroke="#4fc3a1" strokeWidth="0.8"/>
        <text x={cx} y="88" textAnchor="middle" fontSize="20">{icon}</text>
        <text x={cx} y="122" textAnchor="middle" fontFamily="DM Mono,monospace" fontSize="8" fill="#4fc3a1">{label}</text>
      </g>
    ))}
  </svg>
);

// ── Three.js Background ──────────────────────────────────────────────────────
function ThreeCanvas() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
    script.onload = () => {
      const THREE = window.THREE;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(window.innerWidth, window.innerHeight);
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
      camera.position.z = 5;
      const geos = [new THREE.OctahedronGeometry(.4), new THREE.TetrahedronGeometry(.35), new THREE.IcosahedronGeometry(.3)];
      const cols = [0x7b5ea7, 0xe8c547, 0x4fc3a1];
      const shapes = [];
      for (let i = 0; i < 20; i++) {
        const mesh = new THREE.Mesh(
          geos[i % geos.length].clone(),
          new THREE.MeshBasicMaterial({ color: cols[i % cols.length], wireframe: true, transparent: true, opacity: .05 + Math.random() * .10 })
        );
        mesh.position.set((Math.random()-.5)*22, (Math.random()-.5)*16, -(Math.random()*8 + 8));
        mesh.scale.setScalar(.4 + Math.random() * .9);
        mesh.userData = { rx:(Math.random()-.5)*.006, ry:(Math.random()-.5)*.006, phase:Math.random()*6.28 };
        scene.add(mesh); shapes.push(mesh);
      }
      const pc = 600, pos = new Float32Array(pc*3);
      for (let i=0;i<pc;i++){pos[i*3]=(Math.random()-.5)*28;pos[i*3+1]=(Math.random()-.5)*18;pos[i*3+2]=-(Math.random()*10+6);}
      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute("position", new THREE.BufferAttribute(pos,3));
      scene.add(new THREE.Points(pGeo, new THREE.PointsMaterial({color:0x7b5ea7,size:.025,transparent:true,opacity:.18})));
      let camX=0,camY=0;
      const onMove = e => { camX=(e.clientX/window.innerWidth-.5)*1.2; camY=-(e.clientY/window.innerHeight-.5)*.8; };
      window.addEventListener("mousemove", onMove);
      let id;
      const animate = () => {
        id = requestAnimationFrame(animate);
        const t = Date.now()*.001;
        shapes.forEach(m => {
          m.rotation.x += m.userData.rx; m.rotation.y += m.userData.ry;
          m.position.y += Math.sin(t+m.userData.phase)*.003;
          m.position.x += Math.cos(t*.6+m.userData.phase)*.002;
        });
        camera.position.x += (camX - camera.position.x)*.04;
        camera.position.y += (camY - camera.position.y)*.04;
        camera.lookAt(0,0,0);
        renderer.render(scene, camera);
      };
      animate();
      const onResize = () => {
        camera.aspect = window.innerWidth/window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      };
      window.addEventListener("resize", onResize);
      return () => { cancelAnimationFrame(id); window.removeEventListener("mousemove",onMove); window.removeEventListener("resize",onResize); renderer.dispose(); };
    };
    document.head.appendChild(script);
    return () => { if (script.parentNode) script.parentNode.removeChild(script); };
  }, []);
  return <canvas ref={canvasRef} id="three-canvas"/>;
}

// ── Cursor ───────────────────────────────────────────────────────────────────
function Cursor() {
  const dotRef = useRef(null); const ringRef = useRef(null);
  useEffect(() => {
    const dot = dotRef.current, ring = ringRef.current;
    let dx=0,dy=0;
    const onMove = e => { dx=e.clientX;dy=e.clientY; dot.style.left=dx+"px"; dot.style.top=dy+"px"; };
    const onEnter = () => ring.classList.add("hover");
    const onLeave = () => ring.classList.remove("hover");
    let raf;
    const lerp = () => {
      const rx=parseFloat(ring.style.left||0), ry=parseFloat(ring.style.top||0);
      ring.style.left=(rx+(dx-rx)*.12)+"px"; ring.style.top=(ry+(dy-ry)*.12)+"px";
      raf=requestAnimationFrame(lerp);
    };
    lerp();
    window.addEventListener("mousemove", onMove);
    document.querySelectorAll("a,button,.skill-pill,.project-card,.stat-card").forEach(el=>{
      el.addEventListener("mouseenter",onEnter); el.addEventListener("mouseleave",onLeave);
    });
    return () => { cancelAnimationFrame(raf); window.removeEventListener("mousemove",onMove); };
  }, []);
  return <><div className="cursor-dot" ref={dotRef}/><div className="cursor-ring" ref={ringRef}/></>;
}

// ── Reveal on scroll ─────────────────────────────────────────────────────────
function useReveal() {
  useEffect(() => {
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => { if(e.isIntersecting){e.target.classList.add("visible");obs.unobserve(e.target);} });
    }, {threshold:.1});
    document.querySelectorAll(".reveal,.reveal-left,.reveal-right,.reveal-scale,.stagger").forEach(el=>obs.observe(el));
    return () => obs.disconnect();
  }, []);
}

const GH = () => <svg viewBox="0 0 24 24"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>;
const LI = () => <svg viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>;
const Mail = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="4" width="20" height="16" rx="2"/><polyline points="2,4 12,13 22,4"/></svg>;

// ── MAIN ─────────────────────────────────────────────────────────────────────
export default function Portfolio() {
  const [submitted, setSubmitted] = useState(false);
  useReveal();
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    try {
      const response = await fetch("http://localhost:5000/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      if (data.success) {
        setSubmitted(true);
        setFormData({ name: "", email: "", message: "" });
      } else {
        alert("Failed to send message");
      }
    } catch (error) {
      console.log(error);
      alert("Server error");
    }
  };

  const skills = [
    {name:"React.js",color:"#4fc3a1"},{name:"JavaScript",color:"#e8c547"},{name:"Node.js",color:"#7b5ea7"},
    {name:"Express",color:"#4fc3a1"},{name:"PostgreSQL",color:"#e8c547"},{name:"HTML / CSS",color:"#7b5ea7"},
    {name:"Python",color:"#4fc3a1"},{name:"PHP & MySQL",color:"#e8c547"},
  ];
  const softSkills = ["Communication","Time Management","Creativity","Problem Solving"];

  return (
    <>
      <style>{styles}</style>
      <ThreeCanvas/>
      <Cursor/>

      {/* NAV */}
      <nav>
        <div className="nav-logo">S.C</div>
        <ul className="nav-links">
          {["about","skills","experience","projects","education","contact"].map(s=>(
            <li key={s}><a href={`#${s}`}>{s}</a></li>
          ))}
        </ul>
        <div className="nav-social">
          <a href="https://github.com/sangee2403" target="_blank" rel="noreferrer" aria-label="GitHub"><GH/></a>
          <a href="https://linkedin.com/in/sangeetha-c-a78b83343" target="_blank" rel="noreferrer" aria-label="LinkedIn"><LI/></a>
        </div>
      </nav>

      {/* HERO */}
      <section className="hero" id="hero">
        <div className="hero-inner">

          {/* LEFT — text content */}
          <div className="hero-left">
            <div className="hero-eyebrow">Software Developer</div>
            <h1 className="hero-name">
              <span className="line1" data-text="Sangeetha">Sangeetha</span>
            </h1>
            <p className="hero-sub">
              Full-stack developer crafting responsive &amp; scalable web applications.
              Passionate about clean code, user experience, and emerging technologies.
            </p>
            <div className="hero-cta">
              <a href="#projects" className="btn-primary">View Projects</a>
              <a href="#contact" className="btn-outline">Contact Me</a>
              <a href="/sangeetha_resume.pdf" download className="btn-outline">↓ Download Resume</a>
            </div>
            <div className="hero-social">
              <a href="https://github.com/sangee2403" target="_blank" rel="noreferrer"><GH/> GitHub</a>
              <a href="https://linkedin.com/in/sangeetha-c-a78b83343" target="_blank" rel="noreferrer"><LI/> LinkedIn</a>
              <a href="mailto:sangeethac384@gmail.com" className="mail-link"><Mail/> Email Me</a>
            </div>
          </div>

          {/* RIGHT — photo */}
          <div className="hero-right">
            <div className="photo-frame-wrap">
              <div className="photo-glow"/>
              <div className="photo-grid-bg"/>
              {/*
                ────────────────────────────────────────────────
                Replace the src below with your actual photo path.
                e.g.  src="/sangeetha.jpg"
                       src="/images/profile.png"
                ────────────────────────────────────────────────
              */}
              <img
                src="/profile_pic.png"
                alt="Sangeetha C"
                className="photo-main"
                onError={e => {
                  // Fallback placeholder when no photo is set
                  e.target.style.display = 'none';
                  e.target.nextSibling.style.display = 'flex';
                }}
              />
              {/* Placeholder shown until real photo is added */}
              <div style={{
                display:'flex', flexDirection:'column', alignItems:'center',
                justifyContent:'center', width:'300px', height:'300px',
                border:'3px solid rgba(123,94,167,0.5)',
                background:'rgba(123,94,167,0.06)',
                borderRadius:'50%', position:'absolute', top:0, left:0, zIndex:1,
              }}>
                <svg width="64" height="64" viewBox="0 0 64 64" fill="none" style={{marginBottom:'12px'}}>
                </svg>
              
              </div>
              <div className="photo-scan"/>
              <div className="photo-dot1"/>
              <div className="photo-dot2"/>
              <div className="photo-badge">
                <span className="badge-dot"/>
                Available for work
              </div>
            </div>
          </div>

        </div>

        <div className="hero-scroll-hint">
          <div className="scroll-arrow"><span/><span/><span/></div>
          <span>Scroll to explore</span>
        </div>
      </section>

      {/* ABOUT */}
      <section id="about">
        <div className="section-label">About Me</div>
        <h2 className="section-title reveal">Building the web,<br/>one line at a time.</h2>
        <div className="about-grid">
          <div className="about-text reveal-left">
            <p>I'm a <strong>Software Developer</strong> based in Thoothukudi, Tamil Nadu, currently completing my <strong>MCA at Kamaraj College</strong>. I specialize in building full-stack web applications using modern JavaScript ecosystems.</p>
            <br/>
            <p>With hands-on internship experience at <strong>Digisailor</strong>, I've worked on real-world projects involving React frontends, Node.js backends, PostgreSQL databases, and XML-based data processing pipelines.</p>
            <br/>
            <p>When I'm not coding, I'm exploring <strong>new technologies</strong> and sharpening my problem-solving skills through personal projects.</p>
          </div>
          <div className="about-stats stagger reveal-right">
            {[{num:"2+",label:"Years Learning"},{num:"6mo",label:"Internship"},{num:"2",label:"Major Projects"},{num:"8+",label:"Tech Skills"}].map(({num,label})=>(
              <div className="stat-card" key={label}><div className="stat-num">{num}</div><div className="stat-label">{label}</div></div>
            ))}
          </div>
        </div>
      </section>

      {/* SKILLS */}
      <section id="skills" className="skills-section">
        <div className="section-label">Technical Skills</div>
        <h2 className="section-title reveal">Tools of the trade</h2>
        <div className="skills-grid stagger reveal">
          {skills.map(({name,color})=>(
            <div className="skill-pill" key={name}>
              <span className="skill-dot" style={{background:color}}/><span className="skill-name">{name}</span>
            </div>
          ))}
          {softSkills.map(s=>(
            <div className="skill-pill" key={s}>
              <span className="skill-dot" style={{background:"#6b6580"}}/><span className="skill-name" style={{color:"#6b6580"}}>{s}</span>
            </div>
          ))}
        </div>
      </section>

      {/* EXPERIENCE */}
      <section id="experience">
        <div className="section-label">Work Experience</div>
        <h2 className="section-title reveal">Where I've worked</h2>
        <div className="reveal-scale">
          <div className="exp-card">
            <div className="exp-top">
              <div>
                <div className="exp-title">Software Developer Intern</div>
                <div className="exp-company">Digisailor · Thoothukudi, Tamil Nadu</div>
              </div>
              <div className="exp-date">Dec 2025 – May 2026</div>
            </div>
            <ul className="exp-bullets">
  <li>Worked on full-stack development tasks and contributed to building real-time applications.</li>
  <li>Gained hands-on experience in live XML (DITA) documentation projects.</li>
  <li>Involved in structured authoring, content structuring, and XML-based documentation workflows.</li>
  <li>Developed and maintained technical documentation using XML-based standards (DITA).</li>
  <li>Collaborated with team members to deliver clean, structured, and maintainable outputs.</li>
</ul>
          </div>
        </div>
      </section>

      {/* PROJECTS */}
      <section id="projects" style={{background:"var(--surface)"}}>
        <div className="section-label">Projects</div>
        <h2 className="section-title reveal">Things I've built</h2>
        <div className="projects-grid">
          <div className="project-card reveal-left">
            <div className="project-img"><SkillExchangeSVG/></div>
            <div className="project-body">
              <div className="project-num">01</div>
              <div className="project-title">Decentralized Skill Exchange Marketplace</div>
              <div className="project-stack">
                {["React","Node.js","Express","PostgreSQL"].map(t=><span className="stack-tag" key={t}>{t}</span>)}
              </div>
              <div className="project-desc">A peer-to-peer skill exchange platform enabling direct collaboration without intermediaries. Features user authentication, skill listings, and a fully responsive UI/UX.</div>
              <div style={{marginTop:"20px", display:"flex", gap:"12px"}}>
                <a href="https://skill-swap-eight-beryl.vercel.app/"
                target="_blank"
                rel="noreferrer"
                className="btn-primary"
                style={{padding:"10px 18px", fontSize:".7rem"}}>
                  Live Demo
                  </a>
                  <a href="https://github.com/sangee2403/skill-swap"
                  target="_blank"
                  rel="noreferrer"
                  className="btn-outline"
                  style={{padding:"10px 18px", fontSize:".7rem"}}
                  >
                  GitHub
                  </a>
              </div>
            </div>
          </div>
          <div className="project-card reveal-right">
            <div className="project-img"><FoodOrderSVG/></div>
            <div className="project-body">
              <div className="project-num">02</div>
              <div className="project-title">Food Ordering System</div>
              <div className="project-stack">
                {["HTML","CSS","JavaScript","PHP","MySQL"].map(t=><span className="stack-tag" key={t}>{t}</span>)}
              </div>
              <div className="project-desc">A dynamic responsive web app for browsing menus and placing orders with cash-on-delivery. Includes an admin panel for managing food items and customer orders.</div>
              <div style={{marginTop:"20px", display:"flex", gap:"12px"}}>
                <a href="https://food-system.infinityfreeapp.com"
                target="_blank"
                rel="noreferrer"
                className="btn-primary"
                style={{padding:"10px 18px", fontSize:".7rem"}}>
                  Live Demo
                  </a>
                  <a href="https://github.com/sangee2403/food-system"
                  target="_blank"
                  rel="noreferrer"
                  className="btn-outline"
                  style={{padding:"10px 18px", fontSize:".7rem"}}
                  >
                  GitHub
                  </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* EDUCATION */}
      <section id="education">
        <div className="section-label">Education</div>
        <h2 className="section-title reveal">Academic Background</h2>
        <div className="edu-timeline reveal">
          <div className="edu-item">
            <div className="edu-degree">MCA — Master of Computer Application</div>
            <div className="edu-school">Kamaraj College (Autonomous)</div>
            <div className="edu-location">Thoothukudi, Tamil Nadu</div>
            <div style={{marginTop:"10px",color:"white",fontSize:".82rem",letterSpacing:".08em"}}>CGPA: 8.2</div>
            <span className="edu-year">July 2024 – April 2026</span>
          </div>
          <div className="edu-item">
            <div className="edu-degree">BCA — Bachelor of Computer Application</div>
            <div className="edu-school">Govindammal Aditanar College For Women</div>
            <div className="edu-location">Tiruchendur, Tamil Nadu</div>
            <div style={{marginTop:"10px",color:"white",fontSize:".82rem",letterSpacing:".08em"}}>CGPA: 7.5</div>
            <span className="edu-year">July 2021 – May 2024</span>
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="contact-section">
        <div className="section-label">Contact</div>
        <h2 className="section-title reveal">Let's connect</h2>
        <div className="contact-inner reveal">
          <div>
            {[{icon:"✉",label:"Email",val:"sangeethac384@gmail.com",href:"mailto:sangeethac384@gmail.com"},
              {icon:"📞",label:"Phone",val:"+91 9751635669",href:"tel:+919751635669"},
              {icon:"📍",label:"Location",val:"Thoothukudi, Tamil Nadu",href:null}].map(({icon,label,val,href})=>(
              <div className="contact-item" key={label}>
                <div className="contact-icon">{icon}</div>
                <div className="contact-detail">
                  <small>{label}</small>
                  {href ? <a href={href}>{val}</a> : val}
                </div>
              </div>
            ))}
            <div className="contact-social-row">
              <a className="social-btn" href="https://github.com/sangee2403" target="_blank" rel="noreferrer"><GH/> GitHub</a>
              <a className="social-btn" href="https://linkedin.com/in/sangeetha-c-a78b83343" target="_blank" rel="noreferrer"><LI/> LinkedIn</a>
            </div>
          </div>
          <div>
            {submitted ? (
              <div style={{padding:"40px",border:"1px solid var(--accent3)",color:"var(--accent3)",textAlign:"center",fontFamily:"Syne,sans-serif",fontSize:"1.2rem"}}>
                ✓ Message sent! I'll get back to you soon.
              </div>
            ) : (
              <>
                <div className="form-group"><label>Your Name</label><input type="text" name="name" placeholder="Jane Doe" value={formData.name} onChange={handleChange}/></div>
                <div className="form-group"><label>Email</label><input type="email" name="email" placeholder="jane@example.com" value={formData.email} onChange={handleChange}/></div>
                <div className="form-group"><label>Message</label><textarea name="message" placeholder="Tell me about your project..." value={formData.message} onChange={handleChange}/></div>
                <button className="btn-primary" style={{width:"100%",border:"none",cursor:"none"}} onClick={handleSubmit}>Send Message</button>
              </>
            )}
          </div>
        </div>
      </section>

      <footer>
        <div className="footer-copy">© 2026 Sangeetha C — All rights reserved</div>
        <div className="footer-made">Designed & built with <span>♥</span> + React + Three.js</div>
      </footer>
    </>
  );
}
