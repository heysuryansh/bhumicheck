export default function Section({ num, title, tag, children }) {
  return (
    <div className="section">
      <div className="sec-head">
        <span className="sec-num">{num}</span>
        <h3>{title}</h3>
        {tag && <span className="sec-tag">{tag}</span>}
      </div>
      <div className="sec-body">{children}</div>
    </div>
  );
}
export const Skel = ({ children = '⟳ Fetching live data…' }) => <p className="skel">{children}</p>;
