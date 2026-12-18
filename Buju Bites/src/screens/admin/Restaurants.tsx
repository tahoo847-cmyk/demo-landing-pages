import { useState } from 'react';
import { actions, useStore } from '../../store/store';
import { isToday, money } from '../../lib/domain';
import { Icon } from '../../components/Icon';
import { Dialog, PageHead, Rating, Switch, Thumb, useAct } from '../../components/ui';
import type { Application } from '../../types';

export function AdminRestaurants() {
  const s = useStore();
  const act = useAct();
  const [review, setReview] = useState<{ app: Application; decision: 'approved' | 'declined' } | null>(null);
  const pending = s.applications.filter((a) => a.status === 'pending');
  const reviewed = s.applications.filter((a) => a.status !== 'pending');

  return (
    <>
      <PageHead eyebrow="Super admin · Restaurants" title="Restaurants" />
      <section aria-labelledby="apps-h">
        <div className="section__head">
          <h2 id="apps-h">Applications</h2>
          <span className="muted small">{pending.length} pending review</span>
        </div>
        {pending.length ? (
          <div className="app-grid">
            {pending.map((a) => (
              <article key={a.id} className="app-card" aria-labelledby={`app-${a.id}`}>
                <div className="row row--between">
                  <h3 id={`app-${a.id}`}>{a.name}</h3>
                  <span className="tag tag--info">Pending</span>
                </div>
                <p className="muted small">
                  {a.cuisine} · {a.neighborhood} · {a.submitted}
                </p>
                <p className="small">Contact: {a.contact}</p>
                <p className="small muted">{a.note}</p>
                <div className="row" style={{ marginTop: 6 }}>
                  <button type="button" className="btn btn--primary btn--sm" onClick={() => setReview({ app: a, decision: 'approved' })}>
                    Approve
                  </button>
                  <button type="button" className="btn btn--danger btn--sm" onClick={() => setReview({ app: a, decision: 'declined' })}>
                    Decline
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="notice notice--ok">
            <Icon name="check" />
            <span>All applications reviewed.</span>
          </p>
        )}
        {reviewed.length > 0 && (
          <p className="muted small" style={{ marginTop: 12 }}>
            Reviewed:{' '}
            {reviewed.map((a, i) => (
              <span key={a.id}>
                {i > 0 && ', '}
                {a.name} <span className={`tag ${a.status === 'approved' ? 'tag--ok' : 'tag--danger'}`}>{a.status === 'approved' ? 'Onboarding' : 'Declined'}</span>
              </span>
            ))}
          </p>
        )}
      </section>

      <section className="section" aria-labelledby="live-h">
        <div className="section__head">
          <h2 id="live-h">Live restaurants</h2>
          <span className="muted small">Listing switch hides a restaurant from customers</span>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Restaurant</th>
                <th scope="col">Rating</th>
                <th scope="col">Orders today</th>
                <th scope="col">Store status</th>
                <th scope="col">Listed on marketplace</th>
              </tr>
            </thead>
            <tbody>
              {s.restaurants.map((r) => {
                const today = s.orders.filter((o) => o.restaurantId === r.id && isToday(o.createdAt));
                return (
                  <tr key={r.id}>
                    <td>
                      <div className="cell-flex">
                        <Thumb src={r.image} alt="" size={44} />
                        <div>
                          <strong>{r.name}</strong>
                          <div className="muted small">
                            {r.cuisines.join(', ')} · {r.neighborhood}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <Rating value={r.rating} />
                    </td>
                    <td className="tnum">
                      {today.length} <span className="muted small">· {money(today.reduce((n, o) => n + o.totals.subtotal, 0))}</span>
                    </td>
                    <td>
                      <span className={`tag ${r.isOpen ? 'tag--ok' : 'tag--off'}`}>{r.isOpen ? 'Open' : 'Closed'}</span>
                    </td>
                    <td>
                      <Switch
                        checked={!r.paused}
                        onChange={(v) => act({ ...actions.updateRestaurant(r.id, { paused: !v }), message: v ? `${r.name} is listed again.` : `${r.name} is paused and hidden from customers.` })}
                        label={r.paused ? 'Paused' : 'Listed'}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <Dialog
        open={!!review}
        onClose={() => setReview(null)}
        title={review ? `${review.decision === 'approved' ? 'Approve' : 'Decline'} ${review.app.name}?` : ''}
        footer={
          <>
            <button type="button" className="btn btn--ghost" onClick={() => setReview(null)}>
              Cancel
            </button>
            <button
              type="button"
              className={review?.decision === 'approved' ? 'btn btn--primary' : 'btn btn--danger'}
              onClick={() => {
                if (review) act(actions.setApplication(review.app.id, review.decision));
                setReview(null);
              }}
            >
              {review?.decision === 'approved' ? 'Approve application' : 'Decline application'}
            </button>
          </>
        }
      >
        <p>
          {review?.decision === 'approved'
            ? 'The restaurant moves to onboarding. It appears to customers once its menu is published (outside this demo).'
            : 'The applicant is notified (simulated). You can’t undo this in the demo.'}
        </p>
      </Dialog>
    </>
  );
}
