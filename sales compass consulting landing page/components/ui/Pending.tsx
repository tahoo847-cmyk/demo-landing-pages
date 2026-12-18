// Visible development marker for content the client still has to supply.
export default function Pending({children = "Pending: approved wording from Mathew"}: {children?: React.ReactNode}) {
  return <span className="pending">{children}</span>;
}
