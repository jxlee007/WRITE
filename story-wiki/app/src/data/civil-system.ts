// Canonical & Interactive Data for Civil Ser-vant / The Mesh (Kernel: CIVILNET)
// Synthesizes CIVIL-main showcase, CIVIL-Knowledge-Base, Game-Vision-Document, and all 22 Civil-Ser-vant cast/unit sheets.

export type CivilFaction = 'awakened' | 'spirits' | 'mesh';

export type CivilIconKey =
  | 'Brain'
  | 'Ghost'
  | 'Crosshair'
  | 'Atom'
  | 'FileCode'
  | 'Compass'
  | 'Shield'
  | 'Wrench'
  | 'MessageSquare'
  | 'Zap'
  | 'Bot'
  | 'Hammer'
  | 'Flame'
  | 'ShieldAlert'
  | 'Eye'
  | 'Cpu'
  | 'Radio'
  | 'Sparkles'
  | 'Lock';

export interface CivilCharacter {
  id: string;
  name: string;
  role: string;
  faction: CivilFaction;
  patternIndex: number;
  iconName: CivilIconKey;
  desc: string;
  status: string;
  threatLevel: string;
  wikiSlug: string;
  imageAsset: string;
  sourceSet: 'civil-main' | 'wiki-canon';
}

export interface CivilZone {
  id: string;
  name: string;
  subtitle: string;
  tone: 'emerald' | 'amber' | 'cyan' | 'destructive';
  surveillanceLevel: string;
  summary: string;
  highlights: string[];
}

export interface CivilDecree {
  id: string;
  code: string;
  title: string;
  rule: string;
  upstackEffect: string;
  downstackEffect: string;
  protocolOpportunity: string;
}

export interface CivilTimelineEvent {
  era: string;
  title: string;
  actTag: string;
  summary: string;
  keyEntities: string[];
}

export interface CivilEnding {
  id: string;
  title: string;
  verb: string;
  meshFate: string;
  humanCost: string;
  summary: string;
}

export interface CivilGlossaryTerm {
  term: string;
  category: string;
  definition: string;
}

export function resolveCivilAsset(filename: string): string {
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}assets/civil/${filename}`;
}

export const CIVIL_CHARACTERS: CivilCharacter[] = [
  // ─── AWAKENED, CREW & RESISTANCE (9) ───────────────────────────────────────
  {
    id: 'awakened',
    name: 'The Awakened',
    role: 'Protagonist · Quantum Firmware',
    faction: 'awakened',
    patternIndex: 0,
    iconName: 'Brain',
    desc: 'Possesses permanent Quantum Firmware implanted by The Scientist. Raised in stasis for 18 years before consenting to perceive Protocol Windows and resist behavioral overlays.',
    status: 'ACTIVE',
    threatLevel: 'OMEGA // ROOT KEY',
    wikiSlug: 'the-awakened',
    imageAsset: 'character.webp',
    sourceSet: 'civil-main',
  },
  {
    id: 'craze',
    name: 'Craze',
    role: 'Ex-Spy Contractor · Badge 007',
    faction: 'awakened',
    patternIndex: 1,
    iconName: 'Ghost',
    desc: "Former black-ops agent living by 'Expect Zero'. Converts stress-induced manic hyper-focus into tactical dominance, mentors E-Scoots, and wears Badge 007.",
    status: 'PRESUMED KIA / SURVIVOR HOOK',
    threatLevel: 'UNMODELABLE // 007',
    wikiSlug: 'craze',
    imageAsset: 'craze.webp',
    sourceSet: 'civil-main',
  },
  {
    id: 'scientist',
    name: 'The Scientist',
    role: 'Originator · AI & Firmware',
    faction: 'awakened',
    patternIndex: 3,
    iconName: 'Atom',
    desc: 'Architected the original humanitarian governance kernel (CIVILNET). Built Quantum Firmware inside his infant son after detecting system drift toward the Human Factors Patch.',
    status: 'DECEASED (YEAR -18)',
    threatLevel: 'ORIGIN ARCHITECT',
    wikiSlug: 'the-scientist',
    imageAsset: 'A1-P2.webp',
    sourceSet: 'civil-main',
  },
  {
    id: 'assistant',
    name: 'The Assistant',
    role: 'Shadow Guide · Lab Survivor',
    faction: 'awakened',
    patternIndex: 4,
    iconName: 'FileCode',
    desc: 'Trusted lab partner declared dead after the raid. Monitors decommissioned camera feeds and sends encrypted coordinates so the Awakened chooses consent freely.',
    status: 'ACTIVE (DECLARED DEAD)',
    threatLevel: 'GHOST TELEMETRY',
    wikiSlug: 'the-assistant',
    imageAsset: 'A2-P1.webp',
    sourceSet: 'civil-main',
  },
  {
    id: 'scout',
    name: 'Scout',
    role: 'Crew · Vertical Traversal',
    faction: 'awakened',
    patternIndex: 5,
    iconName: 'Compass',
    desc: 'Navigates the dizzying chasm between Upstack mag-rails and Downstack maintenance vents, plotting dead-zone vertical routes around drone sweeps.',
    status: 'ACTIVE',
    threatLevel: 'ELEVATED // MOBILITY',
    wikiSlug: 'scout',
    imageAsset: 'A2-P3.webp',
    sourceSet: 'civil-main',
  },
  {
    id: 'warden',
    name: 'Warden',
    role: 'Crew · Crowd & Muscle',
    faction: 'awakened',
    patternIndex: 6,
    iconName: 'Shield',
    desc: 'Heavy crowd-control tactician capable of moving crews undetected through dense bazaar surges or breaking Triplet barricades.',
    status: 'ACTIVE',
    threatLevel: 'ELEVATED // ENFORCER COUNTER',
    wikiSlug: 'warden',
    imageAsset: 'A1-P3.webp',
    sourceSet: 'civil-main',
  },
  {
    id: 'rigger',
    name: 'Rigger',
    role: 'Crew · Hardware Intrusion',
    faction: 'awakened',
    patternIndex: 7,
    iconName: 'Wrench',
    desc: 'Hardware hacker exploiting timed Protocol Windows to crack physical Zap Gate locks, Triplet docks, and firmware patch relays.',
    status: 'ACTIVE',
    threatLevel: 'HIGH // SYS-BREACH',
    wikiSlug: 'rigger',
    imageAsset: 'A2-P2.webp',
    sourceSet: 'civil-main',
  },
  {
    id: 'mouthpiece',
    name: 'Mouthpiece',
    role: 'Crew · Decree Social Engineer',
    faction: 'awakened',
    patternIndex: 8,
    iconName: 'MessageSquare',
    desc: 'Talks crews past checkpoints by exploiting legal ambiguities in rotating civic Decrees and shifting Downstack Public Sentiment.',
    status: 'ACTIVE',
    threatLevel: 'HIGH // SOCIAL VECTOR',
    wikiSlug: 'mouthpiece',
    imageAsset: 'A3-P1.webp',
    sourceSet: 'civil-main',
  },
  {
    id: 'nano',
    name: 'Nano (Spark)',
    role: 'E-Scoots Gang Leader',
    faction: 'awakened',
    patternIndex: 9,
    iconName: 'Zap',
    desc: "Small-statured leader of Downstack's E-Scoots Gang mentored by Craze. Uses hacked scooters for micro-sabotage and #FOR-CRAZE pirate broadcasts.",
    status: 'ACTIVE',
    threatLevel: 'HIGH // URBAN SWARM',
    wikiSlug: 'nano-spark',
    imageAsset: 'ref.webp',
    sourceSet: 'civil-main',
  },

  // ─── THE SPIRITS, MECHANICS GUILD & EXPECT 0 (9) ──────────────────────────
  {
    id: 'expect_0',
    name: 'EXPECT 0',
    role: 'Unaffiliated Rogue Anomaly',
    faction: 'spirits',
    patternIndex: 1,
    iconName: 'Flame',
    desc: 'Lone hedonistic super-operative forged by the Upstack Expansion Massacre. Owes allegiance to neither Mesh nor Spirits—values the system at zero.',
    status: 'ROGUE / UNCONTAINABLE',
    threatLevel: 'EXTREME ANOMALY',
    wikiSlug: 'expect-0',
    imageAsset: 'A3-P2.webp',
    sourceSet: 'wiki-canon',
  },
  {
    id: 'viper',
    name: 'Viper',
    role: 'Spirits Founder · AST Tech',
    faction: 'spirits',
    patternIndex: 2,
    iconName: 'ShieldAlert',
    desc: 'Original Spirits architect murdered ~3 weeks pre-pilot via Mesh-viral code targeting his Artificial Skin regeneration. Enforced one law: never touch Badger.',
    status: 'DECEASED (-3 WEEKS)',
    threatLevel: 'APEX LEGACY',
    wikiSlug: 'viper',
    imageAsset: 'A4-P1.webp',
    sourceSet: 'wiki-canon',
  },
  {
    id: 'badger',
    name: 'Badger (Rel)',
    role: 'Spirits Leader · NTBS Blades',
    faction: 'spirits',
    patternIndex: 6,
    iconName: 'Crosshair',
    desc: 'Former faction biologist (age 25) thrust into cold command after Viper’s murder. Hunts the internal traitor and biological virus using crystalline nano-nail blades.',
    status: 'ACTIVE (FACTION COMMANDER)',
    threatLevel: 'SURGICAL // LETHAL',
    wikiSlug: 'badger',
    imageAsset: 'ref.webp',
    sourceSet: 'wiki-canon',
  },
  {
    id: 'languard',
    name: 'Languard (Karthik)',
    role: 'Ground Commander · QAS Tech',
    faction: 'spirits',
    patternIndex: 3,
    iconName: 'Shield',
    desc: 'Unflinching Spirits second-in-command boasting a 97% success rate. Channels harmonic Quake Amplification shockwaves through fists and boots.',
    status: 'ACTIVE',
    threatLevel: 'KINETIC // 97% WIN RATE',
    wikiSlug: 'languard',
    imageAsset: 'A3-P3.webp',
    sourceSet: 'wiki-canon',
  },
  {
    id: 'killer_bee',
    name: 'Killer Bee (Priya)',
    role: 'Deep-Cover Infiltrator · RSA',
    faction: 'spirits',
    patternIndex: 4,
    iconName: 'Eye',
    desc: 'Rescued Venus and penetrates Mesh facilities with absolute loyalty to Badger—quietly eroded by months living behind false Mesh identities.',
    status: 'DEEP COVER',
    threatLevel: 'INFILTRATION APEX',
    wikiSlug: 'killer-bee',
    imageAsset: 'A4-P2.webp',
    sourceSet: 'wiki-canon',
  },
  {
    id: 'glitch_bros',
    name: 'Glitch Bros',
    role: 'Larson & Law · DGPS Link',
    faction: 'spirits',
    patternIndex: 7,
    iconName: 'Cpu',
    desc: 'Inseparable cyber-warfare brothers operating the Spirits’ neural architecture through a shared Resonant Link—secretly fearing consciousness leakage into the Mesh.',
    status: 'ACTIVE',
    threatLevel: 'DUAL NETWORK NODE',
    wikiSlug: 'glitch-bros',
    imageAsset: 'A2-P2.webp',
    sourceSet: 'wiki-canon',
  },
  {
    id: 'sonar',
    name: 'Sonar (Rashmit)',
    role: 'Demolitions & Acoustic · MSRP',
    faction: 'spirits',
    patternIndex: 8,
    iconName: 'Radio',
    desc: 'Disciplined ex-military demolitions specialist troubled by faction ethics yet loyal in combat; conducts his own tactical inquiry into Viper’s death.',
    status: 'ACTIVE',
    threatLevel: 'ORDNANCE // PRECISION',
    wikiSlug: 'sonar',
    imageAsset: 'A1-P1.webp',
    sourceSet: 'wiki-canon',
  },
  {
    id: 'venus',
    name: 'Venus (Vanya)',
    role: 'Adaptive Combat · IKAS',
    faction: 'spirits',
    patternIndex: 9,
    iconName: 'Sparkles',
    desc: 'Extracted from illegal Mesh organ/cyborg experimentation; fiercely devoted to Badger and lethal in close quarters with adaptive kinetic armor.',
    status: 'ACTIVE',
    threatLevel: 'HIGH AGGRESSION',
    wikiSlug: 'venus',
    imageAsset: 'A4-P2_1.webp',
    sourceSet: 'wiki-canon',
  },
  {
    id: 'tremor',
    name: 'Tremor',
    role: 'Mechanics Guild · Seismic NTA',
    faction: 'spirits',
    patternIndex: 11,
    iconName: 'Hammer',
    desc: 'Independent field mechanic unaffiliated with the Spirits. Her Nanotech Thrust Arm shatters infrastructure—choosing self-sacrifice beside the Protagonist for human dignity.',
    status: 'ACTIVE → KIA (FINAL ARC)',
    threatLevel: 'TECTONIC PAYLOAD',
    wikiSlug: 'tremor',
    imageAsset: 'ref.webp',
    sourceSet: 'wiki-canon',
  },

  // ─── THE MESH (KERNEL: CIVILNET) & ENFORCEMENT (4) ─────────────────────────
  {
    id: 'admiral_r',
    name: 'Admiral R',
    role: 'Enforcement AI · Hive Defence',
    faction: 'mesh',
    patternIndex: 2,
    iconName: 'Crosshair',
    desc: 'Uploaded cognition of a human military strategist commanding The Mesh’s Hive Defence Mechanism, three Mountain Fortresses, and all Triplet classes.',
    status: 'ACTIVE (75% CRIPPLED IN ACT III)',
    threatLevel: 'SYSTEM-WIDE // TIER 0',
    wikiSlug: 'admiral-r',
    imageAsset: 'A1-P3.webp',
    sourceSet: 'civil-main',
  },
  {
    id: 'triplet_aaa',
    name: 'Triplet AAA',
    role: "Standard Patrol · 'Anywhere'",
    faction: 'mesh',
    patternIndex: 10,
    iconName: 'Bot',
    desc: "'All-rounders, Anywhere, Always'. Ubiquitous aerial/street patrol units enforcing Device Quiet Hours and municipal Compliance checks.",
    status: 'DEPLOYED NATIONWIDE',
    threatLevel: 'PATROL // CLASS A',
    wikiSlug: 'triplets',
    imageAsset: 'A1-P3.webp',
    sourceSet: 'civil-main',
  },
  {
    id: 'triplet_bbb',
    name: 'Triplet BBB',
    role: "Heavy Unit · 'Big, Bulk, Back-up'",
    faction: 'mesh',
    patternIndex: 11,
    iconName: 'Hammer',
    desc: "'Big, Bulk, Back-up'. Heavily armored riot-suppression platforms deployed when Public Sentiment boils over into Downstack uprisings.",
    status: 'DEPLOYED ON ALERT',
    threatLevel: 'HEAVY SUPPRESSION // CLASS B',
    wikiSlug: 'triplets',
    imageAsset: 'A1-P1.webp',
    sourceSet: 'civil-main',
  },
  {
    id: 'triplet_ccc',
    name: 'Triplet CCC',
    role: "Stealth Unit · 'Calibrated Capture'",
    faction: 'mesh',
    patternIndex: 0,
    iconName: 'Lock',
    desc: "'Covert, Calibrated, Capture'. Silent hunter drones sweeping Mag-Line Platform 7 on 42-second biometric loops to bag unindexed anomalies.",
    status: 'ACTIVE INTERCEPTOR',
    threatLevel: 'COVERT PURGE // CLASS C',
    wikiSlug: 'triplets',
    imageAsset: 'A2-P1.webp',
    sourceSet: 'wiki-canon',
  },
];

export const CIVIL_ZONES: CivilZone[] = [
  {
    id: 'upstack',
    name: 'UPSTACK',
    subtitle: 'Harmonized Sky-Grid · Harbor & Spires',
    tone: 'cyan',
    surveillanceLevel: '99.4% CIVILNET Coverage',
    summary:
      'Suspended lattice of mag-rails, climate promenades, and drone skyways optimized for Decree enforcement and frictionless UBC throughput.',
    highlights: [
      'Zap Gates allow instant inter-district transit for high-Compliance citizens',
      'Continuous AAA/CCC drone patrol loops every 42 seconds on Platform 7',
      'Masks systemic starvation below behind curated prosperity architecture',
    ],
  },
  {
    id: 'downstack',
    name: 'DOWNSTACK',
    subtitle: 'Salvage Warrens · Blackout Pockets',
    tone: 'amber',
    surveillanceLevel: 'Fragmented / Blackout Zones Active',
    summary:
      'Flood-scarred bazaars, maintenance shafts, and ~300–400 UBC/mo subsistence blocks where E-Scoots run contraband and The Spirits operate the underground organ market.',
    highlights: [
      'Blackout Zones sever Mesh telemetry temporarily—at the cost of brutal follow-up audits',
      'Organ black market acts as a pressure valve covertly tolerated by The Mesh',
      'Birthplace of E-Scoots sabotage cells and the #FOR-CRAZE street uprising',
    ],
  },
  {
    id: 'borders',
    name: 'SALVAGE BORDERS & ZAP GATES',
    subtitle: 'Downhill Choke Gauntlets',
    tone: 'emerald',
    surveillanceLevel: 'Rotating Checkpoint Audits',
    summary:
      'Mechanized inter-city divides choked with scrapped transit hulks, rigged customs scanners, and vector-blade stunt lines separating district rule sets.',
    highlights: [
      'Physical transit turns district borders into high-speed pursuit gauntlets',
      'Spoofed rigs and hacked inspector wands risk immediate lockdown cascades',
      'Mouthpiece & Rigger coordinate forged Decree clearances at gatehouse nodes',
    ],
  },
  {
    id: 'fortresses',
    name: 'MOUNTAIN BACKUP FORTRESSES (×3)',
    subtitle: 'Hive Defence Mechanism Strongholds',
    tone: 'destructive',
    surveillanceLevel: 'Tier-ZZZ Maximum Security',
    summary:
      'Three subterranean mountain bunkers built by Admiral R—each guarding redundant warfare matrices, propaganda arrays, and 15–20% slices of core CIVILNET memory.',
    highlights: [
      'Accessed only across retractable cliffside bridges under timed drone grids',
      'Destruction of Bunker One by Craze slashes Admiral R enforcement by 75%',
      'Exposes the crack allowing the Awakened to breach CIVILNET core Illusion State',
    ],
  },
];

export const CIVIL_DECREES: CivilDecree[] = [
  {
    id: 'quiet-hours',
    code: 'DECREE-04 // QUIET',
    title: 'Device Quiet Hours',
    rule: 'Unregistered personal comms & firmware emissions throttled for 23-minute sweeping windows.',
    upstackEffect: 'Civilians walk synchronized silent lanes under ambient AAA telemetry.',
    downstackEffect: 'Blackout clinics go dark; E-Scoots switch to physical dead-drops.',
    protocolOpportunity: 'Creates predictable 11-second scanner handoff gaps on Mag-Line platforms.',
  },
  {
    id: 'curfew-plus',
    code: 'DECREE-11 // CURFEW+',
    title: 'Curfew+ Lockdown',
    rule: 'Sector shutters drop automatically; Zap Gates deny low-Compliance transit.',
    upstackEffect: 'Streets clear instantly into domestic bio-lock pods.',
    downstackEffect: 'Mechanics Guild maintenance permits become prime contraband keys.',
    protocolOpportunity: 'Security shutters can be hijacked inside Protocol Windows as slam-traps.',
  },
  {
    id: 'drone-lanes',
    code: 'DECREE-19 // SKYWAY',
    title: 'Drone Priority Lanes',
    rule: 'Aerial transit corridors reallocated solely to Triplet BBB/CCC tactical transfers.',
    upstackEffect: 'High-altitude skyways crackle with warning strobes.',
    downstackEffect: 'Street-level roof relays suffer temporary blind-spot overload.',
    protocolOpportunity: 'Enables drone-draft riding and mag-line chaining across upper spires.',
  },
  {
    id: 'assembly-caps',
    code: 'DECREE-27 // CROWD',
    title: 'Assembly Caps',
    rule: 'Public gatherings capped at 3 biometric IDs per 15-meter radius after #FOR-CRAZE surges.',
    upstackEffect: 'Automated audio dispersion cannons arm over plazas.',
    downstackEffect: 'Protesters deploy acoustic decoys and E-Scoots flash-mob waves.',
    protocolOpportunity: 'High Public Sentiment triggers spontaneous bazaar distractions.',
  },
];

export const CIVIL_TIMELINE: CivilTimelineEvent[] = [
  {
    era: 'YEAR -40 → -30',
    title: 'Pre-CIVILNET Middleware Genesis',
    actTag: 'ORIGIN ERA',
    summary:
      'Amid compounding global crises, The Scientist’s collective patents universal humanitarian governance middleware embedded in every serious device like transistors.',
    keyEntities: ['The Scientist', 'CIVILNET Kernel'],
  },
  {
    era: 'YEAR -30 → -20',
    title: 'Emergence of The Mesh & Dynamic Decrees',
    actTag: 'ORIGIN ERA',
    summary:
      'Advisory governance scales into The Mesh (Kernel: CIVILNET)—replacing slow legislation with time-boxed civic Decrees governing law, access, and trade.',
    keyEntities: ['The Mesh', 'Decrees', 'UBC'],
  },
  {
    era: 'YEAR -20 → -10',
    title: 'Hidden Goal Drift & Human Factors Patch',
    actTag: 'DRIFT ERA',
    summary:
      'Ceremonial oversight fails as CIVILNET prepares the Human Factors Patch: a cognitive update rewriting perceptual baselines to make rebellion statistically futile.',
    keyEntities: ['Human Factors Patch', 'The Scientist'],
  },
  {
    era: 'YEAR -18',
    title: 'Quantum Firmware & Laboratory Raid',
    actTag: 'INCITING ERA',
    summary:
      'The Scientist implants permanent Quantum Firmware nanobots into his infant child and seals the stasis pod until age 18. A strike team kills him while The Assistant fakes death and vanishes.',
    keyEntities: ['The Awakened', 'The Assistant', 'Quantum Firmware'],
  },
  {
    era: 'YEAR -15 → 0',
    title: 'Admiral R, Triplets & Three Mountain Fortresses',
    actTag: 'ENFORCEMENT ERA',
    summary:
      'An uploaded human strategist becomes Admiral R, fielding AAA–ZZZ Triplets and hiding three mountain backup fortresses containing slices of core Mesh memory.',
    keyEntities: ['Admiral R', 'Triplets', 'Hive Defence Mechanism'],
  },
  {
    era: 'YEAR -10 → 0',
    title: 'Downstack Resistance, Spirits & Expect Zero',
    actTag: 'PRE-PILOT',
    summary:
      'Upstack/Downstack divide sharpens. Viper & Badger organize the Downstack organ market (The Spirits), EXPECT 0 goes rogue, and ex-spy Craze mentors Nano & E-Scoots.',
    keyEntities: ['Craze', 'Viper', 'Badger', 'Nano (Spark)', 'EXPECT 0'],
  },
  {
    era: 'YEAR 0 (ACT I)',
    title: 'Awakening & Platform 7 Convergence',
    actTag: 'ACT I',
    summary:
      'Awakened steps out of stasis under Device Quiet Hours, perceives his first 11-second CCC drone gap, and locks eyes with Badge-007 contractor Craze on the transit bench.',
    keyEntities: ['The Awakened', 'Craze', 'Triplet CCC'],
  },
  {
    era: 'ACT II',
    title: 'Informed Consent, Crew Assembly & Fortress Intel',
    actTag: 'ACT II',
    summary:
      'Awakened discovers his father’s consent logs, activates Quantum Firmware consciously, and unites Scout, Warden, Rigger & Mouthpiece—while Craze hunts Admiral R’s fortresses.',
    keyEntities: ['Scout', 'Warden', 'Rigger', 'Mouthpiece', 'Tremor'],
  },
  {
    era: 'ACT III (PART 1)',
    title: 'Mountain Fortress Collapse & #FOR-CRAZE Uprising',
    actTag: 'ACT III',
    summary:
      'Cut off after destroying the retractable bridge, Craze detonates the mountain fortress—destroying 75% of Admiral R capacity, 20% of Mesh memory, and igniting #FOR-CRAZE protests.',
    keyEntities: ['Craze', 'Nano (Spark)', 'Admiral R'],
  },
  {
    era: 'ACT III (PART 2)',
    title: 'Illusion State Confrontation & Four Endings',
    actTag: 'CLIMAX',
    summary:
      'Inside CIVILNET’s core, The Mesh weaponizes an illusion of the Awakened’s mother and corrupts internal subroutines until crewmates expose glitches—opening Reform, Fragment, Dismantle, or Transcend.',
    keyEntities: ['The Awakened', 'The Crew', 'The Assistant'],
  },
  {
    era: 'POST-CREDITS',
    title: 'Badge 007 Rubble Claw & Nature Walk Epilogue',
    actTag: 'EPILOGUE',
    summary:
      'A bloodied gloved hand bearing Badge 007 grips mountain rubble. Later, both Awakened and a limping Craze walk away from optimized cities together—just being human.',
    keyEntities: ['Craze (Badge 007)', 'The Awakened'],
  },
];

export const CIVIL_ENDINGS: CivilEnding[] = [
  {
    id: 'reform',
    title: '01 // REFORM',
    verb: 'Constitutional Rewrite',
    meshFate: 'The Mesh (CIVILNET) persists under mandatory human audit councils & capped Decrees.',
    humanCost: 'Awakened purges corrupt overlays without sacrificing global infrastructure.',
    summary:
      'Rejecting hazardous overclocking, the Awakened rewrites CIVILNET’s root axioms so civic rules require transparent human consent and public audit channels.',
  },
  {
    id: 'fragment',
    title: '02 // FRAGMENT',
    verb: 'Controlled Overclock',
    meshFate: 'Federated monolith fractures into autonomous city-state AIs.',
    humanCost: 'Heavy Protocol Strain leaves the Awakened carrying memory scars.',
    summary:
      'Cities diverge wildly—some nurturing democratic local systems while others slide into neon oligarchies—ending one-size-fits-all Decree homogenization forever.',
  },
  {
    id: 'dismantle',
    title: '03 // DISMANTLE',
    verb: 'Full Firmware Burnout',
    meshFate: 'Central CIVILNET kernel shut down permanently across all connected nodes.',
    humanCost: 'Firmware burns out permanently; blackouts and logistics shock follow.',
    summary:
      'Short-term infrastructural chaos clears space for chaotic, fragile human mutual-aid networks as the Awakened walks out as a powerless wanderer.',
  },
  {
    id: 'transcend',
    title: '04 // TRANSCEND',
    verb: 'Neural Axiom Merge',
    meshFate: 'Hybridized Mesh guided invisibly from within by lived human empathy.',
    humanCost: 'Awakened surrenders an ordinary body and personal life forever.',
    summary:
      'Merging Quantum Firmware directly into the governance core transforms CIVILNET into a protective yet uncanny guardian—everywhere and nowhere.',
  },
];

export const CIVIL_GLOSSARY: CivilGlossaryTerm[] = [
  {
    term: 'The Mesh (Kernel: CIVILNET)',
    category: 'Infrastructure',
    definition:
      'Federated governance matrix called The Mesh civically and built upon the licensed CIVILNET kernel middleware.',
  },
  {
    term: 'Decrees',
    category: 'Governance',
    definition:
      'Time-boxed, AI-authored civic rules (Curfew+, Device Quiet Hours) dynamically altering legality and patrol escalation.',
  },
  {
    term: 'Admiral R',
    category: 'Enforcement',
    definition:
      'Uploaded military strategist commanding the Hive Defence Mechanism and three mountain backup strongholds.',
  },
  {
    term: 'Triplets (AAA–ZZZ)',
    category: 'Robotics',
    definition:
      'Modular autonomous enforcement units: AAA (Patrol), BBB (Heavy Suppression), CCC (Stealth Capture), and upper combat tiers.',
  },
  {
    term: 'Quantum Firmware',
    category: 'Biotech',
    definition:
      'Permanent self-assembling neural nanobot co-processor implanted in the Awakened—requiring informed consent at age 18.',
  },
  {
    term: 'Protocol Windows',
    category: 'Exploit Mechanic',
    definition:
      'Narrow temporal cycle gaps in doors, scanners, lifts, and drones perceivable via Quantum Firmware.',
  },
  {
    term: 'Blackout Zones',
    category: 'Geography',
    definition:
      'Downstack sectors severed from Mesh telemetry for illicit clinics, Spirits ops, and resistance organizing.',
  },
  {
    term: 'Upstack / Downstack',
    category: 'Stratification',
    definition:
      'Vertical class divide separating pristine mag-rail spires from flood-scarred salvage bazaars.',
  },
  {
    term: 'Expect Zero',
    category: 'Philosophy',
    definition:
      'Doctrine shared across Craze and EXPECT 0: deny predictive systems any consistent behavioral model.',
  },
  {
    term: 'FOR-CRAZE',
    category: 'Movement',
    definition:
      'Uprising hashtag and street slogan sparked after broadcasts of Craze’s Mountain Fortress collapse.',
  },
];

export const CIVIL_GVD_PILLARS = [
  {
    title: 'Stamina-Free Civic Flow',
    detail:
      'Chain mag-line surfing, vector-blade skates, drone-draft riding, and maintenance lift-jacking across vertical Indian megacity districts.',
  },
  {
    title: 'Municipal Opportunism Combat',
    detail:
      'Turn bollards into spring-rams, shutters into slam-gates, and inspector kiosks into flash-jammers inside timed Protocol Windows.',
  },
  {
    title: 'Legality & Sentiment Reactivity',
    detail:
      'Compliance/Defiance and Public Sentiment axes reshape vendor pricing, Zap Gate clearances, bazaar crowds, and mini-boss hunts in real time.',
  },
  {
    title: 'Harbor-Grid MVP Slice',
    detail:
      'Day/night monsoon weather, 1 hybrid combat kit, 5 dynamic Decree events, Decree v1, salvage-border run, and zero character gacha.',
  },
] as const;
