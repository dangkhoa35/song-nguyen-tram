import { Link, useParams } from 'react-router-dom';
import { useApi } from '../useApi.js';
import { Async, Thumb } from '../components/ui.jsx';
import { formatDate } from '../format.js';

export function Posts() {
  const { data, loading, error } = useApi('/posts');
  return (
    <div className="wrap section">
      <h1>Kiến thức về trầm</h1>
      <Async loading={loading} error={error} empty={!data?.length} emptyText="Chưa có bài viết nào.">
        <div className="grid three">
          {data?.map((p) => (
            <Link key={p.id} to={`/kien-thuc/${p.slug}`} className="pcard">
              <Thumb src={p.coverUrl} name={p.title} />
              <div className="pcard-body"><h3>{p.title}</h3><p className="muted small">{p.excerpt}</p><p className="muted small">{formatDate(p.createdAt)}</p></div>
            </Link>
          ))}
        </div>
      </Async>
    </div>
  );
}

export function PostDetail() {
  const { slug } = useParams();
  const { data, loading, error } = useApi(`/posts/${slug}`);
  return (
    <div className="wrap section narrow-page prose">
      <Async loading={loading} error={error}>
        {data && (
          <article>
            <p className="crumbs muted small"><Link to="/kien-thuc">Kiến thức</Link></p>
            <h1>{data.title}</h1>
            <p className="muted small">{formatDate(data.createdAt)}</p>
            {data.coverUrl && <img className="cover" src={data.coverUrl} alt="" />}
            {data.content.split(/\n{2,}/).map((t, i) => <p key={i}>{t}</p>)}
          </article>
        )}
      </Async>
    </div>
  );
}
