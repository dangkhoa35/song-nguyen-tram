import { Link, useParams } from 'react-router-dom';
import { SHOP } from '../shop.js';
import { useSeo } from '../useSeo.js';
import NotFound from './NotFound.jsx';

// Nội dung MẪU: chủ cửa hàng cần xem lại và chỉnh cho đúng chính sách thực tế trước khi mở bán.
const PAGES = {
  'doi-tra': { title: 'Chính sách đổi trả', text: [
    'Cửa hàng hỗ trợ đổi hoặc hoàn tiền khi sản phẩm giao sai mẫu, sai quy cách hoặc bị hư hỏng do vận chuyển.',
    'Vui lòng liên hệ cửa hàng trong vòng 7 ngày kể từ khi nhận hàng, kèm hình ảnh hoặc video mở hộp để được xử lý nhanh.',
    'Sản phẩm đã qua sử dụng (đã đốt, đã xông) không thuộc diện đổi trả, trừ trường hợp lỗi từ cửa hàng.',
    'Trầm là vật phẩm tự nhiên nên hình dáng, vân và màu sắc từng miếng có thể khác ảnh minh họa một chút.'] },
  'bao-hanh': { title: 'Bảo hành và chăm sóc sản phẩm', text: [
    'Với vòng tay và chuỗi hạt, cửa hàng hỗ trợ kiểm tra, vệ sinh nhẹ và thay dây khi cần. Có thể phát sinh chi phí vật tư tùy trường hợp.',
    'Bảo hành không áp dụng với hư hỏng do va đập mạnh, tiếp xúc hóa chất hoặc tự ý sửa chữa.',
    'Mang sản phẩm đến cửa hàng hoặc liên hệ để được hướng dẫn gửi bảo hành.'] },
  'van-chuyen': { title: 'Chính sách vận chuyển', text: [
    'Cửa hàng giao hàng toàn quốc qua đơn vị vận chuyển. Phí vận chuyển và mức miễn phí được hiển thị ở bước thanh toán.',
    'Đơn hàng được xác nhận qua điện thoại, sau đó đóng gói kín và chống ẩm để tránh lẫn mùi.',
    'Thời gian giao phụ thuộc khu vực. Bạn có thể tra cứu tình trạng đơn bằng mã đơn và số điện thoại ở trang Tra cứu đơn hàng.'] },
  'bao-mat': { title: 'Chính sách bảo mật thông tin', text: [
    'Cửa hàng chỉ thu thập thông tin cần thiết để xử lý đơn hàng: họ tên, số điện thoại, địa chỉ, email.',
    'Thông tin của bạn không được bán hoặc chia sẻ cho bên thứ ba, ngoại trừ đơn vị vận chuyển để giao hàng cho bạn.',
    `Bạn có thể yêu cầu chỉnh sửa hoặc xóa thông tin bằng cách liên hệ ${SHOP.email}.`] },
  'dieu-khoan': { title: 'Điều khoản sử dụng', text: [
    'Khi sử dụng website và đặt hàng, bạn đồng ý cung cấp thông tin chính xác và tuân thủ các chính sách của cửa hàng.',
    'Giá và tình trạng hàng có thể thay đổi mà không báo trước. Đơn hàng chỉ có hiệu lực khi được cửa hàng xác nhận.',
    'Hình ảnh, nội dung trên website thuộc quyền của cửa hàng, vui lòng không sao chép khi chưa được đồng ý.'] },
  'thanh-toan': { title: 'Hướng dẫn thanh toán', text: [
    'Cửa hàng hỗ trợ hai hình thức: thanh toán khi nhận hàng (COD) và chuyển khoản ngân hàng.',
    'COD: bạn kiểm tra hàng và thanh toán cho nhân viên giao hàng khi nhận.',
    'Chuyển khoản: sau khi đặt hàng, hệ thống hiển thị thông tin tài khoản (hoặc cửa hàng sẽ gửi cho bạn qua điện thoại). Vui lòng ghi mã đơn hàng vào nội dung chuyển khoản để cửa hàng xác nhận nhanh.',
    'Mã giảm giá được nhập ở bước thanh toán, mỗi đơn dùng một mã.'] },
  'do-size': { title: 'Hướng dẫn đo size vòng tay', text: [
    'Dùng thước dây mềm hoặc một sợi dây không giãn, quấn một vòng quanh cổ tay (đoạn sát xương cổ tay), đánh dấu điểm gặp nhau rồi đo chiều dài bằng thước.',
    'Chu vi cổ tay cộng thêm khoảng 1 đến 2 cm sẽ cho size vòng đeo vừa. Nếu thích đeo rộng, cộng gần 2 cm; thích ôm tay, cộng 1 cm.',
    'Nếu hạt vòng to (10mm trở lên), bạn nên chọn size lớn hơn một chút để đeo thoải mái.',
    'Chưa chắc chắn? Hãy nhắn Zalo hoặc gọi cửa hàng, chúng tôi sẽ tư vấn size theo số đo của bạn.'] },
  'bao-quan': { title: 'Hướng dẫn bảo quản', text: [
    'Tránh để sản phẩm tiếp xúc nước, nước hoa, hóa chất tẩy rửa và ánh nắng trực tiếp trong thời gian dài.',
    'Khi không đeo hoặc không dùng, hãy cất trong hộp kín, nơi khô ráo, tránh ẩm.',
    'Để trầm riêng, không để chung với đồ có mùi mạnh để hương không bị lẫn.',
    'Nhang nên đậy kín hộp sau khi dùng. Khi xông, đặt lư trên mặt phẳng chịu nhiệt, xa vật dễ cháy, và không để trẻ nhỏ hoặc thú cưng lại gần.'] },
  faq: { title: 'Câu hỏi thường gặp', faq: [
    ['Làm sao để đặt hàng?', 'Chọn sản phẩm và quy cách, thêm vào giỏ hàng rồi điền thông tin nhận hàng ở bước thanh toán. Bạn không cần tạo tài khoản để đặt hàng.'],
    ['Làm sao tra cứu đơn hàng?', 'Vào trang Tra cứu đơn hàng, nhập mã đơn và số điện thoại đã dùng khi đặt. Nếu có tài khoản, bạn xem được tất cả đơn trong mục Tài khoản.'],
    ['Có những hình thức thanh toán nào?', 'Thanh toán khi nhận hàng (COD) và chuyển khoản ngân hàng. Xem thêm ở trang Hướng dẫn thanh toán.'],
    ['Phí vận chuyển tính thế nào?', 'Phí được hiển thị ở bước thanh toán, đơn đạt mức nhất định sẽ được miễn phí vận chuyển.'],
    ['Tôi nên chọn size vòng tay như thế nào?', 'Đo chu vi cổ tay rồi cộng thêm 1 đến 2 cm. Chi tiết ở trang Hướng dẫn đo size, hoặc nhắn Zalo để được tư vấn.'],
    ['Làm sao biết sản phẩm là trầm tự nhiên?', 'Trầm tự nhiên thường có hương dịu, thay đổi dần khi ấm tay hoặc khi xông; hương quá gắt, nồng thường là dấu hiệu tẩm hương liệu. Với sản phẩm giá trị cao, bạn nên yêu cầu thông tin nguồn gốc và chứng từ kèm theo, và hỏi cửa hàng nếu có thắc mắc.'],
    ['Sản phẩm thật có giống hình không?', 'Trầm là vật phẩm tự nhiên nên vân, màu và hình dáng từng sản phẩm có thể khác nhau đôi chút. Chúng tôi sẽ gửi thêm ảnh hoặc video thực tế nếu bạn yêu cầu.'],
    ['Tôi có thể đổi trả không?', 'Có, theo chính sách đổi trả của cửa hàng. Xem chi tiết ở trang Chính sách đổi trả.'],
    ['Làm sao bảo quản vòng và nhang?', 'Cất nơi khô ráo, tránh nước và hóa chất, đậy kín hộp. Xem trang Hướng dẫn bảo quản.']] },
};

export default function Policy() {
  const { key } = useParams();
  const page = PAGES[key];
  useSeo({ title: page?.title, description: page?.title ? `${page.title} tại ${SHOP.name}` : undefined });
  if (!page) return <NotFound />;
  return (
    <div className="wrap section narrow-page prose">
      <h1>{page.title}</h1>
      {page.text?.map((t, i) => <p key={i}>{t}</p>)}
      {page.faq?.map(([q, a]) => (
        <details key={q} className="faq"><summary>{q}</summary><p>{a}</p></details>
      ))}
      <p className="muted small">Cần hỗ trợ thêm? <Link to="/lien-he">Liên hệ cửa hàng</Link> hoặc gọi <a href={`tel:${SHOP.phone}`}>{SHOP.phoneDisplay}</a>.</p>
    </div>
  );
}
