import type { Metadata } from 'next';
import { LocaleLink } from '../../../components/locale-link';
import { ArchitectureDiagram } from '../../../components/public/architecture-diagram';
import { CapabilityCard } from '../../../components/public/capability-card';
import { HeroVisual } from '../../../components/public/hero-visual';
import { Reveal } from '../../../components/public/reveal';
import { Section } from '../../../components/public/section';
import { ButtonLink } from '../../../components/ui/button';
import {
  ArrowRightIcon,
  BarChartIcon,
  GitBranchIcon,
  BellIcon,
  ClockIcon,
  FileTextIcon,
  LockIcon,
  MessageSquareIcon,
  SearchIcon,
  ShieldCheckIcon,
  SparklesIcon,
  TicketIcon,
  UserIcon,
  UsersIcon,
  ZapIcon,
} from '../../../components/ui/icons';
import {
  LANDING_CAPABILITIES,
  PROJECT_STATUS,
} from '../../../lib/product-status';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: {
    absolute: 'HelpDesk AI — help desk for internal requests',
  },
  description:
    'Every request gets a place, an owner and an ending. Requests arrive by message, by phone or in a hallway; HelpDesk AI gives each one a branch, a team and a history, and the person who asked confirms when it is done.',
};

const ROLE_VALUE = [
  {
    icon: <UserIcon size={18} />,
    role: 'Employees',
    value:
      'Open a request in seconds, follow its progress, and confirm the fix yourself — your request stays yours.',
  },
  {
    icon: <UsersIcon size={18} />,
    role: 'Technicians',
    value:
      'Work a clear queue with priorities, internal notes and full history, and read AI triage suggestions before deciding anything.',
  },
  {
    icon: <BarChartIcon size={18} />,
    role: 'Team managers',
    value:
      'Route work to the team that resolves it, and see volumes and resolution flow projected live from the event stream.',
  },
  {
    icon: <ShieldCheckIcon size={18} />,
    role: 'Administrators',
    value:
      'Every action is validated, role-guarded and recorded in an immutable audit trail you can rely on.',
  },
];

const CAPABILITY_ICONS: Record<string, React.ReactNode> = {
  'Ticket lifecycle': <TicketIcon size={17} />,
  'Permission-based access': <LockIcon size={17} />,
  'Tenant isolation': <ShieldCheckIcon size={17} />,
  'Where the request came from': <GitBranchIcon size={17} />,
  'Support teams': <UsersIcon size={17} />,
  'Internal notes': <MessageSquareIcon size={17} />,
  'Ticket history': <ClockIcon size={17} />,
  Summarization: <SparklesIcon size={17} />,
  Classification: <SparklesIcon size={17} />,
  'Priority suggestion': <ZapIcon size={17} />,
  'Suggested replies': <MessageSquareIcon size={17} />,
  'Duplicate detection': <SearchIcon size={17} />,
  Notifications: <BellIcon size={17} />,
  'Ticket metrics': <BarChartIcon size={17} />,
  Auditability: <FileTextIcon size={17} />,
};

const WORKFLOW_PREVIEW = [
  {
    step: '01',
    title: 'A request arrives',
    text: 'Validated, persisted and visible to the team immediately.',
  },
  {
    step: '02',
    title: 'An event is published',
    text: 'Every change becomes a domain event on RabbitMQ.',
  },
  {
    step: '03',
    title: 'AI reads the repetitive part',
    text: 'Category, priority and summary arrive as suggestions.',
  },
  {
    step: '04',
    title: 'A person decides',
    text: 'Technicians review, act and stay responsible. Always.',
  },
];

/**
 * The three things the structure buys, rather than the five things it is.
 * The vocabulary itself is taught on /how-it-works, which is the page
 * written for somebody who has never used a help desk; this section exists
 * to say why a visitor should care enough to go and read it.
 */
const STRUCTURE_VALUE = [
  {
    icon: <GitBranchIcon size={18} />,
    title: 'Every request carries its place',
    text: 'The branch it came from and the service point inside it — till 2, the reception desk — checked against your real records when it is created, not typed into a box.',
  },
  {
    icon: <UsersIcon size={18} />,
    title: 'The people who ask are not the people who fix',
    text: 'A department says where somebody works. A support team says what they fix. Modelling them separately is what lets one central team serve every branch, or a team cover only its own.',
  },
  {
    icon: <ShieldCheckIcon size={18} />,
    title: 'One organization can never read another',
    text: 'Separation is enforced by the database itself rather than by application code, and applied before any permission is evaluated.',
  },
];

const SECURITY_PRINCIPLES = [
  'argon2id password hashing with refresh token rotation',
  'Access tokens live in memory, sessions in httpOnly cookies',
  'Role guards on every protected endpoint of every service',
  'Explicit DTO validation before anything reaches a domain',
  'One database per service — no shared state',
  'Immutable, event-sourced audit trail',
];

export default function LandingPage() {
  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroGlow} aria-hidden="true" />
        <div className={styles.heroGrid} aria-hidden="true" />
        <div className={styles.heroInner}>
          <div className={styles.heroCopy}>
            {/* The five slots of the tagline architecture, in order: the
                descriptor, the promise, the lead that grounds it, and — after
                the buttons — the status line. The brand line ("from signal to
                resolution") is deliberately not here; it is rare and
                high-level, and a line used everywhere stops being a line. */}
            <p className={styles.heroEyebrow}>
              HelpDesk AI · help desk for internal requests
            </p>
            <h1 className={styles.heroTitle}>
              Every request gets a place, an owner and <span>an ending.</span>
            </h1>
            <p className={styles.heroLead}>
              Support requests arrive by message, by phone, or in a hallway.
              HelpDesk AI turns them into requests with a branch, a team and a
              history — and the person who asked confirms when it is done.
            </p>
            <div className={styles.heroActions}>
              <ButtonLink href="/how-it-works">
                See how it works
                <ArrowRightIcon size={16} />
              </ButtonLink>
              <ButtonLink href="/engineering" variant="secondary">
                Explore the architecture
              </ButtonLink>
            </div>
            <p className={styles.heroNote}>
              Portfolio project — real platform, honest roadmap, no invented
              claims. The application runs locally from the repository; there is
              no hosted demo yet.
            </p>
          </div>
          <HeroVisual />
        </div>
      </section>

      <Section
        tone="raised"
        eyebrow="Who it serves"
        title="Four people, one request"
        lead="The same request looks different to the person who reported it, the technician who fixes it, the manager who is accountable for it and the administrator who decides who sees it."
      >
        <div className={styles.rolesGrid}>
          {ROLE_VALUE.map((entry, index) => (
            <Reveal key={entry.role} delay={index * 70}>
              <article className={styles.roleCard}>
                <span className={styles.roleIcon}>{entry.icon}</span>
                <h3 className={styles.roleName}>{entry.role}</h3>
                <p className={styles.roleValue}>{entry.value}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section
        tone="sunken"
        eyebrow="Capabilities"
        title="What works today, labelled"
        lead="Every capability carries the status the repository can prove. Anything not usable today says so, in the same words everywhere."
      >
        <div className={styles.capabilitiesGrid}>
          {LANDING_CAPABILITIES.map((capability, index) => (
            <Reveal key={capability.name} delay={(index % 4) * 60}>
              <CapabilityCard
                capability={capability}
                icon={CAPABILITY_ICONS[capability.name]}
              />
            </Reveal>
          ))}
        </div>
        <div className={styles.sectionCta}>
          <LocaleLink href="/features" className={styles.inlineLink}>
            See all capabilities and their status
            <ArrowRightIcon size={15} />
          </LocaleLink>
        </div>
      </Section>

      <Section
        eyebrow="How it works"
        title="A signal becomes a request"
        lead="Something breaks and somebody says so. From there it is validated, published as an event, read by the AI, and decided by a person — always in that order."
      >
        <ol className={styles.workflowGrid} role="list">
          {WORKFLOW_PREVIEW.map((entry, index) => (
            <Reveal
              as="li"
              key={entry.step}
              className={styles.workflowStep}
              delay={index * 70}
            >
              <span className={styles.workflowIndex}>{entry.step}</span>
              <h3 className={styles.workflowTitle}>{entry.title}</h3>
              <p className={styles.workflowText}>{entry.text}</p>
            </Reveal>
          ))}
        </ol>
        <div className={styles.sectionCta}>
          <LocaleLink href="/how-it-works" className={styles.inlineLink}>
            Follow the complete workflow
            <ArrowRightIcon size={15} />
          </LocaleLink>
        </div>
      </Section>

      {/*
        The multi-tenant story, at the level of a differentiator rather than a
        feature bullet. It is the product's actual shape and it appeared
        nowhere in public prose until Sprint 10.3 — a visitor could not learn
        from this site that the thing models where work happens at all.
      */}
      <Section
        tone="sunken"
        eyebrow="Where work happens"
        title="A place, not a text field"
        lead="“The till is broken” is not something anyone can act on until you know which till. So the places are real records rather than something somebody types."
      >
        <div className={styles.rolesGrid}>
          {STRUCTURE_VALUE.map((entry, index) => (
            <Reveal key={entry.title} delay={index * 70}>
              <article className={styles.roleCard}>
                <span className={styles.roleIcon}>{entry.icon}</span>
                <h3 className={styles.roleName}>{entry.title}</h3>
                <p className={styles.roleValue}>{entry.text}</p>
              </article>
            </Reveal>
          ))}
        </div>
        <div className={styles.sectionCta}>
          <LocaleLink href="/how-it-works" className={styles.inlineLink}>
            See how branches, departments and support teams fit together
            <ArrowRightIcon size={15} />
          </LocaleLink>
        </div>
      </Section>

      <Section
        tone="raised"
        eyebrow="Security & reliability"
        title="Built like it holds real data"
        lead="No certifications are claimed and none are invented — these are engineering decisions you can read in the code."
      >
        <ul className={styles.securityGrid} role="list">
          {SECURITY_PRINCIPLES.map((principle) => (
            <li key={principle} className={styles.securityItem}>
              <ShieldCheckIcon size={16} className={styles.securityIcon} />
              {principle}
            </li>
          ))}
        </ul>
        <div className={styles.sectionCta}>
          <LocaleLink href="/security" className={styles.inlineLink}>
            Read the security principles
            <ArrowRightIcon size={15} />
          </LocaleLink>
        </div>
      </Section>

      <Section
        tone="technical"
        eyebrow="Architecture"
        title="An event-driven platform, end to end"
        lead="Eleven applications and four libraries in an Nx monorepo — each service owns its data and reacts to events."
      >
        <Reveal>
          <ArchitectureDiagram />
        </Reveal>
        <div className={styles.sectionCta}>
          <LocaleLink href="/engineering" className={styles.inlineLink}>
            Explore the engineering decisions
            <ArrowRightIcon size={15} />
          </LocaleLink>
        </div>
      </Section>

      <Section
        tone="tinted"
        eyebrow="Project status"
        title="Exactly where the project stands"
        lead="Derived from the repository and roadmap — updated as the project moves."
      >
        <div className={styles.statusGrid}>
          {PROJECT_STATUS.map((group) => (
            <div key={group.title} className={styles.statusColumn}>
              <h3 className={styles.statusTitle}>{group.title}</h3>
              <ul className={styles.statusList} role="list">
                {group.items.map((item) => (
                  <li key={item} className={styles.statusItem}>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      <section className={styles.finalCta}>
        {/* Always dark in both themes — see the inverted-surface block in
            global.css, which supplies action, text, border and focus tokens
            that resolve against a dark background. */}
        <div className={styles.finalCtaInner} data-surface="inverted">
          <h2 className={styles.finalCtaTitle}>Take a closer look</h2>
          <p className={styles.finalCtaLead}>
            Follow the workflow end to end, read how the platform is put
            together, or ask about any decision behind it.
          </p>
          <div className={styles.finalCtaActions}>
            <ButtonLink href="/how-it-works">Follow the workflow</ButtonLink>
            <ButtonLink href="/engineering" variant="secondary">
              Read the engineering
            </ButtonLink>
            <ButtonLink href="/contact" variant="ghost">
              Contact the developer
            </ButtonLink>
          </div>
          <p className={styles.finalCtaNote}>
            Running the product UI needs the local stack from the repository —
            there is no hosted demo environment yet.
          </p>
        </div>
      </section>
    </div>
  );
}
