import { useState } from 'react';
import { actions, activeDeliveryFor, useStore } from '../../store/store';
import { money } from '../../lib/domain';
import { DEMO_CUSTOMER_ID, DEMO_DRIVER_ID } from '../../data/seed';
import { Icon } from '../../components/Icon';
import { Empty, PageHead, StatusBadge, useAct } from '../../components/ui';

type Tab = 'customers' | 'partners';

export function AdminPeople() {
  const s = useStore();
  const act = useAct();
  const [tab, setTab] = useState<Tab>('customers');
  const [q, setQ] = useState('');
  const term = q.trim().toLowerCase();
  const customers = s.customers.filter((c) => !term || c.name.toLowerCase().includes(term) || c.email.includes(term));
  const partners = s.drivers.filter((d) => !term || d.name.toLowerCase().includes(term) || d.email.includes(term));

  const tabBtn = (t: Tab, label: string, n: number) => (
    <button type="button" role="tab" id={`tab-${t}`} aria-selected={tab === t} aria-controls={`panel-${t}`} className={tab === t ? 'is-on' : ''} onClick={() => setTab(t)}>
      {label} ({n})
    </button>
  );

  return (
    <>
      <PageHead eyebrow="Super admin · People" title="People" />
      <div className="filters">
        <div className="segmented" role="tablist" aria-label="Account type">
          {tabBtn('customers', 'Customers', s.customers.length)}
          {tabBtn('partners', 'Delivery partners', s.drivers.length)}
        </div>
        <div className="search">
          <Icon name="search" />
          <label htmlFor="pq" className="sr-only">
            Search people
          </label>
          <input id="pq" className="input" type="search" placeholder="Search name or email" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>

      {tab === 'customers' ? (
        <div role="tabpanel" id="panel-customers" aria-labelledby="tab-customers">
          {customers.length ? (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th scope="col">Customer</th>
                    <th scope="col">Area</th>
                    <th scope="col">Joined</th>
                    <th scope="col" className="num">
                      Orders
                    </th>
                    <th scope="col" className="num">
                      Lifetime spend
                    </th>
                    <th scope="col">Status</th>
                    <th scope="col">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((c) => (
                    <tr key={c.id}>
                      <td>
                        <div className="cell-flex">
                          <span className="avatar" aria-hidden="true">
                            {c.name
                              .split(' ')
                              .map((p) => p[0])
                              .join('')}
                          </span>
                          <div>
                            <strong>{c.name}</strong>
                            {c.id === DEMO_CUSTOMER_ID && <span className="tag" style={{ marginLeft: 6 }}>Demo customer</span>}
                            <div className="muted small">{c.email}</div>
                          </div>
                        </div>
                      </td>
                      <td>{c.neighborhood}</td>
                      <td>{c.joined}</td>
                      <td className="num">{c.orderCount}</td>
                      <td className="num">{money(c.lifetimeSpend)}</td>
                      <td>
                        <span className={`tag ${c.accountStatus === 'active' ? 'tag--ok' : 'tag--danger'}`}>{c.accountStatus === 'active' ? 'Active' : 'Suspended'}</span>
                      </td>
                      <td>
                        {c.accountStatus === 'active' ? (
                          <button type="button" className="btn btn--ghost btn--sm" onClick={() => act(actions.setCustomerStatus(c.id, 'suspended'))} aria-label={`Suspend ${c.name}`}>
                            Suspend
                          </button>
                        ) : (
                          <button type="button" className="btn btn--dark btn--sm" onClick={() => act(actions.setCustomerStatus(c.id, 'active'))} aria-label={`Reactivate ${c.name}`}>
                            Reactivate
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <Empty icon="users" title="No customers match">
              Try another name.
            </Empty>
          )}
        </div>
      ) : (
        <div role="tabpanel" id="panel-partners" aria-labelledby="tab-partners">
          {partners.length ? (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th scope="col">Partner</th>
                    <th scope="col">Vehicle</th>
                    <th scope="col">Zone</th>
                    <th scope="col" className="num">
                      Trips
                    </th>
                    <th scope="col">Now</th>
                    <th scope="col">Account</th>
                    <th scope="col">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {partners.map((d) => {
                    const job = activeDeliveryFor(s, d.id);
                    return (
                      <tr key={d.id}>
                        <td>
                          <div className="cell-flex">
                            <span className="avatar" aria-hidden="true">
                              {d.initials}
                            </span>
                            <div>
                              <strong>{d.name}</strong>
                              {d.id === DEMO_DRIVER_ID && <span className="tag" style={{ marginLeft: 6 }}>Demo partner</span>}
                              <div className="muted small">
                                {d.email} · ★ {d.rating ? d.rating.toFixed(2) : 'new'}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td>
                          {d.vehicle}
                          <div className="muted small">{d.plate !== 'N/A' ? d.plate : d.vehicleDetail}</div>
                        </td>
                        <td>{d.zone}</td>
                        <td className="num">{d.lifetimeDeliveries}</td>
                        <td>{job ? <StatusBadge status={job.status} /> : <span className={`tag ${d.online ? 'tag--ok' : 'tag--off'}`}>{d.online ? 'Online' : 'Offline'}</span>}</td>
                        <td>
                          <span className={`tag ${d.accountStatus === 'active' ? 'tag--ok' : d.accountStatus === 'pending' ? 'tag--info' : 'tag--danger'}`}>
                            {d.accountStatus === 'active' ? 'Active' : d.accountStatus === 'pending' ? 'Pending check' : 'Suspended'}
                          </span>
                        </td>
                        <td>
                          {d.accountStatus === 'active' ? (
                            <button type="button" className="btn btn--ghost btn--sm" onClick={() => act(actions.setDriverStatus(d.id, 'suspended'))} aria-label={`Suspend ${d.name}`}>
                              Suspend
                            </button>
                          ) : (
                            <button type="button" className="btn btn--dark btn--sm" onClick={() => act(actions.setDriverStatus(d.id, 'active'))} aria-label={`${d.accountStatus === 'pending' ? 'Approve' : 'Reactivate'} ${d.name}`}>
                              {d.accountStatus === 'pending' ? 'Approve' : 'Reactivate'}
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <Empty icon="users" title="No partners match">
              Try another name.
            </Empty>
          )}
        </div>
      )}
      <p className="muted small" style={{ marginTop: 12 }}>
        All people and contact details are fictional. Account controls are simulated.
      </p>
    </>
  );
}
