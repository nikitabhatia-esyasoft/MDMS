import { useState } from "react";
import { Button, EmptyState, Input, PageHeader, Skeleton, Toggle } from "../../../shared/components";
import { useFetch } from "../../../shared/hooks/useFetch";
import type { EnterpriseSettings } from "../../../shared/types/models";
import { getEnterpriseSettings } from "../services/enterpriseService";

function SettingsForm({ initial }: { initial: EnterpriseSettings }) {
  const [email, setEmail] = useState(initial.emailNotifications);
  const [sms, setSms] = useState(initial.smsNotifications);
  const [validated, setValidated] = useState(false);
  return <form className="enterprise-page" onChange={() => setValidated(false)} onReset={() => {
    setEmail(initial.emailNotifications); setSms(initial.smsNotifications); setValidated(false);
  }} onSubmit={event => { event.preventDefault(); setValidated(true); }}>
    <section className="enterprise-panel">
      <h2>Retention and policies</h2>
      <div className="enterprise-fields">
        <Input label="Data retention (months)" type="number" min={1} required defaultValue={initial.dataRetentionMonths} />
        <Input label="Audit log retention (months)" type="number" min={1} required defaultValue={initial.auditRetentionMonths} />
        <Input label="Auto-logout (minutes)" type="number" min={1} required defaultValue={initial.autoLogoutMinutes} />
      </div>
    </section>
    <section className="enterprise-panel">
      <h2>Localisation</h2>
      <div className="enterprise-fields">
        <Input label="Time zone" required defaultValue={initial.timezone} />
        <Input label="Language" required defaultValue={initial.language} />
        <Input label="Currency code" required pattern="[A-Z]{3}" defaultValue={initial.currency} />
      </div>
    </section>
    <section className="enterprise-panel">
      <h2>Notification defaults</h2>
      <Toggle label="Email notifications" checked={email} onChange={value => { setEmail(value); setValidated(false); }} />
      <Toggle label="SMS notifications" checked={sms} onChange={value => { setSms(value); setValidated(false); }} />
    </section>
    <div className="enterprise-heading"><Button type="reset" variant="secondary">Reset</Button><Button type="submit">Validate settings</Button></div>
    {validated && <p role="status">Configuration validated for this demo.</p>}
  </form>;
}

export default function Settings() {
  const query = useFetch(getEnterpriseSettings);
  return <div className="enterprise-page">
    <PageHeader title="Settings & Configuration" subtitle="Review organisation-wide policies and default preferences." />
    {query.loading ? <Skeleton count={3} height={100} /> : query.data
      ? <SettingsForm key={query.data.id} initial={query.data} />
      : <EmptyState title="Settings unavailable" description={query.error} action={<Button onClick={query.refresh}>Retry</Button>} />}
  </div>;
}
