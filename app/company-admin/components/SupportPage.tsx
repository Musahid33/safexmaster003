import { Mail, MessageCircle, Phone } from 'lucide-react';

export function SupportPage() {
  return <>
    <div className="owner-page-heading"><div><div className="owner-eyebrow">MORE</div><h1>Support</h1><p>Reach out to the support team.</p></div></div>
    <section className="owner-card owner-form-card" style={{ padding: '24px' }}>
      <div className="emp-form">
        <div><h3><Phone size={17} aria-hidden="true" /> Mobile</h3><a href="tel:9177785011">9177785011</a></div>
        <div><h3><MessageCircle size={17} aria-hidden="true" /> WhatsApp</h3><p>WhatsApp number not provided yet.</p></div>
        <div><h3><Mail size={17} aria-hidden="true" /> Email</h3><a href="mailto:support@safex.cc.us">support@safex.cc.us</a></div>
      </div>
    </section>
  </>;
}
