import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import '../styles/home-modern.css';

export default function Home() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [customAmount, setCustomAmount] = useState('');

  // Theme toggle function
  const toggleTheme = () => {
    const newTheme = !isDarkMode;
    setIsDarkMode(newTheme);
    document.documentElement.setAttribute('data-theme', newTheme ? 'dark' : 'light');
    localStorage.setItem('theme', newTheme ? 'dark' : 'light');
  };

  // Auto-rotate slides every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev === 2 ? 0 : prev + 1));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const slides = [
    {
      id: 1,
      title: "Smart Waste Management Solutions",
      description: "Innovative technology transforming how communities handle waste with solar-powered smart hubs and IoT monitoring systems for efficient recycling and resource recovery.",
      image: require('../assets/images/smart.png'),
      cta: "Explore Our Projects"
    },
    {
      id: 2,
      title: "Community Empowerment Through Education",
      description: "Engaging local communities with environmental education programs, youth workshops, and sustainable development initiatives that create lasting positive change.",
      image: require('../assets/images/community.jpg'),
      cta: "Learn More"
    },
    {
      id: 3,
      title: "Clean Energy & Green Spaces",
      description: "Creating sustainable urban environments through renewable energy integration, green space development, and eco-friendly infrastructure solutions for healthier communities.",
      image: require('../assets/images/solar2.jpeg'),
      cta: "See Impact"
    }
  ];

  return (
    <div className="home-container">
      {/* Hero Section with Modern Design */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="hero-text">
            <h1 className="hero-title">
              Transforming Waste Into <span className="highlight">Opportunity</span>
            </h1>
            <p className="hero-description">
              EcoShift Initiative pioneers sustainable waste management solutions that empower communities, 
              protect our environment, and create economic opportunities through innovative technology and education.
            </p>
            <div className="hero-buttons">
              <Link to="/projects" className="btn btn-primary">
                <i className="fas fa-rocket"></i>
                Explore Our Projects
              </Link>
              <Link to="/donate" className="btn btn-secondary">
                <i className="fas fa-heart"></i>
                Support Our Mission
              </Link>
            </div>
          </div>
          <div className="hero-image">
            <div className="image-carousel">
              {slides.map((slide, index) => (
                <div 
                  key={slide.id}
                  className={`carousel-slide ${index === currentSlide ? 'active' : ''}`}
                  style={{ 
                    backgroundImage: `url(${slide.image})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center'
                  }}
                >
                  <div className="slide-overlay">
                    <h3>{slide.title}</h3>
                    <p>{slide.description}</p>
                    <Link to="/projects" className="slide-cta">
                      {slide.cta} <i className="fas fa-arrow-right"></i>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
            <div className="carousel-indicators">
              {slides.map((_, index) => (
                <button
                  key={index}
                  className={`indicator ${index === currentSlide ? 'active' : ''}`}
                  onClick={() => setCurrentSlide(index)}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="stats-section">
        <div className="stats-container">
          <div className="stat-card">
            <div className="stat-icon">
              <i className="fas fa-recycle"></i>
            </div>
            <h3>500+</h3>
            <p>Smart Hubs Installed</p>
          </div>
          <div className="stat-card">
            <div className="stat-icon">
              <i className="fas fa-users"></i>
            </div>
            <h3>15</h3>
            <p>Communities Served</p>
          </div>
          <div className="stat-card">
            <div className="stat-icon">
              <i className="fas fa-leaf"></i>
            </div>
            <h3>1000+</h3>
            <p>Tons Recycled</p>
          </div>
          <div className="stat-card">
            <div className="stat-icon">
              <i className="fas fa-graduation-cap"></i>
            </div>
            <h3>2000+</h3>
            <p>Youth Engaged</p>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="services-section">
        <div className="section-header">
          <h2>Our <span className="highlight">Innovative</span> Solutions</h2>
          <p>Comprehensive approaches to sustainable waste management and community development</p>
        </div>
        <div className="services-grid">
          <div className="service-card">
            <div className="service-icon">
              <i className="fas fa-solar-panel"></i>
            </div>
            <h3>Smart Solar Hubs</h3>
            <p>Solar-powered waste collection systems with IoT monitoring for efficient resource management</p>
          </div>
          <div className="service-card">
            <div className="service-icon">
              <i className="fas fa-graduation-cap"></i>
            </div>
            <h3>Education Programs</h3>
            <p>Community workshops and youth engagement initiatives for sustainable development</p>
          </div>
          <div className="service-card">
            <div className="service-icon">
              <i className="fas fa-seedling"></i>
            </div>
            <h3>Green Spaces</h3>
            <p>Urban transformation projects creating sustainable environments and biodiversity</p>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="testimonials-section">
        <div className="section-header">
          <h2>Community <span className="highlight">Voices</span></h2>
          <p>Real stories from communities we've empowered</p>
        </div>
        <div className="testimonials-container">
          <div className="testimonial-card">
            <div className="testimonial-content">
              <p>"EcoShift transformed our neighborhood with smart waste solutions that actually work!"</p>
              <div className="testimonial-author">
                <img src={require('../assets/images/jane.png')} alt="Community Leader" />
                <div>
                  <h4>Jane Muthoni</h4>
                  <p>Community Leader, Nairobi</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Modern Donate Section */}
      <section className="donate-section" id="donate-section">
        <div className="donate-container">
          <div className="donate-header">
            <h2>Support Our <span className="highlight">Mission</span></h2>
            <p>Join us in creating sustainable solutions for communities across Africa. Your contribution makes a lasting impact.</p>
          </div>
          
          <div className="donation-options">
            <div className="donation-tier">
              <div className="tier-badge">Starter</div>
              <div className="tier-price">₵50</div>
              <h3>Community Support</h3>
              <ul>
                <li><i className="fas fa-check"></i> Educational workshop funding</li>
                <li><i className="fas fa-check"></i> Local volunteer training</li>
                <li><i className="fas fa-check"></i> Community outreach materials</li>
              </ul>
              <Link to="/donate" className="btn btn-outline">
                Donate Now
              </Link>
            </div>
            
            <div className="donation-tier featured">
              <div className="tier-badge popular">Most Popular</div>
              <div className="tier-price">₵150</div>
              <h3>Project Impact</h3>
              <ul>
                <li><i className="fas fa-check"></i> Smart hub operational support</li>
                <li><i className="fas fa-check"></i> Staff training programs</li>
                <li><i className="fas fa-check"></i> Environmental monitoring systems</li>
                <li><i className="fas fa-check"></i> Community development initiatives</li>
              </ul>
              <Link to="/donate" className="btn btn-primary">
                Donate Now
              </Link>
            </div>
            
            <div className="donation-tier">
              <div className="tier-badge">Premium</div>
              <div className="tier-price">₵500</div>
              <h3>Major Initiative</h3>
              <ul>
                <li><i className="fas fa-check"></i> New smart hub installation</li>
                <li><i className="fas fa-check"></i> 6 months community support</li>
                <li><i className="fas fa-check"></i> Comprehensive environmental program</li>
                <li><i className="fas fa-check"></i> Research and development</li>
              </ul>
              <Link to="/donate" className="btn btn-outline">
                Donate Now
              </Link>
            </div>
          </div>
          
          {/* Custom Donation */}
          <div className="custom-donation">
            <h3>Custom Amount</h3>
            <div className="donation-form">
              <div className="amount-input">
                <span className="currency">₵</span>
                <input 
                  type="number" 
                  placeholder="Enter amount" 
                  min="10" 
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                />
              </div>
              <Link to="/donate" className="btn btn-secondary">
                Donate Custom Amount
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="cta-content">
          <h2>Ready to Make a <span className="highlight">Difference</span>?</h2>
          <p>Join thousands of supporters creating sustainable change across Africa</p>
          <div className="cta-buttons">
            <Link to="/projects" className="btn btn-primary">
              <i className="fas fa-rocket"></i>
              Explore Projects
            </Link>
            <Link to="/contact" className="btn btn-outline">
              <i className="fas fa-envelope"></i>
              Get In Touch
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}