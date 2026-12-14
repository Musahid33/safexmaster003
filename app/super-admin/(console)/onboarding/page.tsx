import { OnboardingForm } from '../components/OnboardingForm';

export default function OnboardingPage() {
  return <>
    <div className="owner-page-heading"><div>
      <div className="owner-eyebrow">COMPANIES <span> / </span> ONBOARD COMPANY</div>
      <h1>Onboard Company</h1>
      <p>Create a new company workspace with its first location and admin login.</p>
    </div></div>
    <section className="owner-card owner-form-card" style={{ maxWidth: 640 }}>
      <OnboardingForm />
    </section>
  </>;
}
