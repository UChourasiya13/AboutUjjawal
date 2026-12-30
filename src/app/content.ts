// ─────────────────────────────────────────────────────────────
// All page content lives here. Every value marked PLACEHOLDER (or written as
// "Company Name", "20XX", "you@example.com" …) must be replaced with your own details.
// Lengths roughly match a full portfolio so the panels size like the final site.
// ─────────────────────────────────────────────────────────────

export interface NavItem { id: string; label: string; }

/** Text with optional highlighted parts: plain strings, or { hl } for the blue accent. */
export type Rich = (string | { hl: string })[];

export interface GlanceItem { label: string; value: string; clock?: boolean; }
export interface ToolGroup { title: string; items: string[]; }
export interface Role { title: string; period: string; bullets: string[]; }
export interface Company { name: string; period: string; place?: string; roles: Role[]; note?: string; }
export interface EducationItem { degree: string; badge?: string; school: Rich; place?: string; right?: string; bullets: string[]; }
export interface ProjectItem { title: string; subtitle?: string; featured?: boolean; period: string; summary?: string; bullets?: string[]; stack?: string[]; link?: { label: string; url: string }; }
export interface ContactLink { label: string; value: string; url: string; external?: boolean; }

export const PROFILE = {
  name: 'Ujjawal Chourasiya',
  role: 'Software Engineer | Backend & AI-Assisted Development',
};

export const NAV: NavItem[] = [
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Work History' },
  { id: 'education', label: 'Education' },
  { id: 'projects', label: 'Projects' },
  { id: 'contact', label: 'Contact' },
];

/** Used for the live "Local time" clock on the About page. */
export const LOCALE = { timeZone: 'Asia/Kolkata', label: 'IST' };

export const ABOUT = {
  lead: ["I'm a ", { hl: 'Software Engineer' }, ' passionate about building scalable, reliable, and maintainable software systems.'] as Rich,
  paragraphs: [
    'My professional experience spans backend engineering, distributed systems, cloud-native technologies, and enterprise application development.',
    "Throughout my journey, I've expanded my responsibilities beyond software development into technical design, system integration, architecture discussions, deployment strategies, and cross-functional collaboration.",
    "I enjoy working on complex engineering challenges, understanding systems end-to-end, and translating technical requirements into effective solutions. I'm also continuously exploring emerging technologies, particularly in cloud computing, observability, automation, and artificial intelligence.",
  ],
  glance: [
    { label: 'Location', value: 'India' },
    { label: 'Local time', value: '', clock: true },
    { label: 'Experience', value: '1.5 years' },
    { label: 'Languages', value: 'English, Hindi' },
    { label: 'Education', value: 'M.Tech (IT)' },
    { label: 'Replies', value: 'Within 24 hours' },
  ] as GlanceItem[],
  shipped: [
    'Scalable backend applications and distributed software systems.',
    'Enterprise application integrations and API-driven solutions.',
    'Event-driven architectures and asynchronous processing capabilities.',
    'Cloud-native application deployment and infrastructure automation.',
    'Application observability, monitoring, and performance dashboards.',
    'Enterprise-grade security logging and monitoring capabilities.',
    'Technical solutions focused on reliability, scalability, and maintainability.',
    'Engineering initiatives involving architecture improvements and development productivity.',
  ],
  openTo: ["Open to building what's next in ", { hl: 'Software Engineering' }, ', ', { hl: 'Backend Systems' }, ', and ', { hl: 'AI-Assisted Innovation' }, '.'] as Rich,
  toolbox: [
    { title: 'Backend Engineering', items: ['Java', 'Spring Boot', 'Microservices', 'REST APIs', 'gRPC', 'Distributed Systems', 'Event-driven Architecture'] },
    { title: 'Cloud & DevOps', items: ['Docker', 'Kubernetes', 'ArgoCD', 'CI/CD', 'SonarQube', 'Infrastructure Automation'] },
    { title: 'Observability & Monitoring', items: ['Grafana', 'Prometheus', 'OpenTelemetry', 'Distributed Tracing', 'Application Monitoring', 'Performance Analysis'] },
    { title: 'Engineering & Leadership', items: ['System Design', 'Technical Architecture', 'Problem Solving', 'Technical Ownership', 'Cross-team Collaboration', 'Agile Development', 'AI-assisted Development'] },
  ] as ToolGroup[],
};


export const WORK: Company[] = [
  {
    name: 'FICO', period: 'Jan 2025 – Present · 2 yrs',
    roles: [
      { title: 'Software Engineer - I', period: 'Dec 2026 – Present', bullets: [
        'Design, develop, and maintain scalable backend applications using Java, Spring Boot, and microservices architecture.',
        'Work on distributed systems, API integrations, and event-driven architectures to build reliable enterprise solutions.',
        'Contribute to technical design discussions, implementation strategies, debugging, and end-to-end delivery.',
        'Work with containerization and orchestration technologies, including Docker and Kubernetes, for application deployment and management.',
        'Drive application observability and monitoring initiatives using Grafana, Prometheus, and OpenTelemetry.',
        'Collaborate with cross-functional engineering teams to deliver high-quality software and resolve complex technical challenges.',
        'Explore AI-assisted development tools and emerging technologies to improve engineering productivity.',
      ] },
      { title: 'Associate Software Engineer', period: 'June 2025 – Nov 2026', bullets: [
        'Developed and enhanced backend applications using Java and Spring Boot.',
        'Built and integrated REST APIs and worked with database-driven application components.',
        'Participated in designing, implementing, testing, and debugging software features.',
        'Gained hands-on experience with microservices, distributed systems, and enterprise application development.',
        'Collaborated with senior engineers and cross-functional teams throughout the software development lifecycle.',
        'Contributed to code quality, application reliability, and continuous improvement initiatives.',
      ] },
      { title: 'Software Engineering Intern', period: 'Jan 2025 – June 2025', bullets: [
        'Gained practical experience in software development and enterprise engineering practices.',
        'Worked on backend development fundamentals, programming concepts, and application integration.',
        'Learned to build, test, debug, and maintain software components.',
        'Collaborated with experienced engineers and gained exposure to Agile development methodologies.',
        'Developed a strong foundation in problem-solving, clean coding practices, and software engineering principles.',
      ] },
    ],
  },
];

export const EDUCATION: EducationItem[] = [
  { degree: 'Master of Technology (M.Tech) – Information Technology', badge: 'CGPA 9.12',
    school: ['IIPS – International Institute of Professional Studies, ', { hl: 'Devi Ahilya Vishwavidyalaya (DAVV)' }],
    place: 'Madhya Pradesh, India', right: 'August 2020 – June 2025', bullets: [
    'Focused on Information Technology, software engineering, and computer science fundamentals.',
  ] },
  { degree: 'Higher Secondary Education – Mathematics & Science', badge: '91.4%',
    school: ['Vivekanand Academy Senior Secondary School'], place: 'Biaora, Madhya Pradesh', right: '2018 – 2020', bullets: [
    'Academic focus: Mathematics and Science.',
  ] },
  { degree: 'Secondary Education', badge: '91.8%',
    school: ['Swami Vivekanand Public School'], place: 'Rajgarh, Madhya Pradesh', right: '2016 – 2018', bullets: [
    'Built a strong academic foundation in mathematics, science, and core subjects.',
  ] },
];

export const PROJECTS: ProjectItem[] = [
  {
    title: 'FinScale', subtitle: 'Event-Driven Transaction Management System', period: '2025 · Personal Project',
    bullets: [
      'Designed and developed a decoupled, event-driven microservices architecture using Java, Spring Boot, and Apache Kafka.',
      'Implemented the Saga pattern to coordinate distributed transactions and manage rollback flows across Order, Payment, and Stock services.',
      'Integrated Redis for caching and transaction-state management, reducing repeated database reads and improving data access efficiency.',
      'Developed a React-based dashboard consuming REST APIs to visualize transaction statuses, including PENDING, APPROVED, and REJECTED, along with order workflows.',
      'Containerized application services and supporting infrastructure using Docker and Docker Compose for consistent local development and execution.',
    ],
    stack: ['Java', 'Spring Boot', 'Apache Kafka', 'Redis', 'React', 'REST APIs', 'Docker', 'Docker Compose'],
    // TODO: put the repository URL here; the link stays hidden while it is empty
    link: { label: 'GitHub – FinScale', url: '' },
  },
];

export const CONTACT = {
  title: "Let's talk",
  note: 'Usually reply within 24 hours · GMT +5:30',
  blurb: "I'm always excited to connect with fellow engineers, discuss interesting technical challenges, explore new technologies, and collaborate on innovative projects. I'm particularly interested in opportunities across Software Engineering, Backend Development, Distributed Systems, and AI-Assisted Development.",
  links: [
    { label: 'Email', value: 'Ujjawalchourasiya40287@gmail.com', url: 'mailto:Ujjawalchourasiya40287@gmail.com' },
    { label: 'LinkedIn', value: 'linkedin.com/in/uchourasiya', url: 'https://www.linkedin.com/in/uchourasiya/', external: true },
    { label: 'Phone', value: '+91 88710 38950', url: 'tel:+918871038950' },
    { label: 'GitHub', value: 'github.com/UChourasiya13', url: 'https://github.com/UChourasiya13', external: true },
    { label: 'Resume', value: 'View resume', url: 'https://drive.google.com/file/d/1vNM3GYWAQW_Nri-HWVRT6MAkcEfFPErO/view', external: true },
  ] as ContactLink[],
  facts: [
    { label: 'Based in', value: 'India' },
    { label: 'Time zone', value: 'GMT +5:30 (IST)' },
    { label: 'Languages', value: 'Hindi, English' },
    { label: 'Open to', value: 'Software Engineering · Backend Development · Distributed Systems · AI-Assisted Development' },
  ],
};

