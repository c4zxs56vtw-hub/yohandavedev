import type {
  EducationItem,
  ExperienceItem,
  LocalizedText,
  SkillCategory,
} from '../types/portfolio.ts';

export const PROFILE_CONFIG = {
  fullName: 'Onobiono Elogo Dave Yohan',
  displayName: 'Onobiono Dave',
  initials: 'OD',
  heroLines: ['ONOBIONO', 'DAVE.'] as const,

  roleTitle: {
    fr: "Développeur d'applications web et mobile | Étudiant en Master 1",
    en: 'Full-Stack Software Developer | Master 1 Student',
  } satisfies LocalizedText,

  heroSubtitlePrimary: 'Full-Stack Software Developer | Master 1 Student',
  heroSubtitleSecondary: {
    fr: 'Applications Web & Mobiles',
    en: 'Web & Mobile Applications',
  } satisfies LocalizedText,

  heroIntro: {
    fr: 'Je conçois et développe des applications web et mobiles performantes, en associant des interfaces modernes à des architectures backend robustes et maintenables.',
    en: 'I design and build performant web and mobile applications, pairing modern interfaces with robust and maintainable backend architectures.',
  } satisfies LocalizedText,

  location: {
    city: 'Douala',
    country: {
      fr: 'Cameroun',
      en: 'Cameroon',
    } satisfies LocalizedText,
    label: {
      fr: 'Douala, Cameroun',
      en: 'Douala, Cameroon',
    } satisfies LocalizedText,
  },

  contact: {
    email: 'Onobionoelogo69@icloud.com',
    githubUrl: 'https://github.com/c4zxs56vtw-hub',
    githubUsername: 'c4zxs56vtw-hub',
    linkedinUrl: '',
    phone: {
      visible: false,
      number: '',
    },
  },

  portrait: {
    url: '/assets/aistudio/Portrait_professionnel_en_chemise_blanche_0d14c8fd.png',
    alt: {
      fr: 'Portrait de Onobiono Elogo Dave Yohan',
      en: 'Portrait of Onobiono Elogo Dave Yohan',
    } satisfies LocalizedText,
  },

  cv: {
    staticFilePath: 'public/cv/onobiono-dave-cv.pdf',
    downloadFilename: 'CV_Onobiono_Elogo_Dave_Yohan.pdf',
  },

  aboutParagraphs: {
    fr: [
      "Passionné par l'ingénierie logicielle, je suis Onobiono Elogo Dave Yohan, développeur Full-Stack spécialisé dans la conception et le développement d'applications web et mobiles.",
      "Titulaire d'une Licence Professionnelle en Génie Logiciel et actuellement en Master 1, je combine mes connaissances académiques et mes expériences professionnelles pour concevoir des solutions logicielles performantes, sécurisées et maintenables.",
      "Mon expertise couvre notamment le développement backend avec Java et Spring Boot, le développement frontend avec React, le développement mobile avec React Native, la conception d'API REST et la gestion de bases de données relationnelles. Je m'intéresse particulièrement à l'architecture logicielle, à la résolution de problèmes complexes et à la qualité des applications.",
    ],
    en: [
      'Passionate about software engineering, I am Onobiono Elogo Dave Yohan, a Full-Stack developer specializing in designing and building modern web and mobile applications.',
      "Holding a Professional Bachelor's degree in Software Engineering and currently enrolled in Master 1, I combine academic rigor with hands-on professional experience to deliver performant, secure, and maintainable software systems.",
      'My expertise spans backend development with Java and Spring Boot, frontend engineering with React, mobile development with React Native, REST API design, and relational database modeling. I focus deeply on software architecture, complex problem-solving, and overall application quality.',
    ],
  },

  expertiseDomains: [
    { fr: 'Développement Full-Stack', en: 'Full-Stack Development' },
    { fr: 'Développement Backend', en: 'Backend Development' },
    { fr: 'Développement Frontend', en: 'Frontend Development' },
    { fr: 'Développement mobile', en: 'Mobile Development' },
    { fr: "Conception d'API REST", en: 'REST API Design' },
    { fr: 'Modélisation de bases de données', en: 'Database Modeling' },
    { fr: 'Architecture logicielle', en: 'Software Architecture' },
  ] as LocalizedText[],

  experiences: [
    {
      id: 'lao-sarl',
      company: 'LAO SARL',
      role: {
        fr: 'Stagiaire Développeur Backend — Spring Boot',
        en: 'Backend Developer Intern — Spring Boot',
      },
      period: {
        fr: 'Juin – Présent',
        en: 'June – Present',
      },
      stack: ['Java', 'Spring Boot', 'Spring Data JPA', 'MySQL', 'PostgreSQL', 'Postman'],
      missions: {
        fr: [
          "Conception et développement d'API REST modulaires et sécurisées avec Java et Spring Boot.",
          'Modélisation et gestion de bases de données relationnelles avec Spring Data JPA, MySQL et PostgreSQL.',
          "Collaboration étroite avec l'équipe frontend et intégration des flux de données.",
          "Validation et tests des endpoints API avec Postman.",
        ],
        en: [
          'Design and development of modular, secure REST APIs using Java and Spring Boot.',
          'Relational database modeling and persistence with Spring Data JPA, MySQL, and PostgreSQL.',
          'Cross-functional collaboration with the frontend team and end-to-end data flow integration.',
          'Comprehensive API testing and contract validation using Postman.',
        ],
      },
    },
    {
      id: 'pupule-sarl',
      company: 'PUPULE SARL',
      role: {
        fr: 'Stagiaire Développeur Frontend — React',
        en: 'Frontend Developer Intern — React',
      },
      period: {
        fr: 'Janvier – Avril (4 mois)',
        en: 'January – April (4 months)',
      },
      stack: ['React', 'JavaScript ES6+', 'HTML5', 'CSS3', 'API REST'],
      missions: {
        fr: [
          "Création d'interfaces utilisateur modernes, réactives et fluides.",
          'Développement de composants React réutilisables et gestion structurée de l’état applicatif.',
          "Intégration d'API REST et amélioration continue de l'expérience utilisateur.",
        ],
        en: [
          'Creation of modern, responsive, and fluid user interfaces.',
          'Reusable React component architecture and structured application state management.',
          'REST API integration and iterative refinement of overall user experience.',
        ],
      },
    },
    {
      id: 'bridge-connector',
      company: 'Bridge Connector',
      role: {
        fr: 'Stagiaire Développeur Software — Stage académique',
        en: 'Software Developer Intern — Academic Internship',
      },
      period: {
        fr: '2024–2025',
        en: '2024–2025',
      },
      stack: ['Agile Scrum', 'Architecture modulaire', 'Refactorisation'],
      missions: {
        fr: [
          'Développement de modules logiciels au sein de l’équipe technique en méthodologie Agile Scrum.',
          'Intégration de nouvelles fonctionnalités et résolution de bugs applicatifs.',
          'Refactorisation du code et optimisation des performances.',
        ],
        en: [
          'Development of core software modules within an Agile Scrum engineering team.',
          'Integration of new product capabilities and targeted bug resolution.',
          'Codebase refactoring for maintainability and runtime performance.',
        ],
      },
    },
  ] as ExperienceItem[],

  education: [
    {
      id: 'master-1',
      degree: {
        fr: 'Master 1',
        en: 'Master 1',
      },
      institution: {
        fr: '',
        en: '',
      },
      field: {
        fr: '',
        en: '',
      },
      period: {
        fr: 'En cours',
        en: 'In progress',
      },
      status: {
        fr: 'En cours',
        en: 'In progress',
      },
      isCurrent: true,
    },
    {
      id: 'licence-pro',
      degree: {
        fr: 'Licence Professionnelle en Génie Logiciel',
        en: "Professional Bachelor's Degree in Software Engineering",
      },
      institution: {
        fr: 'Institut Universitaire de la Côte (IUC), Douala',
        en: 'Institut Universitaire de la Côte (IUC), Douala',
      },
      period: {
        fr: '2026',
        en: '2026',
      },
      status: {
        fr: 'Diplôme obtenu',
        en: 'Degree obtained',
      },
      isCurrent: false,
      domains: {
        fr: [
          'Conception logicielle',
          'Architecture applicative',
          'Déploiement de systèmes informatiques',
        ],
        en: [
          'Software design',
          'Application architecture',
          'Information systems deployment',
        ],
      },
    },
    {
      id: 'bts',
      degree: {
        fr: 'Brevet de Technicien Supérieur (BTS)',
        en: 'Higher National Diploma (BTS)',
      },
      institution: {
        fr: 'Institut Universitaire de la Côte (IUC), Douala',
        en: 'Institut Universitaire de la Côte (IUC), Douala',
      },
      period: {
        fr: '2024–2025',
        en: '2024–2025',
      },
      status: {
        fr: 'Diplôme obtenu',
        en: 'Degree obtained',
      },
      isCurrent: false,
      domains: {
        fr: [
          'Algorithmique',
          'Conception de bases de données',
          'Programmation orientée objet',
        ],
        en: [
          'Algorithms & data structures',
          'Database design',
          'Object-oriented programming',
        ],
      },
    },
    {
      id: 'baccalaureat',
      degree: {
        fr: 'Baccalauréat Scientifique',
        en: 'Scientific Baccalaureate',
      },
      institution: {
        fr: 'Lycée Bilingue de Mbalmayo',
        en: 'Lycée Bilingue de Mbalmayo',
      },
      period: {
        fr: '2021–2022',
        en: '2021–2022',
      },
      status: {
        fr: 'Diplôme obtenu',
        en: 'Degree obtained',
      },
      isCurrent: false,
    },
  ] as EducationItem[],

  skills: [
    {
      id: 'languages',
      label: {
        fr: 'Langages de programmation',
        en: 'Programming Languages',
      },
      items: [
        { name: 'Java', featured: true },
        { name: 'JavaScript ES6+' },
        { name: 'Python' },
        { name: 'PHP' },
        { name: 'C#' },
        { name: 'HTML5' },
        { name: 'CSS3' },
        { name: 'SQL' },
      ],
    },
    {
      id: 'backend',
      label: {
        fr: 'Backend',
        en: 'Backend Engineering',
      },
      items: [
        { name: 'Spring Boot', featured: true },
        { name: 'Spring Data JPA' },
        { name: 'Django', featured: true },
        { name: 'API REST' },
        { name: 'Architecture applicative' },
      ],
    },
    {
      id: 'frontend',
      label: {
        fr: 'Frontend',
        en: 'Frontend Engineering',
      },
      items: [
        { name: 'React', featured: true },
        { name: 'JavaScript' },
        { name: 'HTML5' },
        { name: 'CSS3' },
        { name: 'Interfaces responsive' },
      ],
    },
    {
      id: 'mobile',
      label: {
        fr: 'Mobile',
        en: 'Mobile',
      },
      items: [{ name: 'React Native', featured: true }],
    },
    {
      id: 'databases',
      label: {
        fr: 'Bases de données',
        en: 'Databases',
      },
      items: [
        { name: 'PostgreSQL', featured: true },
        { name: 'MySQL' },
      ],
    },
    {
      id: 'tools',
      label: {
        fr: 'Outils et méthodologies',
        en: 'Tools & Methodologies',
      },
      items: [
        { name: 'Git', featured: true },
        { name: 'GitHub', featured: true },
        { name: 'Postman' },
        { name: 'Visual Studio Code' },
        { name: 'Agile Scrum' },
      ],
    },
    {
      id: 'spoken-languages',
      label: {
        fr: 'Langues',
        en: 'Spoken Languages',
      },
      items: [
        {
          name: 'Français',
          detail: { fr: 'Langue maternelle / courant', en: 'Native / Fluent' },
        },
        {
          name: 'Anglais',
          detail: { fr: 'Intermédiaire / technique', en: 'Intermediate / Technical' },
        },
      ],
    },
  ] as SkillCategory[],
};
