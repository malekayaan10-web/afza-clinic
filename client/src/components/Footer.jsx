import { Link } from 'react-router-dom';
import Logo from './Logo';
import { HeartPulse, Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Logo light />
            <p>
              Modern, compassionate care made simple. Book a slot online and visit our clinic
              at your confirmed time — care you can count on.
            </p>
          </div>
          <div>
            <h4>Quick links</h4>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/#doctors">Our doctors</Link></li>
              <li><Link to="/#how-it-works">How it works</Link></li>
              <li><Link to="/register">Book appointment</Link></li>
            </ul>
          </div>
          <div>
            <h4>Services</h4>
            <ul>
              <li>General consultation</li>
              <li>Cardiology</li>
              <li>In-clinic consultation</li>
              <li>Follow-up care</li>
            </ul>
          </div>
          <div>
            <h4>Get in touch</h4>
            <ul>
              <li style={{ display: 'flex', gap: 8 }}><MapPin size={16} /> 12 Wellness Street, City</li>
              <li style={{ display: 'flex', gap: 8 }}><Phone size={16} /> +1 (555) 010-2030</li>
              <li style={{ display: 'flex', gap: 8 }}><Mail size={16} /> hello@afzaclinic.com</li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          © {new Date().getFullYear()} Afza Clinic. Made with <HeartPulse size={14} style={{ verticalAlign: -2, color: '#60a5fa' }} /> for better health.
        </div>
      </div>
    </footer>
  );
}
