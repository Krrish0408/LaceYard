import { useState } from 'react'
import { demoAddress, validateAddress } from '../../utils/paymentValidation.js'
import Field from './Field.jsx'
const fields = { name: 'Full name', mobile: 'Mobile number', line: 'Address line', city: 'City', state: 'State', pin: 'PIN code' }

export default function AddressSection({ address, onSelect }) {
  const [addresses, setAddresses] = useState([demoAddress])
  const [adding, setAdding] = useState(false)
  const [draft, setDraft] = useState({ name: '', mobile: '', line: '', city: '', state: '', pin: '', type: 'Home' })
  const [touched, setTouched] = useState({})
  const errors = validateAddress(draft)
  function save(event) {
    event.preventDefault()
    setTouched(Object.fromEntries(Object.keys(fields).map((key) => [key, true])))
    if (Object.keys(errors).length) return
    const next = { ...draft, id: crypto.randomUUID() }
    setAddresses([...addresses, next])
    onSelect(next)
    setAdding(false)
  }
  return <section className="checkout-section"><h2>01 / Delivery address</h2><p className="checkout-note">Demo orders only. Use fictional names and addresses; no delivery will be made.</p><fieldset><legend className="sr-only">Select delivery address</legend>{addresses.map((entry) => <label className="address-option" key={entry.id}><input type="radio" name="address" checked={address?.id === entry.id} onChange={() => onSelect(entry)} /><span><strong>{entry.name} · {entry.type}</strong><span>{entry.line}</span><span>{entry.city}, {entry.state} {entry.pin}</span><span>{entry.mobile}</span><small>Fictional demo address</small></span></label>)}</fieldset><button type="button" className="text-button" onClick={() => setAdding(!adding)}>{adding ? 'Cancel new address' : 'Add a new demo address'}</button>{adding && <form className="checkout-form" onSubmit={save} noValidate><div className="checkout-fields">{Object.entries(fields).map(([key, label]) => <Field key={key} id={`address-${key}`} label={label} value={draft[key]} required maxLength={key === 'mobile' ? 10 : key === 'pin' ? 6 : 160} inputMode={['mobile', 'pin'].includes(key) ? 'numeric' : 'text'} error={touched[key] ? errors[key] : ''} onBlur={() => setTouched({ ...touched, [key]: true })} onChange={(event) => setDraft({ ...draft, [key]: event.target.value })} />)}<div className="checkout-field"><label htmlFor="address-type">Address type</label><select id="address-type" value={draft.type} onChange={(event) => setDraft({ ...draft, type: event.target.value })}><option>Home</option><option>Work</option></select></div></div><button type="button" className="text-button" onClick={() => { setDraft({ ...demoAddress, name: 'Demo Colleague', type: 'Work' }); setTouched({}) }}>Fill fictional details</button><button className="button button-dark" type="submit">Save demo address</button></form>}</section>
}
