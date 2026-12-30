// All text, media and links live here. Change this file first.
import type { ArtKind } from '../three/textures/projectArt';
import type { IconName } from '../three/textures/icons';

export const site = {
  wordmark: 'PURNA', // big glowing letters (4 to 9 letters look best)
  title: 'Purna Lakshitha | Full-stack engineer', // browser tab
  tagline: 'Purna Lakshitha, full-stack engineer',
  cta: 'Start journey',
};

export interface Entry {
  title: string;
  meta?: string;
  text?: string;
  link?: string;
}

export interface Capability {
  title: string;
  text: string;
  /** Optional. Adds "View details" to the card and opens a panel with these entries. */
  details?: Entry[];
}

// Glass cards that orbit the figure on the About page. Two to six work best.
export const capabilities: Capability[] = [
  {
    title: 'About me',
    text: 'Associate Software Engineer with 2 years of experience in Java backend and full-stack development, building scalable, maintainable enterprise applications.',
  },
  {
    title: 'Experience',
    text: 'Associate Software Engineer at Talentfort Software. Before that, Software Engineer Intern at ZeroCode Software.',
    details: [
      {
        title: 'Talentfort Software Pvt. Ltd',
        meta: 'Associate Software Engineer, 11/2024 to present, Colombo 10',
        text: 'Backend services and REST APIs for enterprise applications in Java, Spring Boot, Node.js and Express.js. Work covers HR and hospitality systems, plus restaurant and invoice management systems built with Node.js, Prisma ORM and MySQL.',
      },
      {
        title: 'ZeroCode Software Pvt. Ltd',
        meta: 'Software Engineer Intern, 02/2024 to 07/2024, Malabe',
        text: 'Frontend and backend development of an HR management system for the National Gem and Jewellery Authority, using Java, Spring Boot, React.js and MySQL.',
      },
    ],
  },
  {
    title: 'Backend',
    text: 'Java, Spring Boot, Spring Security with JWT, Spring Data JPA and Hibernate. Also Node.js and Express.js.',
    details: [
      { title: 'Java', text: 'OOP, Collections, Streams API, lambda expressions, exception handling, multithreading.' },
      { title: 'Spring', text: 'Spring Boot, Spring MVC, Spring Security, Spring Data JPA, Hibernate, dependency injection, transaction management, validation, JPA auditing, pagination and sorting.' },
      { title: 'APIs and security', text: 'RESTful APIs, microservices architecture, JWT authentication, role-based access control, API versioning, Swagger / OpenAPI.' },
      { title: 'Node.js', text: 'Express.js, Prisma ORM.' },
      { title: 'Messaging', text: 'Apache Kafka.' },
      { title: 'Testing', text: 'JUnit 5, Mockito, unit and integration testing.' },
    ],
  },
  {
    title: 'Frontend',
    text: 'React.js, JavaScript, HTML5 and CSS3, styled with Tailwind CSS and Bootstrap.',
  },
  {
    title: 'Data & DevOps',
    text: 'MySQL, PostgreSQL, MongoDB and Redis. Docker, Flyway and Liquibase migrations, Prometheus and Grafana.',
    details: [
      { title: 'Databases and caching', text: 'MySQL, PostgreSQL, Oracle SQL, Microsoft SQL Server, MongoDB, Redis.' },
      { title: 'DevOps and tools', text: 'Git, GitHub, Docker, Maven, Flyway, Liquibase, Apache Tomcat, Lombok, Jackson.' },
      { title: 'Monitoring', text: 'Prometheus, Grafana.' },
    ],
  },
  {
    title: 'Education',
    text: 'BSc (Hons) in Information Technology from SLIIT, with certificates from Redis, AWS Academy, Meta and the Linux Foundation.',
    details: [
      { title: 'BSc (Hons) in Information Technology', meta: 'Sri Lanka Institute of Information Technology, Malabe, 05/2021 to 2025' },
      { title: 'GCE Advanced Level (Technology)', meta: 'Ibbagamuwa Central College, 2016 to 2018' },
      { title: 'Redis Associate Developer', meta: 'Certificate', link: 'https://credentials.redis.io/505aaf95-d847-4d51-9d1e-14959973c197#acc.F3sCQhdf' },
      { title: 'AWS Academy Cloud Foundations', meta: 'Certificate', link: 'https://www.credly.com/badges/257d2480-a46d-4c7a-8177-8b87b3218809' },
      { title: 'Introduction to Front-End Development', meta: 'Certificate, Meta', link: 'https://www.coursera.org/account/accomplishments/verify/HJDYP7BXFKTZ' },
      // The link in the CV was a temporary download address that has expired. Add a lasting one here.
      { title: 'Introduction to Linux (LFS101)', meta: 'Certificate, Linux Foundation' },
    ],
  },
];

export interface Project {
  title: string;
  kind: string;
  text: string;
  tech?: string[];
  /** Your own picture, for example '/projects/bike.jpg' (file goes in public/projects). */
  image?: string;
  /** Your own muted loop, for example '/projects/bike.mp4'. Plays while the card is in focus. */
  video?: string;
  /** Built-in drawing, shown when there is no image or video. */
  art?: ArtKind;
  /** Shows a "Visit project" button, or "View code" for GitHub links. */
  link?: string;
}

export const projects: Project[] = [
  {
    title: 'HRIS',
    kind: 'HR information system, Talentfort',
    text: 'Enterprise system for employee administration, leave and attendance. I built REST APIs, JWT authentication, leave balance and no-pay leave processing, and attendance reporting.',
    tech: ['Java', 'Spring Boot', 'Spring Security', 'JWT', 'Hibernate', 'MySQL', 'Flyway', 'Liquibase'],
    art: 'people',
  },
  {
    title: 'HIS',
    kind: 'Hospitality information system, Talentfort',
    text: 'Manages doctor appointments, resource bookings and personal information. I built the booking workflows, personal details management and login authentication.',
    tech: ['Java', 'Spring Boot', 'REST APIs'],
    art: 'pulse',
  },
  {
    title: 'NGJA HRMS',
    kind: 'HR management system, ZeroCode',
    text: 'HR system for the National Gem and Jewellery Authority: employee registration, attendance, leave and fingerprint authentication. I worked on both backend and frontend.',
    tech: ['Java', 'Spring Boot', 'Spring Security', 'React.js', 'MySQL', 'Redis', 'Docker'],
    art: 'gem',
    link: 'https://github.com/purnalakshitha99/njga-hrm-api',
  },
  {
    title: 'Fit-Mate',
    kind: 'Fitness application',
    text: 'Workout planning, meal planning, progress tracking and community interaction in one app.',
    tech: ['Java', 'Spring Boot', 'React.js', 'MySQL', 'Firebase', 'OAuth2', 'Cloudinary'],
    art: 'rings',
    link: 'https://github.com/purnalakshitha99/fit_mate_fitness_app',
  },
  {
    title: 'Eco-Track',
    kind: 'Garbage collection management',
    text: 'Supports garbage collection management with a Spring Boot backend and a Flutter frontend.',
    tech: ['Java', 'Spring Boot', 'Spring Security', 'Flutter', 'MySQL'],
    art: 'route',
    link: 'https://github.com/purnalakshitha99/eco_track_garbage_app',
  },
  {
    title: 'Healthy-Life',
    kind: 'Daily calorie tracking',
    text: 'Backend application for managing daily calorie information and supporting health tracking.',
    tech: ['Java', 'Spring Boot', 'MySQL', 'Flyway'],
    art: 'plate',
    link: 'https://github.com/purnalakshitha99/healthy_life_api',
  },
];

export const contact = {
  lines: ['Have a project in mind?', 'Send me a message and I will get back to you.'],
  social: [
    { label: 'LinkedIn', icon: 'linkedin', url: 'https://www.linkedin.com/in/purna-lakshitha/' },
    { label: 'Email', icon: 'email', url: 'mailto:purnalakshitha2@gmail.com' },
    { label: 'GitHub', icon: 'github', url: 'https://github.com/purnalakshitha99' },
  ] satisfies { label: string; icon: IconName; url: string }[],
};
