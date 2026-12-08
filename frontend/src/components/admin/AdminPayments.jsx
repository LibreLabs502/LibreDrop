import { useCallback, useEffect, useState } from 'react'
import { billingApi, formatPrice, paymentsApi, waLink, SUPPORT_WHATSAPP, SUBSCRIPTION_PRICE } from '../../api'
import { useAuth } from '../../store/AuthContext'
import { useTenant } from '../../store/TenantContext'
import { Alert, Card, Field, Spinner } from '../ui'
import BankDetails from './BankDetails'
import SubscriptionPaymentTransition, { waitForSubscriptionTransition } from './SubscriptionPaymentTransition'

const SUBSCRIPTION_DESC = 'Pago de suscripción'

const STATUS_LABELS = {
  active: 'Activo',
  past_due: 'Vencido',
  suspended: 'Suspendido',
  pending: 'En espera',
  approved: 'Pagado',
  rejected: 'Rechazado',
}
const statusLabel = (s) => STATUS_LABELS[s] || s || '—'

const formatDate = (value) => {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString('es-GT', { dateStyle: 'medium', timeStyle: 'short' })
}

const supportLink = (message) => waLink(SUPPORT_WHATSAPP, message)

export default function AdminPayments() {
  const { user } = useAuth()
  const { loading } = useTenant()
  const isSuperuser = !!user?.is_superuser

  if (loading) return <Spinner />

  return (
    <div className="stack">
      <SubscriptionPanel isSuperuser={isSuperuser} />
      {isSuperuser && <PaymentsTable />}
      {isSuperuser && <BillingSettings />}
    </div>
  )
}

/* ---------- Mi plan (dueño de la tienda) ---------- */

function SubscriptionPanel({ isSuperuser }) {
  const { currentTenant } = useTenant()
  const [open, setOpen] = useState(false)
  const [description, setDescription] = useState(SUBSCRIPTION_DESC)
  const [file, setFile] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [ok, setOk] = useState('')
  const [sent, setSent] = useState(null)
  const [billing, setBilling] = useState(null)
  const [billingLoading, setBillingLoading] = useState(!isSuperuser)
  const [showPaymentTransition, setShowPaymentTransition] = useState(false)

  useEffect(() => {
    if (isSuperuser) {
      setBillingLoading(false)
      return
    }
    let mounted = true
    billingApi
      .get()
      .then((data) => {
        if (mounted) setBilling(data)
      })
      .catch(() => {
        if (mounted) setBilling(null)
      })
      .finally(() => {
        if (mounted) setBillingLoading(false)
      })
    return () => { mounted = false }
  }, [isSuperuser])

  if (!currentTenant) {
    return (
      <Card title="Mi plan">
        <p className="muted">No tienes una tienda seleccionada.</p>
      </Card>
    )
  }

  const tenant = currentTenant
  const sub = tenant.subscription

  // Cuenta recién registrada: el registro dejó el pago en espera y el dueño
  // avisa por WhatsApp para que la activen. Sin formulario de pago.
  if (!sub) {
    return (
      <Card title="Mi plan">
        <div className="kv">
          <span>Estado</span>
          <span><span className="chip status pending">En espera de activación</span></span>
        </div>
        <div className="notice warn">
          <p className="notice-text">
            Tu cuenta está en espera de activación. Mandanos un WhatsApp y la activamos de inmediato.
          </p>
          <div className="btn-group">
            <a
              className="btn small"
              href={supportLink('Hola LibreLabs, me gustaría activar mi cuenta.')}
              target="_blank"
              rel="noreferrer"
            >
              Me gustaría activar mi cuenta
            </a>
          </div>
        </div>
      </Card>
    )
  }

  const status = sub?.status
  const days = sub?.grace_days_remaining ?? 0
  const needsPayment = status !== 'active'

  let warning = ''
  if (status === 'past_due') {
    warning = `Tu plan finalizó. Tienes ${days} ${days === 1 ? 'día' : 'días'} para pagar la suscripción. Más información al WhatsApp.`
  } else if (status === 'suspended') {
    warning = `Tu plan venció y la tienda quedó suspendida. Pagá la suscripción para reactivarla. Más información al WhatsApp.`
  }

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setOk('')
    if (!file) {
      setError('Adjuntá la foto del comprobante (obligatorio).')
      return
    }
    setBusy(true)
    const whatsappTab = window.open('about:blank', '_blank')
    try {
      setShowPaymentTransition(true)
      await waitForSubscriptionTransition()
      setShowPaymentTransition(false)
      const payment = await paymentsApi.create(tenant.id, { description }, file)
      setSent(payment)
      setOk('Comprobante enviado. Te escribiremos para activar tu cuenta.')
      setOpen(false)
      if (whatsappTab) whatsappTab.location.href = supportLink(`Hola LibreLabs, soy ${tenant.name}. Me gustaría que me reactivaran mi cuenta.`)
    } catch (err) {
      setShowPaymentTransition(false)
      whatsappTab?.close()
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      {showPaymentTransition && <SubscriptionPaymentTransition />}
      <Card title="Mi plan">
        <div className="kv">
          <span>Estado</span>
          <span><span className={`chip status ${status}`}>{statusLabel(status)}</span></span>
          <span>Vence</span>
          <span>{formatDate(sub.current_period_end)}</span>
          {status !== 'active' && (
            <>
              <span>Días de gracia</span>
              <span>{days}</span>
            </>
          )}
        </div>

        {warning && (
          <div className="notice warn">
            <p className="notice-text">{warning}</p>
            <div className="btn-group">
              <a
                className="btn small ghost"
                href={supportLink('Hola, necesito información de los pagos.')}
                target="_blank"
                rel="noreferrer"
              >
                Más información por WhatsApp
              </a>
              {needsPayment && !open && !sent && (
                <button
                  className="btn small"
                  onClick={() => {
                    setDescription(status === 'suspended' ? 'Pago de reactivación de cuenta' : SUBSCRIPTION_DESC)
                    setOpen(true)
                  }}
                >
                  Hacer pago
                </button>
              )}
            </div>
          </div>
        )}

        {needsPayment && isSuperuser && (
          <p className="field-hint">
            Los datos bancarios no se cargan ni se muestran en el panel de superusuario.
          </p>
        )}
        {ok && <Alert kind="ok">{ok}</Alert>}
        {error && <Alert>{error}</Alert>}

        {open && (
          <form className="form payment-form" onSubmit={submit}>
            {!isSuperuser && (billing ? (
              <BankDetails billing={billing} />
            ) : billingLoading ? (
              <p className="muted" role="status">Cargando los datos de la cuenta para el pago…</p>
            ) : (
              <div className="notice warn">
                <p className="notice-text">No pudimos cargar el número de cuenta. Consultá los datos por WhatsApp antes de hacer el depósito.</p>
                <a
                  className="btn small"
                  href={supportLink('Hola, necesito los datos de la cuenta para reactivar mi tienda.')}
                  target="_blank"
                  rel="noreferrer"
                >
                  Pedir datos por WhatsApp
                </a>
              </div>
            ))}
            <Field label="Nombre de la tienda">
              <input value={tenant.name} readOnly />
            </Field>
            <Field label="Descripción del pago">
              <input value={description} onChange={(e) => setDescription(e.target.value)} />
            </Field>
            <Field label="Foto del comprobante (Obligatorio)" hint="Transferencia o depósito (imagen).">
              <input type="file" accept="image/*" required onChange={(e) => setFile(e.target.files?.[0] || null)} />
            </Field>
            <div className="btn-group">
              <button className="btn" disabled={busy}>{busy ? 'Enviando…' : 'Enviar'}</button>
              <button type="button" className="btn ghost" onClick={() => setOpen(false)}>Cancelar</button>
            </div>
          </form>
        )}

        {sent && (
          <div className="btn-group receipt-actions">
            <button className="btn" onClick={() => window.print()}>Generar recibo</button>
          </div>
        )}
      </Card>

      {sent && <Receipt payment={sent} tenantName={tenant.name} />}
    </>
  )
}

function Receipt({ payment, tenantName }) {
  return (
    <section className="card receipt-print">
      <div className="card-body">
        <h3 className="receipt-title">Recibo de pago</h3>
        <p className="muted">LibreDrop · Suscripción</p>
        <table className="table receipt-table">
          <tbody>
            <tr><th>Nombre de la tienda</th><td>{tenantName}</td></tr>
            <tr><th>Descripción del pago</th><td>{payment.description || SUBSCRIPTION_DESC}</td></tr>
            <tr><th>Precio</th><td>{formatPrice(SUBSCRIPTION_PRICE)}</td></tr>
            <tr><th>Fecha</th><td>{formatDate(payment.created_at)}</td></tr>
            <tr><th>Estado</th><td>{statusLabel(payment.status)}</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  )
}

/* ---------- Pagos recibidos (superusuario) ---------- */

function PaymentsTable() {
  const { reload } = useTenant()
  const [payments, setPayments] = useState(null)
  const [selected, setSelected] = useState(null)
  const [error, setError] = useState('')
  const [ok, setOk] = useState('')
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    try {
      setPayments(await paymentsApi.list())
    } catch (err) {
      setError(err.message)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const activate = async (payment) => {
    if (!window.confirm(`¿Activar la suscripción de "${payment.tenant_name}"?`)) return
    setBusy(true)
    setError('')
    setOk('')
    try {
      const updated = await paymentsApi.activate(payment.id)
      setSelected(updated)
      setOk(`Suscripción de "${updated.tenant_name}" activada por 30 días.`)
      await load()
      reload()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  if (payments === null) return <Spinner />

  return (
    <Card title={`Pagos recibidos (${payments.length})`}>
      <Alert kind="ok">{ok}</Alert>
      <Alert>{error}</Alert>

      {payments.length === 0 ? (
        <p className="muted">Todavía no hay pagos.</p>
      ) : (
        <table className="table clickable">
          <thead>
            <tr>
              <th>Nombre de la tienda</th>
              <th>Descripción</th>
              <th>Fecha</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((p) => (
              <tr
                key={p.id}
                className={selected?.id === p.id ? 'selected' : ''}
                onClick={() => setSelected(p)}
              >
                <td><b>{p.tenant_name}</b></td>
                <td>{p.description || '—'}</td>
                <td>{formatDate(p.created_at)}</td>
                <td><span className={`chip status ${p.status}`}>{statusLabel(p.status)}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {selected && (
        <div className="payment-detail">
          <h4>{selected.tenant_name}</h4>
          <div className="kv">
            <span>Descripción</span>
            <span>{selected.description || '—'}</span>
            <span>Estado</span>
            <span>{statusLabel(selected.status)}</span>
            <span>Fecha</span>
            <span>{formatDate(selected.created_at)}</span>
          </div>

          {selected.image ? (
            <a href={selected.image} target="_blank" rel="noreferrer">
              <img className="payment-receipt" src={selected.image} alt="Comprobante" />
            </a>
          ) : (
            <p className="muted">Sin comprobante adjunto.</p>
          )}

          <div className="btn-group receipt-actions">
            <button className="btn" disabled={busy} onClick={() => activate(selected)}>
              Activar {selected.tenant_name}
            </button>
          </div>
        </div>
      )}
    </Card>
  )
}

/* ---------- Configuración bancaria (superusuario) ---------- */

function BillingSettings() {
  const [form, setForm] = useState({ bank: '', account_type: '', account_number: '', holder: '' })
  const [editing, setEditing] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [ok, setOk] = useState('')

  const set = (key) => (e) => setForm((current) => ({ ...current, [key]: e.target.value }))
  const cancelEdit = () => {
    setForm({ bank: '', account_type: '', account_number: '', holder: '' })
    setEditing(false)
    setError('')
  }

  const save = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    setOk('')
    try {
      await billingApi.update(form)
      setForm({ bank: '', account_type: '', account_number: '', holder: '' })
      setEditing(false)
      setOk('Datos bancarios guardados. No se volverán a cargar en este panel.')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card title="Datos de pago (cuenta bancaria)">
      <p className="muted">
        Ingresá la cuenta que verán los dueños de tiendas al pagar. Por seguridad, el formulario
        empieza vacío y no consulta ni rellena los datos guardados.
      </p>
      {!editing ? (
        <button type="button" className="btn ghost small" onClick={() => { setError(''); setOk(''); setEditing(true) }}>
          Agregar o cambiar datos bancarios
        </button>
      ) : (
        <form className="form" onSubmit={save}>
          <Field label="Banco">
            <input value={form.bank} onChange={set('bank')} required />
          </Field>
          <Field label="Tipo de cuenta">
            <input value={form.account_type} onChange={set('account_type')} required />
          </Field>
          <Field label="Número de cuenta">
            <input value={form.account_number} onChange={set('account_number')} required />
          </Field>
          <Field label="Titular">
            <input value={form.holder} onChange={set('holder')} required />
          </Field>
          {error && <Alert>{error}</Alert>}
          {ok && <Alert kind="ok">{ok}</Alert>}
          <div className="btn-group">
            <button className="btn" disabled={busy}>{busy ? 'Guardando…' : 'Guardar datos'}</button>
            <button type="button" className="btn ghost" onClick={cancelEdit}>Cancelar</button>
          </div>
        </form>
      )}
      {ok && <Alert kind="ok">{ok}</Alert>}
    </Card>
  )
}
