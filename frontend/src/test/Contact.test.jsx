import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Contact from '../pages/Contact.jsx';

afterEach(() => vi.restoreAllMocks());

describe('trang Liên hệ', () => {
  it('hiển thị thông tin cửa hàng Song Nguyên Trầm', () => {
    render(<Contact />);
    expect(screen.getByText(/739 đường 23\/10, Vĩnh Thạnh, Nha Trang, Khánh Hòa/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '0917 016 959' })).toHaveAttribute('href', 'tel:0917016959');
    expect(screen.getByRole('link', { name: 'kieulam206@gmail.com' })).toHaveAttribute('href', 'mailto:kieulam206@gmail.com');
  });
  it('gửi form và báo thành công', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 201, json: async () => ({ ok: true }) });
    vi.stubGlobal('fetch', fetchMock);
    render(<Contact />);
    const user = userEvent.setup();
    await user.type(screen.getByLabelText('Họ và tên'), 'Nguyễn Văn A');
    await user.type(screen.getByLabelText('Số điện thoại'), '0901234567');
    await user.type(screen.getByLabelText('Nội dung'), 'Cho mình hỏi về trầm miếng nhé');
    await user.click(screen.getByRole('button', { name: 'Gửi tin nhắn' }));
    expect(await screen.findByText(/đã nhận được tin nhắn/)).toBeInTheDocument();
    expect(fetchMock.mock.calls[0][0]).toBe('/api/contact');
    vi.unstubAllGlobals();
  });
});
