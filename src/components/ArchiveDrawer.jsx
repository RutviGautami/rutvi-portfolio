import React, { useState } from 'react';
import { X, ArrowUpRight, Github, Mail, ExternalLink, GraduationCap, Award, Briefcase, Globe } from 'lucide-react';
import {
  PROFILE,
  PROJECTS,
  EXPERIENCE,
  EDUCATION,
  ACHIEVEMENTS,
  SPOKEN_LANGUAGES,
  STATS,
  SKILLS,
} from '../data/portfolioData';

const CATEGORIES = ['ALL', 'FULL-STACK', 'AI & ML', 'DATA ANALYTICS', 'CREATIVE WEB'];

export default function ArchiveDrawer({ isOpen, onClose, activeSection, setActiveSection, onEmailClick }) {
  const [projectFilter, setProjectFilter] = useState('ALL');

  if (!isOpen) return null;

  const filteredProjects =
    projectFilter === 'ALL'
      ? PROJECTS
      : PROJECTS.filter((p) => p.category === projectFilter);

  return (
    <div className="fixed inset-0 z-50 bg-[#03040a]/95 backdrop-blur-2xl flex flex-col text-white overflow-hidden">
      {/* Soft Atmospheric Bioluminescent Glow Backdrop (No Cyber Grid) */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(circle at 82% 16%, rgba(0, 212, 255, 0.14), transparent 45%), radial-gradient(circle at 18% 82%, rgba(0, 102, 255, 0.12), transparent 48%)',
        }}
        aria-hidden="true"
      />

      {/* Top Atmospheric Header */}
      <div className="relative z-10 px-6 sm:px-10 py-5 flex flex-wrap items-center justify-between gap-4 bg-black/40">
        <div className="flex items-center gap-3">
          <span className="w-2 h-2 rounded-full bg-[#00D4FF] shadow-[0_0_12px_#00D4FF] animate-pulse" />
          <span className="font-mono-hud text-xs tracking-[0.25em] text-white uppercase">
            {PROFILE.name}
          </span>
        </div>

        {/* Section Tabs */}
        <div className="flex flex-wrap items-center gap-2 font-mono-hud text-[11px] tracking-[0.16em]">
          {[
            { id: 'projects', label: '01 · PROJECTS' },
            { id: 'experience', label: '02 · EXPERIENCE & EDU' },
            { id: 'contact', label: '03 · SKILLS & LINKS' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveSection(tab.id)}
              className={`px-4 py-1.5 rounded-full transition-all duration-300 cursor-pointer border ${
                activeSection === tab.id
                  ? 'border-[#00D4FF]/60 bg-[#00D4FF]/15 text-[#00D4FF] shadow-[0_0_20px_rgba(0,212,255,0.22)]'
                  : 'border-white/10 text-white/60 hover:text-white hover:border-white/25'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          onClick={onClose}
          className="flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-white/15 hover:border-[#00D4FF]/60 hover:shadow-[0_0_16px_rgba(0,212,255,0.2)] text-xs font-mono-hud tracking-[0.2em] text-white/80 hover:text-white transition-all duration-300 cursor-pointer"
        >
          <X className="w-3.5 h-3.5" /> CLOSE
        </button>

        {/* Soft fading bottom divider line */}
        <div
          className="absolute bottom-0 left-0 right-0 h-[1px]"
          style={{
            background: 'linear-gradient(90deg, transparent, rgba(0, 212, 255, 0.35), rgba(255,255,255,0.2), transparent)',
          }}
        />
      </div>

      {/* Scrollable Content */}
      <div className="relative z-10 flex-1 overflow-y-auto px-6 sm:px-10 py-8">
        <div className="max-w-6xl mx-auto">
          {/* =======================================================
              01 · PROJECTS (Staggered Card Animations)
              ======================================================= */}
          {activeSection === 'projects' && (
            <div className="space-y-6">
              <div className="relative flex flex-wrap items-end justify-between gap-4 pb-5">
                <div>
                  <div className="font-mono-hud text-[10px] tracking-[0.3em] text-[#00D4FF]">
                    DEPLOYED BUILDS &amp; SYSTEMS
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight uppercase mt-1">
                    Selected Engineering Work
                  </h2>
                </div>

                <div className="flex flex-wrap gap-1.5 font-mono-hud text-[10px] tracking-[0.14em]">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setProjectFilter(cat)}
                      className={`px-3.5 py-1 rounded-full transition-all duration-300 cursor-pointer border ${
                        projectFilter === cat
                          ? 'border-[#00D4FF]/60 bg-[#00D4FF]/15 text-[#00D4FF] shadow-[0_0_16px_rgba(0,212,255,0.2)]'
                          : 'border-white/10 text-white/55 hover:text-white hover:border-white/30'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div
                  className="absolute bottom-0 left-0 right-0 h-[1px]"
                  style={{
                    background: 'linear-gradient(90deg, rgba(0,212,255,0.35), rgba(255,255,255,0.12), transparent)',
                  }}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filteredProjects.map((proj, idx) => (
                  <article
                    key={`${projectFilter}-${proj.code}`}
                    style={{ animationDelay: `${idx * 65}ms` }}
                    className="animate-card-in group rounded-2xl border border-white/10 hover:border-[#00D4FF]/45 bg-white/[0.025] hover:bg-white/[0.045] p-6 flex flex-col justify-between gap-4 transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_12px_40px_rgba(0,212,255,0.12)]"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 font-mono-hud text-[10px] tracking-[0.2em]">
                        <span className="text-[#00D4FF]">
                          {proj.code} · {proj.category}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-white/[0.05] text-white/75">
                          {proj.badge}
                        </span>
                      </div>

                      <h3 className="text-lg font-bold text-white group-hover:text-[#00D4FF] transition-colors duration-300">
                        {proj.title}
                      </h3>

                      <p className="text-xs leading-relaxed text-[#A0A0A0]">
                        {proj.summary}
                      </p>

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {proj.stack.map((tech) => (
                          <span
                            key={tech}
                            className="px-2.5 py-0.5 rounded-full bg-white/[0.04] font-mono-hud text-[10px] text-white/75"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="relative flex flex-wrap items-center gap-2.5 pt-4 font-mono-hud text-[11px] tracking-[0.14em]">
                      <div
                        className="absolute top-0 left-0 right-0 h-[1px]"
                        style={{
                          background: 'linear-gradient(90deg, rgba(255,255,255,0.16), transparent)',
                        }}
                      />
                      {proj.liveUrl && (
                        <a
                          href={proj.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#00D4FF]/50 bg-[#00D4FF]/10 hover:bg-[#00D4FF]/25 hover:shadow-[0_0_16px_rgba(0,212,255,0.28)] text-[#00D4FF] transition-all duration-300"
                        >
                          LIVE DEMO <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {proj.externalUrl && (
                        <a
                          href={proj.externalUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#00D4FF]/50 bg-[#00D4FF]/10 hover:bg-[#00D4FF]/25 hover:shadow-[0_0_16px_rgba(0,212,255,0.28)] text-[#00D4FF] transition-all duration-300"
                        >
                          SHOWCASE <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {proj.repoUrl && (
                        <a
                          href={proj.repoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-white/15 hover:border-white/50 text-white/80 hover:text-white transition-all duration-300"
                        >
                          <Github className="w-3.5 h-3.5" /> SOURCE CODE
                        </a>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* =======================================================
              02 · EXPERIENCE, EDUCATION & ACHIEVEMENTS (Animated Timelines)
              ======================================================= */}
          {activeSection === 'experience' && (
            <div className="space-y-10">
              {/* Metrics Row */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {STATS.map((st, idx) => (
                  <div
                    key={st.label}
                    style={{ animationDelay: `${idx * 60}ms` }}
                    className="animate-card-in rounded-2xl border border-white/10 hover:border-[#00D4FF]/45 bg-white/[0.025] p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_0_24px_rgba(0,212,255,0.14)]"
                  >
                    <div className="font-mono-hud text-[10px] tracking-[0.22em] text-white/50">
                      {st.label}
                    </div>
                    <div className="text-2xl font-bold text-[#00D4FF] mt-2">
                      {st.value}
                    </div>
                  </div>
                ))}
              </div>

              {/* Two-Column Animated Timelines */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Experience & Leadership Timeline */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 font-mono-hud text-[10px] tracking-[0.3em] text-[#00D4FF]">
                    <Briefcase className="w-3.5 h-3.5" /> EXPERIENCE &amp; LEADERSHIP
                  </div>

                  <div className="relative pl-7 space-y-5">
                    {/* Animated soft-fading glowing timeline rail */}
                    <div
                      className="animate-timeline-line absolute left-0 top-2 bottom-2 w-[2px] rounded-full"
                      style={{
                        background: 'linear-gradient(180deg, #00D4FF, rgba(0, 212, 255, 0.35), transparent)',
                        boxShadow: '0 0 12px rgba(0, 212, 255, 0.45)',
                      }}
                    />

                    {EXPERIENCE.map((exp, idx) => (
                      <div
                        key={exp.role}
                        style={{ animationDelay: `${120 + idx * 110}ms` }}
                        className="animate-card-in relative rounded-2xl border border-white/10 hover:border-[#00D4FF]/45 bg-white/[0.025] p-5 transition-all duration-400 hover:-translate-y-0.5 hover:shadow-[0_10px_30px_rgba(0,212,255,0.1)]"
                      >
                        <span className="absolute -left-[33px] top-6 w-3 h-3 rounded-full bg-[#00D4FF] shadow-[0_0_14px_#00D4FF]" />
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                          <h3 className="text-base font-bold text-white">{exp.role}</h3>
                          <span className="font-mono-hud text-[10px] tracking-[0.16em] px-2.5 py-0.5 rounded-full bg-[#00D4FF]/10 text-[#00D4FF]">
                            {exp.duration}
                          </span>
                        </div>
                        <div className="font-mono-hud text-[11px] text-white/70 mb-2">
                          {exp.org}
                        </div>
                        <p className="text-xs text-[#A0A0A0] leading-relaxed">
                          {exp.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Education & Schooling Timeline */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 font-mono-hud text-[10px] tracking-[0.3em] text-[#00D4FF]">
                    <GraduationCap className="w-3.5 h-3.5" /> EDUCATION &amp; SCHOOLING
                  </div>

                  <div className="relative pl-7 space-y-5">
                    {/* Animated soft-fading white/cyan timeline rail */}
                    <div
                      className="animate-timeline-line absolute left-0 top-2 bottom-2 w-[2px] rounded-full"
                      style={{
                        background: 'linear-gradient(180deg, rgba(255,255,255,0.75), rgba(0, 212, 255, 0.35), transparent)',
                        boxShadow: '0 0 10px rgba(255, 255, 255, 0.25)',
                      }}
                    />

                    {EDUCATION.map((edu, idx) => (
                      <div
                        key={edu.degree}
                        style={{ animationDelay: `${160 + idx * 110}ms` }}
                        className="animate-card-in relative rounded-2xl border border-white/10 hover:border-[#00D4FF]/45 bg-white/[0.025] p-5 transition-all duration-400 hover:-translate-y-0.5 hover:shadow-[0_10px_30px_rgba(0,212,255,0.1)]"
                      >
                        <span className="absolute -left-[33px] top-6 w-3 h-3 rounded-full bg-white shadow-[0_0_12px_rgba(255,255,255,0.75)]" />
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                          <h3 className="text-base font-bold text-white">{edu.institution}</h3>
                          <span className="font-mono-hud text-[10px] tracking-[0.16em] px-2.5 py-0.5 rounded-full bg-white/10 text-white">
                            {edu.score}
                          </span>
                        </div>
                        <div className="font-mono-hud text-[11px] text-[#00D4FF] mb-2">
                          {edu.degree} · {edu.period}
                        </div>
                        <p className="text-xs text-[#A0A0A0] leading-relaxed">
                          {edu.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Achievements */}
              <div
                style={{ animationDelay: '380ms' }}
                className="animate-card-in rounded-2xl border border-white/10 bg-white/[0.025] p-6 space-y-4"
              >
                <div className="flex items-center gap-2 font-mono-hud text-[10px] tracking-[0.3em] text-[#FFB36B]">
                  <Award className="w-3.5 h-3.5" /> ACHIEVEMENTS &amp; COMPETITIONS
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {ACHIEVEMENTS.map((item) => (
                    <div
                      key={item}
                      className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] text-xs text-white/90 transition-colors"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#00D4FF] shadow-[0_0_8px_#00D4FF] shrink-0" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* =======================================================
              03 · SKILLS, LANGUAGES & LINKS
              ======================================================= */}
          {activeSection === 'contact' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {SKILLS.map((grp, idx) => (
                  <div
                    key={grp.group}
                    style={{ animationDelay: `${idx * 75}ms` }}
                    className="animate-card-in rounded-2xl border border-white/10 hover:border-[#00D4FF]/45 bg-white/[0.025] p-5 space-y-3 transition-all duration-300 hover:-translate-y-0.5"
                  >
                    <div className="font-mono-hud text-[10px] tracking-[0.25em] text-[#00D4FF]">
                      {grp.group}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {grp.items.map((item) => (
                        <span
                          key={item}
                          className="px-3 py-1 rounded-full bg-white/[0.05] hover:bg-[#00D4FF]/15 hover:text-[#00D4FF] text-xs font-mono-hud text-white/85 transition-colors"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Spoken Languages */}
              <div
                style={{ animationDelay: '280ms' }}
                className="animate-card-in rounded-2xl border border-white/10 bg-white/[0.025] p-5 flex flex-wrap items-center justify-between gap-4"
              >
                <div className="flex items-center gap-2 font-mono-hud text-[10px] tracking-[0.25em] text-[#00D4FF]">
                  <Globe className="w-3.5 h-3.5" /> SPOKEN LANGUAGES
                </div>
                <div className="flex flex-wrap gap-2">
                  {SPOKEN_LANGUAGES.map((lang) => (
                    <span
                      key={lang}
                      className="px-3.5 py-1 rounded-full bg-white/[0.05] font-mono-hud text-xs text-white/90"
                    >
                      {lang}
                    </span>
                  ))}
                </div>
              </div>

              {/* Direct Contact & Coding Profiles */}
              <div
                style={{ animationDelay: '340ms' }}
                className="animate-card-in rounded-2xl border border-white/15 bg-white/[0.03] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6"
              >
                <div className="space-y-1.5">
                  <div className="font-mono-hud text-[10px] tracking-[0.25em] text-[#22C55E]">
                    • AVAILABLE FOR INTERNSHIPS &amp; ENGINEERING ROLES
                  </div>
                  <h3 className="text-xl font-bold text-white">{PROFILE.name}</h3>
                  <p className="text-xs text-[#A0A0A0]">
                    {PROFILE.institution} · {PROFILE.location} · {PROFILE.email} · {PROFILE.phone}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2.5 font-mono-hud text-[11px]">
                  <button
                    onClick={onEmailClick}
                    className="px-3.5 py-1.5 rounded-full border border-white/15 hover:border-[#00D4FF]/60 hover:bg-[#00D4FF]/10 hover:text-[#00D4FF] transition-all duration-300 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Mail className="w-3 h-3" /> EMAIL <ArrowUpRight className="w-3 h-3" />
                  </button>
                  {[
                    { label: 'GITHUB', href: PROFILE.github },
                    { label: 'LINKEDIN', href: PROFILE.linkedin },
                    { label: 'LEETCODE', href: PROFILE.leetcode },
                    { label: 'CODEFORCES', href: PROFILE.codeforces },
                    { label: 'HACKERRANK', href: PROFILE.hackerrank },
                  ].map((link) => (
                    <a
                      key={link.label}
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3.5 py-1.5 rounded-full border border-white/15 hover:border-[#00D4FF]/60 hover:bg-[#00D4FF]/10 hover:text-[#00D4FF] transition-all duration-300 inline-flex items-center gap-1"
                    >
                      {link.label} <ArrowUpRight className="w-3 h-3" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
