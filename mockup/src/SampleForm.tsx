import {useState, type FormEvent} from 'react';
import {VStack} from '@astryxdesign/core/Layout';
import {Grid} from '@astryxdesign/core/Grid';
import {TextInput} from '@astryxdesign/core/TextInput';
import {Selector} from '@astryxdesign/core/Selector';
import {Button} from '@astryxdesign/core/Button';

/* The options come from the live site's form (src/data/form.ts) and the range (src/data/products.json),
   with the review deck's wording: challenge options and "Not sure — recommend a format". */
const BUSINESS = [
  'Restaurant or QSR chain', 'Single restaurant or café', 'Cloud kitchen', 'Hotel, banqueting or caterer',
  'Airline or institutional caterer', 'Distributor or wholesaler', 'Importer', 'Retailer', 'Private-label brand', 'Other',
];
const FORMATS = [
  'Ambient tortillas', 'Frozen tortillas, tacos and nachos', 'Multigrain, whole wheat, spinach and beetroot tortillas',
  'Naan, paratha, chapati and thepla', 'Pizza bases and pita', 'Not sure — recommend a format',
];
const CHALLENGES = ['Cost', 'Consistency', 'Speed', 'Storage and shelf life', 'Menu development', 'Other'];

/* Stand-in address on .example until Signature gives the form service the leads should go to. */
const ACTION = 'mailto:samples@fresh2go.example';

type Errors = Partial<Record<'name' | 'email' | 'company' | 'business' | 'format', string>>;

export function SampleForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [business, setBusiness] = useState('');
  const [format, setFormat] = useState('');
  const [challenge, setChallenge] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState('');

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    const next: Errors = {};
    if (!name.trim()) next.name = 'Write your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) next.email = 'Write an email address with an @, like name@company.com.';
    if (!company.trim()) next.company = 'Write the name of your business.';
    if (!business) next.business = 'Choose the kind of business you run.';
    if (!format) next.format = 'Choose a bread, or “Not sure”.';
    setErrors(next);
    const count = Object.keys(next).length;
    if (count) {
      e.preventDefault();
      setStatus(count === 1 ? 'One field needs a change.' : `${count} fields need a change.`);
      const first = e.currentTarget.querySelector<HTMLElement>('[aria-invalid="true"] input, input[aria-invalid="true"], [aria-invalid="true"]');
      first?.focus();
      return;
    }
    // conversion event for Google Tag Manager: what kind of lead it is, never who (no name, email or company)
    const w = window as unknown as {dataLayer?: Record<string, unknown>[]};
    (w.dataLayer = w.dataLayer || []).push({event: 'sample_request', business_type: business, bread: format});
    dispatchEvent(new CustomEvent('sample:sent'));
    setStatus('Opening your email app with the request.');
  }

  const err = (m?: string) => (m ? {type: 'error' as const, message: m} : undefined);

  return (
    <form action={ACTION} method="post" encType="text/plain" noValidate onSubmit={onSubmit} aria-label="Sample request">
      <VStack gap={5}>
        <Grid columns={{minWidth: 240}} gap={4}>
          <TextInput label="Name" htmlName="name" autoComplete="name" value={name} onChange={setName} status={err(errors.name)} statusVariant="detached" />
          <TextInput label="Work email" htmlName="email" type="email" autoComplete="email" value={email} onChange={setEmail} status={err(errors.email)} statusVariant="detached" />
        </Grid>
        <Grid columns={{minWidth: 240}} gap={4}>
          <TextInput label="Business name" htmlName="company" autoComplete="organization" value={company} onChange={setCompany} status={err(errors.company)} statusVariant="detached" />
          <Selector label="Kind of business" htmlName="business_type" placeholder="Choose one" options={BUSINESS} value={business} onChange={setBusiness} status={err(errors.business)} statusVariant="detached" width="100%" />
        </Grid>
        <Selector label="Bread to try" htmlName="format" placeholder="Choose one" options={FORMATS} value={format} onChange={(v: string) => { setFormat(v); dispatchEvent(new CustomEvent('sample:bread', {detail: v})); }} status={err(errors.format)} statusVariant="detached" width="100%" />
        <Selector label="Main challenge (optional)" htmlName="challenge" placeholder="Choose one" options={CHALLENGES} value={challenge} onChange={setChallenge} statusVariant="detached" width="100%" />
        <VStack gap={2}>
          <Button type="submit" variant="primary" size="lg" label="Request samples and a spec sheet" />
          <p className="form__status" role="status" data-form-status>{status}</p>        </VStack>
      </VStack>
    </form>
  );
}
