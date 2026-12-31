import { Link } from 'react-router-dom';
import { SHOP } from '../shop.js';
import { useSeo } from '../useSeo.js';

export default function About() {
  useSeo({ title: 'Về chúng tôi', description: `${SHOP.name} - cửa hàng trầm hương tại Nha Trang, Khánh Hòa.` });
  return (
    <div className="wrap section narrow-page prose">
      <h1>Về {SHOP.name}</h1>
      <p>{SHOP.name} là cửa hàng trầm hương đặt tại {SHOP.address}. Chúng tôi bán trầm nguyên liệu, nhang trầm, vòng tay, chuỗi hạt, lư xông và quà tặng.</p>
      <h2 className="h3">Chúng tôi làm việc như thế nào</h2>
      <p>Mỗi sản phẩm đều ghi rõ xuất xứ, quy cách và cách dùng để bạn biết mình đang mua gì trước khi đặt hàng. Trầm là vật phẩm tự nhiên nên hình dáng, vân và mùi hương từng sản phẩm có thể khác nhau đôi chút, chúng tôi sẽ nói rõ điều đó khi tư vấn.</p>
      <p>Nếu bạn chưa biết chọn gì, hãy cho chúng tôi biết bạn dùng để xông phòng, thờ cúng, đeo hằng ngày hay làm quà. Chúng tôi sẽ gợi ý theo nhu cầu và ngân sách của bạn.</p>
      <h2 className="h3">Ghé cửa hàng</h2>
      <p>{SHOP.address}<br />Điện thoại: <a href={`tel:${SHOP.phone}`}>{SHOP.phoneDisplay}</a>{SHOP.hours && <><br />Giờ mở cửa: {SHOP.hours}</>}</p>
      <div className="actions"><Link className="btn" to="/san-pham">Xem sản phẩm</Link><Link className="btn ghost" to="/lien-he">Liên hệ</Link></div>
    </div>
  );
}
