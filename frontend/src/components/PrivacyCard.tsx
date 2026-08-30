import { marks } from '../assets';

export function PrivacyCard() {
  return (
    <aside className="privacy">
      <img src={marks.privacyShield} alt="" width={78} height={60} loading="lazy" decoding="async" />
      <h4>Your privacy is our priority</h4>
      <p>Your journal belongs only to you. Entries are readable by your account alone.</p>
    </aside>
  );
}
