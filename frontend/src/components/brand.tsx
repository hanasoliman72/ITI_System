
export function Logo({ mini = false }: { mini?: boolean }) {
  return <div className="flex min-w-0 items-center gap-3"><div className="flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-brand text-lg font-extrabold tracking-[-.09em] text-white">ITI</div>{!mini && <div><div className="text-[17px] leading-tight font-extrabold tracking-tight text-ink">ITI System</div><div className="mt-0.5 text-sm leading-tight text-muted">Academic Portal</div></div>}</div>
}

export function Avatar({ name, size = 'size-9' }: { name: string; size?: string }) {
  return <div aria-hidden="true" className={`flex ${size} shrink-0 items-center justify-center rounded-full bg-[#f9e8e9] font-bold text-[#9d2732]`}>{name.replace(/^(Dr\.|Eng\.) /, '').split(/\s+/).slice(0, 2).map(s => s[0]).join('').toUpperCase()}</div>
}

export function CampusArt() {
  return <svg aria-hidden="true" viewBox="0 0 420 235" className="h-full w-full" fill="none">
    <defs><pattern id="dots" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.2" fill="#d89094"/></pattern><linearGradient id="campusRoof" x1="130" y1="90" x2="345" y2="160" gradientUnits="userSpaceOnUse"><stop stopColor="#f6c7c9"/><stop offset="1" stopColor="#eca1a8"/></linearGradient></defs>
    <circle cx="257" cy="113" r="101" fill="#f8dfe1"/><circle cx="257" cy="113" r="113" stroke="#efc4c7" strokeDasharray="4 6"/>
    <path d="M316 40h75v70h-75zM59 115h66v64H59z" fill="url(#dots)" opacity=".65"/>
    <path d="M65 84h14m-7-7v14M373 115h16m-8-8v16M330 29h12m-6-6v12M116 40h10m-5-5v10" stroke="#cc777d" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="m61 184 160-57 155 44-136 52z" fill="#f3c8cc" opacity=".6"/>
    <path d="m74 178 156-57 140 43-136 55z" fill="#fff2f2" stroke="#d7979b" strokeWidth="1.3"/>
    <path d="m74 178 160 41 136-55v7l-136 55-160-41z" fill="#efb8bd" stroke="#d7979b" strokeWidth="1.3"/>
    <path d="M146 113v63l89 24v-63z" fill="#f9dbdc" stroke="#c97980" strokeWidth="1.4"/>
    <path d="m235 137 78-29v60l-78 32z" fill="#efadb4" stroke="#c97980" strokeWidth="1.4"/>
    <path d="m131 113 84-36 113 31-92 35z" fill="url(#campusRoof)" stroke="#c97980" strokeWidth="1.5"/>
    <path d="m131 113 105 30 92-35v7l-92 35-105-30z" fill="#f3bfc2" stroke="#c97980" strokeWidth="1.4"/>
    <path d="m154 111 61-26 90 24-70 26z" fill="#fce4e5" stroke="#d28b90" strokeWidth="1.2"/>
    <path d="m166 138 13 4v15l-13-4zm23 6 13 4v15l-13-4zm23 6 13 4v15l-13-4z" fill="#fff3f2" stroke="#ce858a" strokeWidth="1.2"/>
    <path d="m164 162 14 4v13l-14-4zm25 7 13 4v15l-13-4zm23 6 13 4v15l-13-4z" fill="#eaa6ac" stroke="#ce858a" strokeWidth="1.2"/>
    <path d="m247 149 12-5v14l-12 5zm20-8 12-5v14l-12 5zm20-8 12-5v14l-12 5z" fill="#ffe7e8" stroke="#c97980" strokeWidth="1.2"/>
    <path d="m264 180 0-17 19-8v17m-26 13 33-13m-37 17 41-16" stroke="#b9626b" strokeWidth="1.5"/>
    <path d="m224 87 11-5 12 4v14l-12 5-11-3z" fill="#f3b8be" stroke="#c97980" strokeWidth="1.2"/>
    <path d="M235 84V50m0 1 29-10v15l-29 10" fill="#c95e69" stroke="#b95a63" strokeWidth="1.5" strokeLinejoin="round"/>
    <path d="M120 172v-19m218 19v-21m-18 28v-15" stroke="#b97078" strokeWidth="1.5"/>
    <path d="M120 156c-15 0-14-9 0-24 14 15 15 24 0 24zm218-2c-15 0-14-9 0-24 14 15 15 24 0 24zm-18 14c-11 0-10-7 0-18 10 11 11 18 0 18z" fill="#f0b0b6" stroke="#c97980" strokeWidth="1.2"/>
    <path d="M111 176l14 4m211-5 9-4m-32 11 13-4" stroke="#d28b90" strokeLinecap="round"/>
  </svg>
}
