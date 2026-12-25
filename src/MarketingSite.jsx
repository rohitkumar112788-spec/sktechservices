import { useState } from 'react'
import './App.css'
import { addContactMessage } from './portal/demoStore.js'

const whatsappNumber = '919876543210'
const whatsappMessage = 'Hello S.K TECH SERVICES, I want to know about your services.'
const currentYear = new Date().getFullYear()

const navigation = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Products', href: '#products' },
  { label: 'Contact', href: '#contact' },
  { label: 'Client portal', href: '/login' },
]

const services = [
  { icon: 'code', title: 'Software Development', description: 'Purpose-built software designed around your workflows, goals and growing business.' },
  { icon: 'wallet', title: 'Billing Software', description: 'Create invoices, track payments and keep your business billing organized.' },
  { icon: 'support', title: 'IT Support', description: 'Dependable technical guidance to help your systems stay productive and connected.' },
  { icon: 'layers', title: 'Software Download', description: 'Get guidance on finding and accessing software for your business.' },
  { icon: 'receipt', title: 'Purchase Software', description: 'Find suitable software and get help with the purchase process.' },
  { icon: 'users', title: 'Customer IT Support', description: 'Get technical assistance with setup, questions and day-to-day IT issues.' },
]

const products = [
  { icon: 'layers', number: '01', title: 'Business Management Software', description: 'Bring everyday business operations together in one streamlined workspace.', tag: 'For growing teams' },
  { icon: 'sparkles', number: '02', title: 'AI Assistant', description: 'A helpful digital assistant to streamline routine questions and tasks.', tag: 'Work smarter' },
  { icon: 'receipt', number: '03', title: 'Billing System', description: 'Keep invoicing, billing records and payment follow-ups simple and organized.', tag: 'Simple billing' },
  { icon: 'chart', number: '04', title: 'CRM Dashboard', description: 'Get a clearer view of your customer relationships and active opportunities.', tag: 'Customer focused' },
]

const iconArtwork = {
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" /></>,
  code: <><path d="m8 8-4 4 4 4m8-8 4 4-4 4m-3-7-2 6" /></>,
  phone: <><rect x="7" y="2.5" width="10" height="19" rx="2" /><path d="M11 18.5h2" /></>,
  sparkles: <><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-2-5.8L4 11l6-2.2L12 3Z" /><path d="m19 14 1 2.5 2.5 1-2.5 1L19 21l-1-2.5-2.5-1 2.5-1L19 14Z" /></>,
  automation: <><rect x="8" y="8" width="8" height="8" rx="2" /><path d="M12 2v3m0 14v3M2 12h3m14 0h3m-17-7 2 2m12 12 2 2m0-16-2 2M7 17l-2 2" /></>,
  receipt: <><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z" /><path d="M9 8h6m-6 4h6m-6 4h3" /></>,
  wallet: <><rect x="3" y="5" width="18" height="15" rx="2" /><path d="M3 9h18m-5 5h2m-15-9V4a2 2 0 0 1 2-2h12" /></>,
  users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m6-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm6-7.5a4 4 0 0 1 0 7.7m2 3.5a4 4 0 0 1 2 3.5v2" /></>,
  chart: <><path d="M3 3v18h18M8 15l4-4 4 3 5-7" /><path d="M16 7h5v5" /></>,
  support: <><path d="M4 13v-2a8 8 0 0 1 16 0v2m-16-1h3a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-6Zm16 0h-3a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-6Zm-3 8a4 4 0 0 1-4 3h-2" /></>,
  layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5m-18 5 9 5 9-5" /></>,
  arrow: <><path d="M7 17 17 7M7 7h10v10" /></>,
  menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
  close: <><path d="m18 6-12 12M6 6l12 12" /></>,
  check: <><path d="m5 12 4 4L19 6" /></>,
  pin: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
  instagram: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.5 6.5h.01" /></>,
  linkedin: <><path d="M4 9v11m0-16v.01M9 20v-7a4 4 0 0 1 8 0v7m0-7a4 4 0 0 1 4-4v11" /></>,
  facebook: <><path d="M15 21v-8h3l.5-4H15V7c0-1.2.4-2 2-2h2V1.5c-.7-.1-1.8-.2-3.1-.2-3.2 0-5.4 1.9-5.4 5.5V9H7v4h3.5v8H15Z" /></>,
}

function Icon({ name, size = 22, className = '' }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {iconArtwork[name]}
    </svg>
  )
}

function Brand({ footer = false }) {
  return (
    <a className={`brand${footer ? ' brand--footer' : ''}`} href="#home" aria-label="S.K TECH SERVICES home">
      <img className="brand-logo" src="/sk-logo.png" alt="" />
      <span className="brand-copy">S.K TECH SERVICES<small>TECHNOLOGY THAT MOVES YOU</small></span>
    </a>
  )
}

function ComputerWorkspace() {
  return (
    <div className="computer-visual" aria-hidden="true">
      <div className="computer-orbit computer-orbit--outer" />
      <div className="computer-orbit computer-orbit--inner" />
      <div className="computer-aura" />
      <div className="floating-panel floating-panel--top">
        <span className="panel-status"><span /> SYSTEMS ONLINE</span>
        <span className="panel-metric">All systems running smoothly</span>
        <span className="panel-sparkline"><i /><i /><i /><i /><i /><i /><i /><i /><i /></span>
      </div>
      <div className="desktop-monitor">
        <div className="monitor-frame">
          <div className="monitor-toolbar">
            <span className="monitor-brand"><span className="monitor-brand-mark">S</span> SK / STUDIO</span>
            <span className="monitor-window-controls"><i /><i /><i /></span>
          </div>
          <div className="monitor-window">
            <aside className="monitor-sidebar">
              <span className="sidebar-mark"><Icon name="automation" size={16} /></span>
              <span className="sidebar-line sidebar-line--active" />
              <span className="sidebar-line" />
              <span className="sidebar-line sidebar-line--short" />
              <span className="sidebar-line" />
              <span className="sidebar-line sidebar-line--short" />
              <span className="sidebar-avatar">SK</span>
            </aside>
            <div className="monitor-content">
              <div className="monitor-greeting"><span>WORKSPACE / OVERVIEW</span><strong>Good morning<span>.</span></strong></div>
              <div className="monitor-stats">
                <div><span>PROJECTS</span><strong>12</strong><i>+ 3 this month</i></div>
                <div><span>UPTIME</span><strong>99.9<span>%</span></strong><i>All systems go</i></div>
                <div><span>GROWTH</span><strong>+28<span>%</span></strong><i>Looking good</i></div>
              </div>
              <div className="monitor-chart">
                <div className="chart-heading"><span>Performance overview</span><span>Last 30 days⌄</span></div>
                <div className="chart-grid">
                  <span /><span /><span />
                  <svg viewBox="0 0 360 94" preserveAspectRatio="none">
                    <defs><linearGradient id="chart-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#28c5f6" stopOpacity=".32" /><stop offset="1" stopColor="#28c5f6" stopOpacity="0" /></linearGradient></defs>
                    <path d="M0 76C27 70 33 58 57 64s35 10 54-3 29-19 53-12 37 12 58-8 27-24 45-12 29 11 43-2 31-15 50-24v91H0Z" fill="url(#chart-fill)" />
                    <path d="M0 76C27 70 33 58 57 64s35 10 54-3 29-19 53-12 37 12 58-8 27-24 45-12 29 11 43-2 31-15 50-24" fill="none" stroke="#52d9ff" strokeWidth="2.5" />
                    <circle cx="310" cy="19" r="4" fill="#d9f9ff" stroke="#52d9ff" strokeWidth="2" />
                  </svg>
                </div>
                <div className="chart-labels"><span>01 JUN</span><span>08 JUN</span><span>15 JUN</span><span>22 JUN</span><span>30 JUN</span></div>
              </div>
            </div>
          </div>
        </div>
        <div className="monitor-neck" />
        <div className="monitor-base" />
      </div>
      <div className="floating-panel floating-panel--side">
        <span className="side-icon"><Icon name="chart" size={18} /></span>
        <span><small>BUSINESS MOMENTUM</small><strong>Moving forward</strong></span>
        <Icon className="side-arrow" name="arrow" size={15} />
      </div>
      <div className="computer-caption"><span /> SMARTER SYSTEMS. STRONGER BUSINESSES.</div>
    </div>
  )
}

function MarketingSite() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [formStatus, setFormStatus] = useState('')

  function handleContactSubmit(event) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const details = [
      'Hello S.K TECH SERVICES, I would like to discuss a project.',
      '',
      `Name: ${formData.get('name')}`,
      `Phone: ${formData.get('phone')}`,
      `Email: ${formData.get('email')}`,
      `Service: ${formData.get('service')}`,
      `Message: ${formData.get('message')}`,
    ].join('\n')

    addContactMessage({
      name: formData.get('name'),
      phone: formData.get('phone'),
      email: formData.get('email'),
      service: formData.get('service'),
      message: formData.get('message'),
    })

    window.open(
      `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(details)}`,
      '_blank',
      'noopener,noreferrer',
    )
    setFormStatus('Your message is ready in WhatsApp. If it did not open, use the WhatsApp button at the bottom of the page.')
    event.currentTarget.reset()
  }

  function closeMenu() {
    setMenuOpen(false)
  }

  return (
    <div className="site-shell">
      <header className="site-header">
        <div className="header-inner">
          <Brand />
          <button
            type="button"
            className="menu-toggle"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="primary-navigation"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <Icon name={menuOpen ? 'close' : 'menu'} />
          </button>
          <nav id="primary-navigation" className={`primary-nav${menuOpen ? ' primary-nav--open' : ''}`} aria-label="Main navigation">
            {navigation.map((item) => (
              <a key={item.href} href={item.href} onClick={closeMenu}>{item.label}</a>
            ))}
          </nav>
          <a className="button button--small header-cta" href="#contact">
            Let&apos;s talk <Icon name="arrow" size={16} />
          </a>
        </div>
      </header>

      <main>
        <section className="hero-stage" id="home">
          <div className="hero section-wrap">
            <div className="hero-copy">
              <a className="availability" href="#contact"><span className="status-dot" /> TECHNOLOGY THAT MOVES YOU FORWARD <Icon name="arrow" size={14} /></a>
              <h1>Smart Technology Solutions <span>for Your Business</span></h1>
              <p className="hero-description">
                Turn everyday challenges into your next advantage with dependable software, practical IT support and technology built around the way you work.
              </p>
              <div className="hero-actions">
                <a className="button button--outline" href="#services">Explore Services <Icon name="arrow" size={17} /></a>
                <a className="button" href="#contact">Contact Us <Icon name="arrow" size={17} /></a>
              </div>
              <div className="hero-proof">
                <span className="proof-icon"><Icon name="check" size={15} /></span>
                <span>Technology that works as hard as you do</span>
              </div>
            </div>

            <div className="hero-art" role="img" aria-label="A futuristic business technology dashboard on a desktop computer">
              <div className="art-glow" />
              <div className="art-grid" />
              <ComputerWorkspace />
            </div>
            <a className="scroll-cue" href="#about"><span /> SCROLL TO EXPLORE</a>
          </div>
        </section>

        <section className="trust-strip" aria-label="What you can expect from S.K TECH SERVICES">
          <div className="trust-inner">
            <span>A PARTNER YOU CAN COUNT ON</span>
            <div><Icon name="check" size={17} /> Solutions shaped around your business</div>
            <div><Icon name="check" size={17} /> Clear communication, at every step</div>
            <div><Icon name="check" size={17} /> Support that doesn&apos;t stop at launch</div>
          </div>
        </section>

        <section className="about section-wrap section-space" id="about">
          <div className="section-heading">
            <span className="eyebrow"><span /> ABOUT S.K TECH SERVICES</span>
            <h2>Big ideas deserve <span>better technology.</span></h2>
            <p>We make technology feel less complicated and more useful. From your first website to the systems that keep your business running, we create digital solutions with real people and real work in mind.</p>
          </div>
          <div className="about-grid">
            <article className="about-card about-card--mission">
              <span className="about-card-icon"><Icon name="sparkles" size={21} /></span>
              <span className="card-kicker">OUR MISSION</span>
              <h3>Make meaningful technology accessible to every business.</h3>
              <p>We bring thoughtful design and practical technology together to make day-to-day business better.</p>
              <span className="card-decoration">01</span>
            </article>
            <article className="about-card about-card--vision">
              <span className="about-card-icon"><Icon name="globe" size={21} /></span>
              <span className="card-kicker">OUR VISION</span>
              <h3>A future where every great idea can grow digitally.</h3>
              <p>We imagine a world where the right digital tools help every business move forward with confidence.</p>
              <span className="card-decoration">02</span>
            </article>
            <article className="about-card about-card--choose">
              <span className="card-kicker">WHY WORK WITH US</span>
              <h3>A partner who sees the whole picture.</h3>
              <ul>
                <li><Icon name="check" size={17} /> Solutions shaped around your business</li>
                <li><Icon name="check" size={17} /> Clear communication, at every step</li>
                <li><Icon name="check" size={17} /> Practical thinking. Modern technology.</li>
                <li><Icon name="check" size={17} /> Support that doesn&apos;t stop at launch</li>
              </ul>
              <span className="card-decoration">03</span>
            </article>
          </div>
        </section>

        <section className="services section-space" id="services">
          <div className="section-wrap">
            <div className="section-heading section-heading--center">
              <span className="eyebrow"><span /> S.K TECH SERVICES EXPERTISE</span>
              <h2>Everything your business needs to <span>move forward.</span></h2>
              <p>Practical digital solutions, dependable software and support shaped around your business.</p>
            </div>
            <div className="service-grid">
              {services.map((service, index) => (
                <article className="service-card" key={service.title}>
                  <div className="service-card-top"><span className="service-icon"><Icon name={service.icon} size={23} /></span><span className="service-number">{String(index + 1).padStart(2, '0')}</span></div>
                  <h3>{service.title}</h3>
                  <p>{service.description}</p>
                  <a className="text-link" href="#contact" aria-label={`Discuss ${service.title}`}><span>Let&apos;s discuss</span><Icon name="arrow" size={16} /></a>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="products section-wrap section-space" id="products">
          <div className="products-heading">
            <div className="section-heading">
              <span className="eyebrow"><span /> BUILT FOR EVERYDAY BUSINESS</span>
              <h2>Meet your next <span>business advantage.</span></h2>
              <p>Explore thoughtful digital products that make running your business feel simpler.</p>
            </div>
            <a className="text-link products-link" href="#contact"><span>Find the right fit</span><Icon name="arrow" size={16} /></a>
          </div>
          <div className="product-grid">
            {products.map((product) => (
              <article className="product-card" key={product.number}>
                <div className="product-card-top"><span className="product-icon"><Icon name={product.icon} size={22} /></span><span className="product-number">{product.number}</span></div>
                <span className="product-tag">{product.tag}</span>
                <h3>{product.title}</h3>
                <p>{product.description}</p>
                <a className="product-arrow" href="#contact" aria-label={`Ask us about ${product.title}`}><Icon name="arrow" size={19} /></a>
              </article>
            ))}
          </div>
          <div className="products-note"><Icon name="sparkles" size={17} /><span>Looking for something specific? Let&apos;s create a solution that fits the way you work.</span><a href="#contact">Tell us about it <Icon name="arrow" size={14} /></a></div>
        </section>

        <section className="contact section-space" id="contact">
          <div className="section-wrap contact-layout">
            <div className="contact-copy">
              <span className="eyebrow"><span /> YOUR NEXT CHAPTER STARTS HERE</span>
              <h2>Let&apos;s make <span>something great.</span></h2>
              <p>Tell us what you&apos;re working on. We&apos;ll help you find the right technology to take it further.</p>
              <a className="contact-direct" href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`} target="_blank" rel="noopener noreferrer">
                <span className="direct-icon"><Icon name="support" size={21} /></span>
                <span><small>PREFER A QUICK CHAT?</small><strong>Message us on WhatsApp</strong></span>
                <Icon name="arrow" size={17} />
              </a>
              <a className="email-link" href="mailto:contact@sktechservices.in"><Icon name="mail" size={18} /> contact@sktechservices.in</a>
            </div>
            <form className="contact-form" onSubmit={handleContactSubmit}>
              <div className="form-heading"><span>LET&apos;S START A CONVERSATION</span><h3>Tell us about your project.</h3><p>Share a few details and we&apos;ll take it from there.</p></div>
              <div className="form-row">
                <label>Name<input name="name" type="text" placeholder="Your name" autoComplete="name" required /></label>
                <label>Phone number<input name="phone" type="tel" placeholder="+91 98765 43210" autoComplete="tel" required /></label>
              </div>
              <label>Email address<input name="email" type="email" placeholder="you@company.com" autoComplete="email" required /></label>
              <label>What can we help with?
                <select name="service" defaultValue="" required>
                  <option value="" disabled>Select a service</option>
                  {services.map((service) => <option value={service.title} key={service.title}>{service.title}</option>)}
                  {products.map((product) => <option value={product.title} key={product.title}>{product.title}</option>)}
                  <option value="Something else">Something else</option>
                </select>
              </label>
              <label>Tell us a little more<textarea name="message" rows="4" placeholder="What are you looking to build or improve?" required /></label>
              <button className="button form-submit" type="submit">Continue to WhatsApp <Icon name="arrow" size={17} /></button>
              <p className="form-note">Your message opens in WhatsApp so we can reply directly.</p>
              <p className="form-status" role="status" aria-live="polite">{formStatus}</p>
            </form>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="section-wrap">
          <div className="footer-main">
            <div className="footer-about">
              <Brand footer />
              <p>Thoughtful digital solutions for businesses ready to move forward.</p>
              <div className="social-links" aria-label="Social media">
                <a href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><Icon name="instagram" size={17} /></a>
                <a href="https://www.linkedin.com/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><Icon name="linkedin" size={17} /></a>
                <a href="https://www.facebook.com/" target="_blank" rel="noopener noreferrer" aria-label="Facebook"><Icon name="facebook" size={17} /></a>
              </div>
            </div>
            <div className="footer-column"><h3>Explore</h3>{navigation.map((item) => <a href={item.href} key={item.href}>{item.label}</a>)}</div>
            <div className="footer-column"><h3>What we do</h3><a href="#services">Web &amp; Software</a><a href="#services">Apps &amp; AI</a><a href="#services">Business software</a><a href="#services">Marketing &amp; Support</a></div>
            <div className="footer-column footer-contact"><h3>Say hello</h3><a href="mailto:contact@sktechservices.in"><Icon name="mail" size={16} />contact@sktechservices.in</a><a href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`} target="_blank" rel="noopener noreferrer"><Icon name="support" size={16} />Chat with us on WhatsApp</a><span><Icon name="pin" size={16} />Serving businesses, wherever you are</span></div>
          </div>
          <div className="footer-bottom"><span>© {currentYear} S.K TECH SERVICES. All rights reserved.</span><span>Made for people building what&apos;s next <span className="footer-spark">✳</span></span></div>
        </div>
      </footer>

      <a className="whatsapp-float" href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`} target="_blank" rel="noopener noreferrer" aria-label="Chat with S.K TECH SERVICES on WhatsApp">
        <span className="whatsapp-float-icon">◔</span><span className="whatsapp-float-label">Chat with us</span>
      </a>
    </div>
  )
}

export default MarketingSite
